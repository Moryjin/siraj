import type { TransportAdapter, TransportAvailability, TransportKind } from "./types";
export type TransportSelection = {
    adapter: TransportAdapter;
    availability: TransportAvailability;
};
/**
 * Chooses the first available adapter in explicit application-defined order.
 * It performs no network discovery or sending.
 */
export declare function selectTransport(adapters: readonly TransportAdapter[], preferredOrder: readonly TransportKind[]): Promise<TransportSelection | undefined>;
/**
 * A deliberately inert adapter for UI previews and local-first flows.
 * It never writes to a network and records no payload.
 */
export declare function createUnavailableTransport(kind: TransportKind, reason?: string): TransportAdapter;
