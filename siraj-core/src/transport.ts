import type {
  MessageEnvelope,
  TransportAdapter,
  TransportAvailability,
  TransportKind,
} from "./types";

export type TransportSelection = {
  adapter: TransportAdapter;
  availability: TransportAvailability;
};

/**
 * Chooses the first available adapter in explicit application-defined order.
 * It performs no network discovery or sending.
 */
export async function selectTransport(
  adapters: readonly TransportAdapter[],
  preferredOrder: readonly TransportKind[],
): Promise<TransportSelection | undefined> {
  const rankOf = (kind: TransportKind): number => {
    const index = preferredOrder.indexOf(kind);
    return index === -1 ? Number.MAX_SAFE_INTEGER : index;
  };
  const ranked = [...adapters].sort(
    (left, right) => rankOf(left.kind) - rankOf(right.kind),
  );
  for (const adapter of ranked) {
    const availability = await adapter.availability();
    if (availability.available) return { adapter, availability };
  }
  return undefined;
}

/**
 * A deliberately inert adapter for UI previews and local-first flows.
 * It never writes to a network and records no payload.
 */
export function createUnavailableTransport(
  kind: TransportKind,
  reason = "No transport adapter is configured.",
): TransportAdapter {
  return {
    kind,
    availability: async () => ({ kind, available: false, reason }),
    enqueue: async (envelope: MessageEnvelope) => ({
      envelopeId: envelope.envelopeId,
      transport: kind,
      state: "failed",
      errorCode: "transport_unavailable",
    }),
  };
}
