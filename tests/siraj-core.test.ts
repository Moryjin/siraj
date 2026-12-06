import { describe, expect, it } from "vitest";

import {
  MemoryAuditSink,
  createCapabilityGrant,
  createAuditEvent,
  createIdentityVerification,
  createMessageEnvelope,
  createReferenceMessageBinding,
  createUnavailableTransport,
  markIdentityChanged,
  selectTransport,
  validateRelayPolicy,
} from "../siraj-core/src";

describe("Siraj Core", () => {
  it("creates a versioned, content-free local binding for the reference app", () => {
    const binding = createReferenceMessageBinding({
      conversationId: "lina",
      recipientIdentityId: "lina",
      senderIdentityId: "sara_ali",
      senderDeviceId: "reference-device",
      content: { kind: "text", byteLength: 28 },
    });

    expect(binding.protocolVersion).toBe("0.1.0");
    expect(binding.deliveryState).toBe("local-only");
    expect(binding.envelopeId).toMatch(/^env-/);
  });

  it("validates the routing budget and recipients before creating an envelope", () => {
    expect(() =>
      createMessageEnvelope({
        conversationId: "chat-one",
        conversationKind: "direct",
        sender: {
          identityId: "sara",
          deviceId: "device-one",
          verification: "unknown",
        },
        recipients: [],
        content: { kind: "text" },
      }),
    ).toThrow("at least one recipient");

    expect(() =>
      createMessageEnvelope({
        conversationId: "chat-one",
        conversationKind: "direct",
        sender: {
          identityId: "sara",
          deviceId: "device-one",
          verification: "unknown",
        },
        recipients: [{ identityId: "lina" }],
        content: { kind: "text" },
        maxHops: 33,
      }),
    ).toThrow("0 to 32");
  });

  it("keeps unavailable transports explicit instead of pretending a message was delivered", async () => {
    const adapter = createUnavailableTransport("lan");
    const selection = await selectTransport([adapter], ["lan"]);
    expect(selection).toBeUndefined();
  });

  it("ranks transports listed in preferredOrder ahead of unlisted transports", async () => {
    const createAvailable = (kind: "internet" | "lan" | "bluetooth") => ({
      kind,
      availability: async () => ({ kind, available: true }),
      enqueue: async (envelope: { envelopeId: string }) => ({
        envelopeId: envelope.envelopeId,
        transport: kind,
        state: "queued" as const,
      }),
    });

    const selection = await selectTransport(
      [
        createAvailable("internet"),
        createAvailable("bluetooth"),
        createAvailable("lan"),
      ],
      ["lan", "bluetooth"],
    );

    expect(selection?.adapter.kind).toBe("lan");
  });

  it("keeps audit events separate from message content", () => {
    const sink = new MemoryAuditSink();
    sink.append(
      createAuditEvent({
        category: "transport",
        action: "adapter.checked",
        subjectId: "lan",
        metadata: { available: false },
      }),
    );

    expect(sink.list()).toHaveLength(1);
    expect(sink.list()[0]).toMatchObject({
      category: "transport",
      action: "adapter.checked",
    });
  });

  it("models verification as evidence and raises an explicit identity-changed state", () => {
    const verified = createIdentityVerification(
      "lina",
      "verified",
      [{ kind: "manual-comparison", observedAtMs: 100 }],
      100,
    );
    const changed = markIdentityChanged(verified, 200);

    expect(changed.state).toBe("identity-changed");
    expect(changed.evidence).toHaveLength(1);
  });

  it("requires a reason and a narrow scope for plugin access", () => {
    const grant = createCapabilityGrant({
      pluginId: "translate-plugin",
      capability: "messages.read",
      reason: "User requested one-message translation",
      scope: "conversation:lina/message:local-preview",
      grantedAtMs: 100,
      expiresAtMs: 200,
    });

    expect(grant.capability).toBe("messages.read");
    expect(() => createCapabilityGrant({ ...grant, reason: "" })).toThrow(
      "reason and a scope",
    );
  });

  it("rejects a relay policy that lacks explicit user consent", () => {
    expect(() =>
      validateRelayPolicy({
        enabled: true,
        explicitConsent: false,
        maxHops: 3,
        maxEnvelopeBytes: 64_000,
      }),
    ).toThrow("explicit consent");
  });
});
