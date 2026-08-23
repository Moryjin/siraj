import type { AuditEvent, AuditSink } from "./types";
export type CreateAuditEventInput = Omit<AuditEvent, "eventId" | "occurredAtMs"> & {
    eventId?: string;
    occurredAtMs?: number;
};
export declare function createAuditEvent(input: CreateAuditEventInput): AuditEvent;
/** Small in-memory sink intended for tests and reference interfaces only. */
export declare class MemoryAuditSink implements AuditSink {
    private events;
    append(event: AuditEvent): void;
    list(): readonly AuditEvent[];
    clear(): void;
}
