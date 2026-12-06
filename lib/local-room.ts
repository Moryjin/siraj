import * as FileSystem from "expo-file-system/legacy";
import * as Network from "expo-network";
import { Platform } from "react-native";

import {
  LOCAL_ROOM_CACHE_SUBDIR,
  LOCAL_ROOM_MAX_BUFFER_BYTES,
  LOCAL_ROOM_MAX_FILE_BYTES as MAX_FILE_BYTES,
  appendFramedData,
  createHostSessionRegistry,
  validateIncomingFileMeta,
} from "@/lib/local-room-protocol";

type Socket = import("react-native-tcp-socket/lib/types/Socket").default;
type Server = import("react-native-tcp-socket/lib/types/Server").default;
type IncomingData = string | object;

export type LocalAttachment = {
  uri?: string;
  name: string;
  size: number;
  mime: string;
  isImage: boolean;
  progress: number;
  status: "sending" | "receiving" | "sent" | "received" | "failed";
};

export type LocalRoomMessage = {
  id: string;
  sender: string;
  text: string;
  time: string;
  mine?: boolean;
  system?: boolean;
  attachment?: LocalAttachment;
};

export type LocalRoomState = {
  mode: "idle" | "hosting" | "joined" | "error";
  hostIp?: string;
  roomCode?: string;
  guestCount: number;
  error?: string;
  messages: LocalRoomMessage[];
};

type FileMeta = {
  id: string;
  name: string;
  size: number;
  mime: string;
  chunks: number;
  sender: string;
  time: string;
};

type WireMessage = {
  type:
    | "join"
    | "message"
    | "system"
    | "file-start"
    | "file-chunk"
    | "file-end"
    | "delete";
  id?: string;
  targetId?: string;
  roomCode?: string;
  sender?: string;
  text?: string;
  time?: string;
  file?: FileMeta;
  chunk?: string;
  index?: number;
};

type IncomingTransfer = { meta: FileMeta; chunks: string[] };

const PORT = 31337;
const CHUNK_SIZE = 12_000;

let server: Server | null = null;
let client: Socket | null = null;
const connectedSockets = new Set<Socket>();
const hostSessions = createHostSessionRegistry<Socket>();
const listeners = new Set<(state: LocalRoomState) => void>();
let receiveBuffers = new Map<Socket, string>();
let incomingTransfers = new Map<string, IncomingTransfer>();
let state: LocalRoomState = { mode: "idle", guestCount: 0, messages: [] };

function nativeTcp() {
  if (Platform.OS === "web") return null;
  const loaded =
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    require("react-native-tcp-socket") as typeof import("react-native-tcp-socket");
  return loaded.default ?? loaded;
}

