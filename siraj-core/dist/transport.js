"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.selectTransport = selectTransport;
exports.createUnavailableTransport = createUnavailableTransport;
/**
 * Chooses the first available adapter in explicit application-defined order.
 * It performs no network discovery or sending.
 */
async function selectTransport(adapters, preferredOrder) {
    const rankOf = (kind) => {
        const index = preferredOrder.indexOf(kind);
        return index === -1 ? Number.MAX_SAFE_INTEGER : index;
    };
    const ranked = [...adapters].sort((left, right) => rankOf(left.kind) - rankOf(right.kind));
    for (const adapter of ranked) {
        const availability = await adapter.availability();
        if (availability.available)
            return { adapter, availability };
    }
    return undefined;
}
/**
 * A deliberately inert adapter for UI previews and local-first flows.
 * It never writes to a network and records no payload.
 */
function createUnavailableTransport(kind, reason = "No transport adapter is configured.") {
    return {
        kind,
        availability: async () => ({ kind, available: false, reason }),
        enqueue: async (envelope) => ({
            envelopeId: envelope.envelopeId,
            transport: kind,
            state: "failed",
            errorCode: "transport_unavailable",
        }),
    };
}
