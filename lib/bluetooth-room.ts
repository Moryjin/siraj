import { PermissionsAndroid, Platform } from "react-native";

export type BluetoothPeer = {
  id: string;
  name: string;
  address: string;
  bonded?: boolean;
};
export type BluetoothChatMessage = {
  id: string;
  text: string;
  mine: boolean;
  createdAt: string;
};
export type BluetoothRoomState = {
  phase: "idle" | "scanning" | "waiting" | "connecting" | "connected" | "error";
  peers: BluetoothPeer[];
  activePeer?: BluetoothPeer;
  messages: BluetoothChatMessage[];
  error?: string;
};

type Listener = (state: BluetoothRoomState) => void;
const initialState: BluetoothRoomState = {
  phase: "idle",
  peers: [],
  messages: [],
};
let state = initialState;
let device: any;
let nativeSubscription: { remove: () => void } | undefined;
const listeners = new Set<Listener>();

function emit(update: Partial<BluetoothRoomState>) {
  state = { ...state, ...update };
  listeners.forEach((listener) => listener(state));
}
function bluetooth() {
  if (Platform.OS !== "android")
    throw new Error(
      "مراسلة البلوتوث متاحة حالياً على Android داخل بناء سراج المخصص.",
    );
  return require("react-native-bluetooth-classic").default as any;
}
async function ensureBluetoothPermissions() {
  if (Platform.OS !== "android" || Number(Platform.Version) < 31) return;
  const result = await PermissionsAndroid.requestMultiple([
    PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
    PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
    PermissionsAndroid.PERMISSIONS.BLUETOOTH_ADVERTISE,
  ]);
  if (
    Object.values(result).some(
      (status) => status !== PermissionsAndroid.RESULTS.GRANTED,
    )
  )
    throw new Error(
      "اسمح لسراج بالوصول إلى الأجهزة القريبة لاستخدام مراسلة البلوتوث.",
    );
}
function deviceInfo(raw: any): BluetoothPeer {
  return {
    id: raw.id || raw.address,
    name: raw.name || "جهاز قريب",
    address: raw.address || raw.id,
    bonded: Boolean(raw.bonded),
  };
}
function addIncoming(raw: string) {
  try {
    const packet = JSON.parse(raw) as {
      type?: string;
      id?: string;
      text?: string;
    };
    if (packet.type === "siraj-message" && packet.text)
      emit({
        messages: [
          ...state.messages,
          {
            id: packet.id || `bt-${Date.now()}`,
            text: packet.text,
            mine: false,
            createdAt: "الآن",
          },
        ],
      });
  } catch {
    /* تجاهل البيانات التي لا تتبع بروتوكول سراج */
  }
}
function bind(active: any) {
  nativeSubscription?.remove();
  nativeSubscription = active.onDataReceived((event: { data: string }) =>
    addIncoming(event.data),
  );
}

export function subscribeBluetoothRoom(listener: Listener) {
  listeners.add(listener);
  listener(state);
  return () => {
    listeners.delete(listener);
  };
}
export async function scanBluetoothPeers() {
  try {
    emit({ phase: "scanning", error: undefined });
    await ensureBluetoothPermissions();
    const module = bluetooth();
    const available = await module.isBluetoothAvailable();
    if (!available) throw new Error("لا يدعم هذا الجهاز البلوتوث.");
    if (!(await module.isBluetoothEnabled())) {
      const enabled = await module.requestBluetoothEnabled();
      if (!enabled) throw new Error("فعّل البلوتوث للبحث عن الأجهزة القريبة.");
    }
    const known = (await module.getBondedDevices()).map(deviceInfo);
    const discovered = (await module.startDiscovery()).map(deviceInfo);
    const peers = [...known, ...discovered].filter(
      (item, index, all) =>
        item.address &&
        all.findIndex((candidate) => candidate.address === item.address) ===
          index,
    );
    emit({ phase: "idle", peers });
  } catch (error) {
    emit({
      phase: "error",
      error:
        error instanceof Error
          ? error.message
          : "تعذر البحث عن أجهزة البلوتوث.",
    });
  }
}
export async function waitForBluetoothPeer() {
  try {
    emit({ phase: "waiting", error: undefined });
    await ensureBluetoothPermissions();
    const module = bluetooth();
    if (
      !(await module.isBluetoothEnabled()) &&
      !(await module.requestBluetoothEnabled())
    )
      throw new Error("فعّل البلوتوث لاستقبال اتصال محلي.");
    device = await module.accept({ delimiter: "\n", charset: "utf-8" });
    const peer = deviceInfo(device);
    bind(device);
    emit({
      phase: "connected",
      activePeer: peer,
      peers: state.peers.some((item) => item.address === peer.address)
        ? state.peers
        : [...state.peers, peer],
    });
  } catch (error) {
    emit({
      phase: "error",
      error:
        error instanceof Error ? error.message : "تعذر انتظار اتصال البلوتوث.",
    });
  }
}
export async function connectBluetoothPeer(peer: BluetoothPeer) {
  try {
    emit({ phase: "connecting", activePeer: peer, error: undefined });
    await ensureBluetoothPermissions();
    const module = bluetooth();
    device = await module.connectToDevice(peer.address, {
      delimiter: "\n",
      charset: "utf-8",
    });
    bind(device);
    emit({ phase: "connected", activePeer: peer });
  } catch (error) {
    emit({
      phase: "error",
      error:
        error instanceof Error ? error.message : "تعذر الاتصال بالجهاز المحدد.",
    });
  }
}
export async function sendBluetoothMessage(text: string) {
  const clean = text.trim();
  if (!clean || !device) return false;
  try {
    const packet = {
      type: "siraj-message",
      id: `bt-${Date.now()}`,
      text: clean,
    };
    await device.write(`${JSON.stringify(packet)}\n`, "utf-8");
    emit({
      messages: [
        ...state.messages,
        { id: packet.id, text: clean, mine: true, createdAt: "الآن" },
      ],
    });
    return true;
  } catch (error) {
    emit({
      phase: "error",
      error: error instanceof Error ? error.message : "تعذر إرسال الرسالة.",
    });
    return false;
  }
}
export async function closeBluetoothRoom() {
  try {
    nativeSubscription?.remove();
    nativeSubscription = undefined;
    if (device) await device.disconnect();
  } catch {
    /* لا يمنع الإغلاق */
  } finally {
    device = undefined;
    emit({ ...initialState });
  }
}