function now() {
  return new Date().toLocaleTimeString("ar-SA", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function emit(next: Partial<LocalRoomState>) {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener(state));
}

function addMessage(message: LocalRoomMessage) {
  emit({
    messages: [
      ...state.messages.filter((item) => item.id !== message.id),
      message,
    ],
  });
}

function updateMessage(id: string, patch: Partial<LocalRoomMessage>) {
  emit({
    messages: state.messages.map((message) =>
      message.id === id
        ? {
            ...message,
            ...patch,
            attachment: message.attachment
              ? { ...message.attachment, ...(patch.attachment ?? {}) }
              : patch.attachment,
          }
        : message,
    ),
  });
}

function removeMessage(id: string) {
  const existing = state.messages.find((message) => message.id === id);
  if (!existing) return false;
  emit({ messages: state.messages.filter((message) => message.id !== id) });
  return true;
}

function wire(value: WireMessage) {
  return `${JSON.stringify(value)}\n`;
}

function randomCode() {
  return `SIRAJ-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

function randomTransferId() {
  return `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function safeName(name: string) {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-70) || "received-file";
}

function isImage(mime: string) {
  return mime.startsWith("image/");
}

function consume(
  socket: Socket,
  data: IncomingData,
  onMessage: (message: WireMessage) => void,
  onOverflow: () => void,
) {
  const incoming = typeof data === "string" ? data : String(data);
  const framed = appendFramedData(
    receiveBuffers.get(socket) ?? "",
    incoming,
    LOCAL_ROOM_MAX_BUFFER_BYTES,
  );
  if (!framed.ok) {
    receiveBuffers.delete(socket);
    onOverflow();
    return;
  }

  receiveBuffers.set(socket, framed.buffer);
  for (const line of framed.lines) {
    try {
      onMessage(JSON.parse(line) as WireMessage);
    } catch {
      /* Ignore malformed local packets. */
    }
  }
}

function broadcast(value: WireMessage, except?: Socket) {
  hostSessions.authenticatedPeers().forEach((socket) => {
    if (socket !== except && !socket.destroyed) {
      socket.write(wire(value), "utf8");
    }
  });
}

function attachment(
  meta: FileMeta,
  progress: number,
  status: LocalAttachment["status"],
  uri?: string,
): LocalAttachment {
  return {
    uri,
    name: meta.name,
    size: meta.size,
    mime: meta.mime,
    isImage: isImage(meta.mime),
    progress,
    status,
  };
}

function receiveFilePacket(message: WireMessage) {
  if (message.type === "file-start" && message.file) {
    if (!validateIncomingFileMeta(message.file)) return;
    incomingTransfers.set(message.file.id, { meta: message.file, chunks: [] });
    addMessage({
      id: message.file.id,
      sender: message.file.sender,
      text: `يتلقى ${message.file.name}`,
      time: message.file.time,
      attachment: attachment(message.file, 0, "receiving"),
    });
    return;
  }

  const fileId = message.file?.id;
  if (message.type === "file-chunk" && fileId && message.chunk) {
    const transfer = incomingTransfers.get(fileId);
    if (!transfer) return;
    const index = message.index ?? transfer.chunks.length;
    if (!Number.isInteger(index) || index < 0 || index >= transfer.meta.chunks)
      return;
    transfer.chunks[index] = message.chunk;
    const progress = Math.min(
      99,
      Math.round(
        (transfer.chunks.filter(Boolean).length / transfer.meta.chunks) * 100,
      ),
    );
    updateMessage(fileId, {
      attachment: attachment(transfer.meta, progress, "receiving"),
    });
    return;
  }

  if (message.type !== "file-end" || !fileId) return;
  const transfer = incomingTransfers.get(fileId);
  incomingTransfers.delete(fileId);
  if (!transfer) return;

  const base64 = transfer.chunks.join("");
  const dir = `${FileSystem.cacheDirectory ?? ""}${LOCAL_ROOM_CACHE_SUBDIR}`;
  const uri = `${dir}${transfer.meta.id}-${safeName(transfer.meta.name)}`;

  void (async () => {
    try {
      await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
      await FileSystem.writeAsStringAsync(uri, base64, {
        encoding: FileSystem.EncodingType.Base64,
      });
      updateMessage(transfer.meta.id, {
        text: `شارك ملفاً: ${transfer.meta.name}`,
        attachment: attachment(transfer.meta, 100, "received", uri),
      });
    } catch {
      updateMessage(transfer.meta.id, {
        attachment: attachment(transfer.meta, 0, "failed"),
      });
    }
  })();
}

function handleRoomWire(
  message: WireMessage,
  relay?: (next: WireMessage) => void,
  boundSender?: string,
) {
  if (message.type === "message" && message.text && message.id) {
    const sender = boundSender ?? message.sender ?? "ضيف";
    const safeMessage: WireMessage = { ...message, sender };
    addMessage({
      id: message.id,
      sender,
      text: message.text,
      time: message.time || now(),
    });
    relay?.(safeMessage);
    return;
  }

  if (
    message.type === "file-start" ||
    message.type === "file-chunk" ||
    message.type === "file-end"
  ) {
    if (
      message.type === "file-start" &&
      message.file &&
      !validateIncomingFileMeta(message.file)
    ) {
      return;
    }
    const safeFile =
      message.file && boundSender
        ? { ...message.file, sender: boundSender }
        : message.file;
    const safePacket: WireMessage = safeFile
      ? { ...message, file: safeFile }
      : message;
    receiveFilePacket(safePacket);
    relay?.(safePacket);
    return;
  }

  if (message.type === "delete" && message.targetId) {
    const effectiveSender = boundSender ?? message.sender;
    if (!effectiveSender) return;
    const target = state.messages.find((item) => item.id === message.targetId);
    if (target?.sender === effectiveSender && removeMessage(message.targetId)) {
      relay?.({ ...message, sender: effectiveSender });
    }
    return;
  }

  if (message.type === "system" && message.text && !boundSender) {
    addMessage({
      id: message.id ?? `system-${Date.now()}`,
      sender: "سراج",
      text: message.text,
      time: message.time || now(),
      system: true,
    });
  }
}

function detachHostSocket(socket: Socket) {
  connectedSockets.delete(socket);
  hostSessions.remove(socket);
  receiveBuffers.delete(socket);
  emit({ guestCount: hostSessions.size() });
}

function addHostSocket(socket: Socket) {
  connectedSockets.add(socket);
  receiveBuffers.set(socket, "");
  socket.setEncoding("utf8");
  socket.setNoDelay(true);

  socket.on("data", (data: IncomingData) =>
    consume(
      socket,
      data,
      (message) => {
        if (message.type === "join") {
          const auth = hostSessions.authenticate(
            socket,
            message.roomCode,
            state.roomCode,
            message.sender,
          );
          if (!auth.ok) {
            socket.write(
              wire({
                type: "system",
                id: randomTransferId(),
                text: "رمز الغرفة غير صحيح",
              }),
              "utf8",
            );
            socket.destroy();
            return;
          }
          const joined: WireMessage = {
            type: "system",
            id: randomTransferId(),
            text: `${auth.sender} انضم إلى الغرفة`,
            time: now(),
          };
          addMessage({
            id: joined.id!,
            sender: "سراج",
            text: joined.text!,
            time: joined.time!,
            system: true,
          });
          broadcast(joined);
          emit({ guestCount: hostSessions.size() });
          return;
        }

        const boundSender = hostSessions.getSender(socket);
        if (!boundSender) {
          socket.write(
            wire({
              type: "system",
              id: randomTransferId(),
              text: "يلزم التحقق من رمز الغرفة أولاً",
            }),
            "utf8",
          );
          socket.destroy();
          return;
        }

        if (message.type === "delete" && message.targetId) {
          const target = state.messages.find(
            (item) => item.id === message.targetId,
          );
          if (
            !target ||
            !hostSessions.canDeleteMessage(socket, target.sender)
          ) {
            return;
          }
        }

        handleRoomWire(message, (next) => broadcast(next, socket), boundSender);
      },
      () => {
        socket.destroy();
      },
    ),
  );

  socket.on("close", () => detachHostSocket(socket));
  socket.on("error", () => detachHostSocket(socket));
}

export function subscribeLocalRoom(listener: (next: LocalRoomState) => void) {
  listeners.add(listener);
  listener(state);
  return () => {
    listeners.delete(listener);
  };
}

export async function startLocalHost(hostName: string) {
  const tcp = nativeTcp();
  if (!tcp) {
    emit({
      mode: "error",
      error:
        "الغرفة المحلية تعمل في بناء Android أو iOS مخصص، وليست متاحة على الويب.",
    });
    return;
  }

  await stopLocalRoom();
  const ip = await Network.getIpAddressAsync().catch(() => "0.0.0.0");
  if (!ip || ip === "0.0.0.0") {
    emit({
      mode: "error",
      error: "تعذر معرفة عنوان الشبكة. اتصل بالراوتر نفسه ثم أعد المحاولة.",
    });
    return;
  }

  const roomCode = randomCode();
  server = tcp.createServer((socket) => addHostSocket(socket));
  server.on("error", (error: Error) =>
    emit({ mode: "error", error: `تعذر بدء الغرفة: ${error.message}` }),
  );
  server.listen({ port: PORT, host: "0.0.0.0", reuseAddress: true }, () =>
    emit({
      mode: "hosting",
      hostIp: ip,
      roomCode,
      guestCount: 0,
      error: undefined,
      messages: [
        {
          id: randomTransferId(),
          sender: "سراج",
          text: `أنت المضيف. شارك العنوان ${ip}:${PORT} ورمز ${roomCode}.`,
          time: now(),
          system: true,
        },
      ],
    }),
  );

  return hostName;
}

export async function joinLocalHost(
  host: string,
  roomCode: string,
  name: string,
) {
  const tcp = nativeTcp();
  if (!tcp) {
    emit({
      mode: "error",
      error:
        "الغرفة المحلية تعمل في بناء Android أو iOS مخصص، وليست متاحة على الويب.",
    });
    return;
  }

  await stopLocalRoom();
  const normalizedHost = host.trim();
  const normalizedCode = roomCode.trim().toUpperCase();

  client = tcp.createConnection(
    {
      host: normalizedHost,
      port: PORT,
      interface: "wifi",
      connectTimeout: 6000,
    },
    () => {
      client?.setEncoding("utf8");
      client?.setNoDelay(true);
      client?.write(
        wire({ type: "join", roomCode: normalizedCode, sender: name || "ضيف" }),
        "utf8",
      );
      emit({
        mode: "joined",
        hostIp: normalizedHost,
        roomCode: normalizedCode,
        guestCount: 0,
        error: undefined,
        messages: [
          {
            id: randomTransferId(),
            sender: "سراج",
            text: "تم الاتصال بالغرفة المحلية.",
            time: now(),
            system: true,
          },
        ],
      });
    },
  );

  receiveBuffers.set(client, "");
  client.on("data", (data: IncomingData) =>
    consume(
      client as Socket,
      data,
      (message) => handleRoomWire(message),
      () => {
        client?.destroy();
        emit({
          mode: "error",
          error: "تم قطع الاتصال بسبب حزمة بيانات غير صالحة.",
        });
      },
    ),
  );
  client.on("error", () =>
    emit({
      mode: "error",
      error:
        "تعذر الاتصال. تحقق من العنوان والرمز وأن المضيف ما زال في الغرفة.",
    }),
  );
  client.on("close", () => {
    if (state.mode === "joined") {
      emit({ mode: "idle", error: "أغلق المضيف الغرفة المحلية." });
    }
  });
}

function sendWireMessage(value: WireMessage) {
  if (state.mode === "hosting") {
    broadcast(value);
  } else if (state.mode === "joined" && client && !client.destroyed) {
    client.write(wire(value), "utf8");
  }
}

export function sendLocalRoomMessage(sender: string, text: string) {
  const clean = text.trim();
  if (!clean) return;
  const message: WireMessage = {
    type: "message",
    id: randomTransferId(),
    sender,
    text: clean,
    time: now(),
  };
  addMessage({
    id: message.id!,
    sender,
    text: clean,
    time: message.time!,
    mine: true,
  });
  sendWireMessage(message);
}

export function deleteLocalRoomMessage(sender: string, messageId: string) {
  const target = state.messages.find((item) => item.id === messageId);
  if (!target || !target.mine || target.sender !== sender) return false;
  removeMessage(messageId);
  sendWireMessage({
    type: "delete",
    id: randomTransferId(),
    targetId: messageId,
    sender,
    time: now(),
  });
  return true;
}

export async function sendLocalRoomFile(
  sender: string,
  file: { uri: string; name: string; size?: number; mime?: string },
) {
  if (state.mode !== "hosting" && state.mode !== "joined") {
    throw new Error("انضم إلى غرفة محلية أولاً.");
  }

  const size = file.size ?? 0;
  if (size > MAX_FILE_BYTES) {
    throw new Error("الحد الأقصى للملف داخل الغرفة المحلية هو 3 ميجابايت.");
  }

  const base64 = await FileSystem.readAsStringAsync(file.uri, {
    encoding: FileSystem.EncodingType.Base64,
  });
  const id = randomTransferId();
  const meta: FileMeta = {
    id,
    name: file.name,
    size,
    mime: file.mime || "application/octet-stream",
    chunks: Math.ceil(base64.length / CHUNK_SIZE),
    sender,
    time: now(),
  };

  addMessage({
    id,
    sender,
    text: `تشارك ${file.name}`,
    time: meta.time,
    mine: true,
    attachment: attachment(meta, 0, "sending", file.uri),
  });

  try {
    sendWireMessage({ type: "file-start", file: meta });
    for (let index = 0; index < meta.chunks; index += 1) {
      sendWireMessage({
        type: "file-chunk",
        file: meta,
        chunk: base64.slice(index * CHUNK_SIZE, (index + 1) * CHUNK_SIZE),
        index,
      });
      if (index % 12 === 0) {
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
      updateMessage(id, {
        attachment: attachment(
          meta,
          Math.round(((index + 1) / meta.chunks) * 100),
          "sending",
          file.uri,
        ),
      });
    }
    sendWireMessage({ type: "file-end", file: meta });
    updateMessage(id, { attachment: attachment(meta, 100, "sent", file.uri) });
  } catch {
    updateMessage(id, { attachment: attachment(meta, 0, "failed", file.uri) });
    throw new Error("تعذر إرسال الملف داخل الغرفة المحلية.");
  }
}

export async function stopLocalRoom() {
  client?.destroy();
  client = null;
  connectedSockets.forEach((socket) => socket.destroy());
  connectedSockets.clear();
  hostSessions.clear();
  receiveBuffers = new Map();
  incomingTransfers = new Map();
  if (server?.listening) server.close();
  server = null;
  emit({
    mode: "idle",
    hostIp: undefined,
    roomCode: undefined,
    guestCount: 0,
    error: undefined,
    messages: [],
  });
}

export const LOCAL_ROOM_PORT = PORT;
export const LOCAL_ROOM_MAX_FILE_BYTES = MAX_FILE_BYTES;
