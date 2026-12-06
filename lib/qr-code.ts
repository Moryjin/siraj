// Import pure-JS core directly so Metro never pulls Node-only `fs`/`pngjs` renderers.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const QRCore = require("qrcode/lib/core/qrcode") as {
  create: (
    text: string,
    options?: { errorCorrectionLevel?: "L" | "M" | "Q" | "H" },
  ) => { modules: { size: number; data: Uint8Array } };
};

export type QrVectorData = {
  size: number;
  path: string;
};

/**
 * Generates an ISO/IEC 18004 QR matrix as a compact SVG path string
 * (pure JS, zero Canvas/Node dependencies — works identically on Android, iOS, Web, and Vitest).
 */
export function buildQrSvgPath(value: string): QrVectorData {
  const payload = value.trim() || "siraj://";
  const qr = QRCore.create(payload, { errorCorrectionLevel: "M" });
  const size = qr.modules.size;
  const data = qr.modules.data;
  const commands: string[] = [];

  for (let row = 0; row < size; row += 1) {
    let col = 0;
    while (col < size) {
      if (!data[row * size + col]) {
        col += 1;
        continue;
      }
      const start = col;
      while (col < size && data[row * size + col]) {
        col += 1;
      }
      const runLength = col - start;
      commands.push(`M${start} ${row}h${runLength}v1h-${runLength}z`);
    }
  }

  return {
    size,
    path: commands.join(""),
  };
}

export function buildSirajInviteUri(handle: string): string {
  const clean = handle.trim().replace(/^@+/, "").toLowerCase();
  return `siraj://add/${encodeURIComponent(clean || "siraj")}`;
}

export function buildSirajLanUri(hostIp: string, port: number, roomCode: string): string {
  return `siraj://lan?host=${encodeURIComponent(hostIp.trim())}&port=${port}&code=${encodeURIComponent(roomCode.trim().toUpperCase())}`;
}

export type ParsedSirajInvite =
  | { kind: "handle"; handle: string }
  | { kind: "lan"; host: string; port?: number; code: string }
  | null;

export function parseSirajInvite(raw: string): ParsedSirajInvite {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (/^siraj:\/\/add\//i.test(trimmed)) {
    const segment = decodeURIComponent(trimmed.replace(/^siraj:\/\/add\//i, "").split(/[?#]/)[0] ?? "");
    const clean = segment.trim().replace(/^@+/, "").toLowerCase();
    return clean.length >= 2 ? { kind: "handle", handle: `@${clean}` } : null;
  }

  if (/^siraj:\/\/lan\?/i.test(trimmed)) {
    const queryPart = trimmed.slice(trimmed.indexOf("?") + 1);
    const params = new URLSearchParams(queryPart);
    const host = params.get("host")?.trim() ?? "";
    const code = params.get("code")?.trim().toUpperCase() ?? "";
    const portRaw = params.get("port");
    const port = portRaw ? Number(portRaw) : undefined;
    if (host && code) {
      return {
        kind: "lan",
        host,
        port: Number.isFinite(port) ? port : undefined,
        code,
      };
    }
    return null;
  }

  const directHandle = trimmed.replace(/^@+/, "").toLowerCase();
  if (/^[a-z0-9._-]{2,32}$/.test(directHandle)) {
    return { kind: "handle", handle: `@${directHandle}` };
  }

  return null;
}
