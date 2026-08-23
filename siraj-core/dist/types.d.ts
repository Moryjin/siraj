/**
 * Public contracts for Siraj Core.
 *
 * These contracts describe metadata and extension points only. They do not
 * encrypt, sign, discover peers, or send data by themselves.
 */
export declare const SIRAJ_CORE_PROTOCOL_VERSION: "0.1.0";
export type CoreId = string;
export type TransportKind = "local" | "lan" | "bluetooth" | "relay" | "internet";
export type DeliveryState = "local-only" | "queued" | "accepted" | "failed";
export type ConversationKind = "direct" | "group" | "community" | "emergency";
export type ContentKind = "text" | "image" | "video" | "audio" | "file" | "event";
/** Evidence replaces a blanket claim that an identity, device, or server is trusted. */
export type VerificationState = "unknown" | "verified" | "identity-changed" | "revoked";
export type EvidenceKind = "manual-comparison" | "device-qr" | "signed-proof" | "authenticated-server";
export type VerificationEvidence = {
    kind: EvidenceKind;
    observedAtMs: number;
    reference?: string;
};
export type IdentityVerification = {
    identityId: CoreId;
    state: VerificationState;
    evidence: VerificationEvidence[];
    updatedAtMs: number;
};
export type IdentityDescriptor = {
    /** Public, stable identifier chosen by the host application. */
    identityId: CoreId;
    /** Optional presentation label; never a credential. */
    label?: string;
};
export type DeviceDescriptor = {
    deviceId: CoreId;
    identityId: CoreId;
    /** Verification is evidence-based; it is never a blanket trust claim. */
    verification: VerificationState;
};
export type RecipientDescriptor = {
    identityId: CoreId;
    deviceIds?: CoreId[];
};
export type ContentDescriptor = {
    kind: ContentKind;
    /** Byte length is optional metadata and must not be relied on for security. */
    byteLength?: number;
    /** An opaque payload reference supplied by a host application or future protocol. */
    payloadReference?: string;
};
export type MessageEnvelope = {
    protocolVersion: typeof SIRAJ_CORE_PROTOCOL_VERSION;
    envelopeId: CoreId;
    conversationId: CoreId;
    conversationKind: ConversationKind;
    sender: DeviceDescriptor;
    recipients: RecipientDescriptor[];
    content: ContentDescriptor;
    createdAtMs: number;
    expiresAtMs?: number;
    /** Hop budget is descriptive until a routing implementation enforces it. */
    maxHops: number;
};
export type CoreMessageBinding = {
    protocolVersion: typeof SIRAJ_CORE_PROTOCOL_VERSION;
    envelopeId: CoreId;
    createdAtMs: number;
    deliveryState: DeliveryState;
};
export type TransportAvailability = {
    kind: TransportKind;
    available: boolean;
    reason?: string;
};
export type TransportReceipt = {
    envelopeId: CoreId;
    transport: TransportKind;
    state: Exclude<DeliveryState, "local-only">;
    acceptedAtMs?: number;
    errorCode?: string;
};
export interface TransportAdapter {
    readonly kind: TransportKind;
    availability(): Promise<TransportAvailability>;
    enqueue(envelope: MessageEnvelope): Promise<TransportReceipt>;
}
export type AuditCategory = "identity" | "message" | "transport" | "permission" | "recovery";
export type AuditEvent = {
    eventId: CoreId;
    category: AuditCategory;
    action: string;
    subjectId?: CoreId;
    occurredAtMs: number;
    /** Metadata must not contain message bodies, tokens, or private keys. */
    metadata?: Record<string, string | number | boolean>;
};
export interface AuditSink {
    append(event: AuditEvent): Promise<void> | void;
}
export type PluginCapability = "messages.read" | "messages.write" | "contacts.read" | "files.read" | "files.write" | "camera.capture" | "network.transport";
export type CapabilityGrant = {
    pluginId: CoreId;
    capability: PluginCapability;
    reason: string;
    scope: string;
    grantedAtMs: number;
    expiresAtMs?: number;
};
export type PrivacyBudget = {
    featureId: CoreId;
    purpose: string;
    dataClasses: string[];
    scope: string;
    expiresAtMs?: number;
};
export type PanicAction = "lock-app" | "hide-notification-content" | "pause-sync" | "revoke-local-device" | "erase-local-secrets";
export type PanicModePolicy = {
    enabled: boolean;
    actions: PanicAction[];
};
export type DeadMansSwitchPolicy = {
    enabled: boolean;
    confirmationIntervalMs: number;
    actions: Exclude<PanicAction, "lock-app" | "hide-notification-content">[];
};
export type RelayPolicy = {
    enabled: boolean;
    explicitConsent: boolean;
    maxHops: number;
    maxEnvelopeBytes: number;
};
