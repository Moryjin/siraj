export const BLUETOOTH_MAX_MESSAGE_CHARS = 4096;
export const BLUETOOTH_MAX_PACKET_BYTES = 8192;
export const BLUETOOTH_MAX_MESSAGES = 300;

export type BluetoothWirePacket = {
  type: "siraj-message";
  id: string;
  text: string;
};

export function createBluetoothMessageId(now = Date.now()): string {
  const entropy = Math.random().toString(36).slice(2, 8);
  return `bt-${now.toString(36)}-${entropy}`;
}

export function encodeBluetoothPacket(
  text: string,
  id = createBluetoothMessageId(),
): string {
  const clean = text.trim().slice(0, BLUETOOTH_MAX_MESSAGE_CHARS);
  const packet: BluetoothWirePacket = {
    type: "siraj-message",
    id,
    text: clean,
  };
  return `${JSON.stringify(packet)}\n`;
}

export function parseBluetoothPacket(raw: string): BluetoothWirePacket | null {
  if (!raw || raw.length > BLUETOOTH_MAX_PACKET_BYTES) {
    return null;
  }

  try {
    const packet = JSON.parse(raw) as Partial<BluetoothWirePacket>;
    if (packet.type !== "siraj-message" || typeof packet.text !== "string") {
      return null;
    }
    const cleanText = packet.text.trim();
    if (!cleanText || cleanText.length > BLUETOOTH_MAX_MESSAGE_CHARS) {
      return null;
    }
    const id =
      typeof packet.id === "string" && packet.id.trim().length > 0
        ? packet.id.trim().slice(0, 80)
        : createBluetoothMessageId();

    return {
      type: "siraj-message",
      id,
      text: cleanText,
    };
  } catch {
    return null;
  }
}
