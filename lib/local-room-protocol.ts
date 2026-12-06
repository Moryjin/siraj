export const LOCAL_ROOM_MAX_FILE_BYTES = 3 * 1024 * 1024;
export const LOCAL_ROOM_MAX_BUFFER_BYTES = 256 * 1024;
export const LOCAL_ROOM_MAX_CHUNKS = 400;
export const LOCAL_ROOM_CACHE_SUBDIR = "siraj-local/";

export type FramedDataResult =
  | { ok: true; lines: string[]; buffer: string }
  | { ok: false; reason: "buffer_overflow" };

/**
 * Splits newline-delimited JSON frames while enforcing an upper bound on
 * buffered data to prevent unbounded memory growth from malformed streams.
 */
export function appendFramedData(
  existingBuffer: string,
  incoming: string,
  maxBytes = LOCAL_ROOM_MAX_BUFFER_BYTES,
): FramedDataResult {
  if (existingBuffer.length + incoming.length > maxBytes) {
    return { ok: false, reason: "buffer_overflow" };
  }

  const combined = `${existingBuffer}${incoming}`;
  const parts = combined.split("\n");
  const buffer = parts.pop() ?? "";
  const lines = parts.map((line) => line.trim()).filter(Boolean);

  return { ok: true, lines, buffer };
}

export function validateIncomingFileMeta(meta: {
  size: number;
  chunks: number;
}): boolean {
  if (
    !Number.isFinite(meta.size) ||
    meta.size < 0 ||
    meta.size > LOCAL_ROOM_MAX_FILE_BYTES
  ) {
    return false;
  }
  if (
    !Number.isInteger(meta.chunks) ||
    meta.chunks < 1 ||
    meta.chunks > LOCAL_ROOM_MAX_CHUNKS
  ) {
    return false;
  }
  return true;
}

export type HostSessionAuthResult =
  | { ok: true; sender: string }
  | { ok: false };

export function createHostSessionRegistry<TSocket>() {
  const sessions = new Map<TSocket, { sender: string }>();

  return {
    authenticate(
      socket: TSocket,
      providedCode: string | undefined,
      expectedCode: string | undefined,
      rawSender?: string,
    ): HostSessionAuthResult {
      const cleanExpected = expectedCode?.trim().toUpperCase();
      const cleanProvided = providedCode?.trim().toUpperCase();
      if (!cleanExpected || !cleanProvided || cleanProvided !== cleanExpected) {
        return { ok: false };
      }
      const sender = rawSender?.trim().slice(0, 60) || "ضيف";
      sessions.set(socket, { sender });
      return { ok: true, sender };
    },

    isAuthenticated(socket: TSocket): boolean {
      return sessions.has(socket);
    },

    getSender(socket: TSocket): string | undefined {
      return sessions.get(socket)?.sender;
    },

    canDeleteMessage(socket: TSocket, targetSender: string): boolean {
      const boundSender = sessions.get(socket)?.sender;
      return Boolean(boundSender && boundSender === targetSender);
    },

    remove(socket: TSocket): void {
      sessions.delete(socket);
    },

    clear(): void {
      sessions.clear();
    },

    authenticatedPeers(): TSocket[] {
      return Array.from(sessions.keys());
    },

    size(): number {
      return sessions.size;
    },
  };
}
