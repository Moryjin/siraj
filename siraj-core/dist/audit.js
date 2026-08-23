"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MemoryAuditSink = void 0;
exports.createAuditEvent = createAuditEvent;
const identity_1 = require("./identity");
function createAuditEvent(input) {
    const occurredAtMs = input.occurredAtMs ?? Date.now();
    if (!Number.isSafeInteger(occurredAtMs) || occurredAtMs <= 0)
        throw new Error("occurredAtMs must be a valid Unix timestamp in milliseconds.");
    return {
        eventId: (0, identity_1.assertCoreId)(input.eventId ?? (0, identity_1.createReferenceId)("audit", occurredAtMs), "eventId"),
        category: input.category,
        action: input.action.trim().slice(0, 120),
        ...(input.subjectId ? { subjectId: (0, identity_1.assertCoreId)(input.subjectId, "subjectId") } : {}),
        occurredAtMs,
        ...(input.metadata ? { metadata: { ...input.metadata } } : {}),
    };
}
/** Small in-memory sink intended for tests and reference interfaces only. */
class MemoryAuditSink {
    events = [];
    append(event) {
        this.events.push({ ...event, metadata: event.metadata ? { ...event.metadata } : undefined });
    }
    list() {
        return [...this.events];
    }
    clear() {
        this.events = [];
    }
}
exports.MemoryAuditSink = MemoryAuditSink;
