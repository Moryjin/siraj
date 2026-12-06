import { assertCoreId, createReferenceId } from "./identity";
import type { AuditEvent, AuditSink } from "./types";

export type CreateAuditEventInput = Omit<
  AuditEvent,
  "eventId" | "occurredAtMs"
> & { eventId?: string; occurredAtMs?: number };

export function createAuditEvent(input: CreateAuditEventInput): AuditEvent {
  const occurredAtMs = input.occurredAtMs ?? Date.now();
  if (!Number.isSafeInteger(occurredAtMs) || occurredAtMs <= 0)
    throw new Error(
      "occurredAtMs must be a valid Unix timestamp in milliseconds.",
    );
  return {
    eventId: assertCoreId(
      input.eventId ?? createReferenceId("audit", occurredAtMs),
      "eventId",
    ),
    category: input.category,
    action: input.action.trim().slice(0, 120),
    ...(input.subjectId
      ? { subjectId: assertCoreId(input.subjectId, "subjectId") }
      : {}),
    occurredAtMs,
    ...(input.metadata ? { metadata: { ...input.metadata } } : {}),
  };
}

/** Small in-memory sink intended for tests and reference interfaces only. */
export class MemoryAuditSink implements AuditSink {
  private events: AuditEvent[] = [];

  append(event: AuditEvent): void {
    this.events.push({
      ...event,
      metadata: event.metadata ? { ...event.metadata } : undefined,
    });
  }

  list(): readonly AuditEvent[] {
    return [...this.events];
  }

  clear(): void {
    this.events = [];
  }
}
