# Siraj Core architecture

## Purpose

Siraj Core separates stable messaging-domain contracts from the Expo user interface and from any future server or local-network implementation. It turns the phrase **“proof, not trust”** into explicit states and interfaces, while avoiding security claims that the current prototype cannot support.

## Contract flow

```text
Reference app message
        |
        v
Content descriptor + identity/device evidence
        |
        v
Versioned MessageEnvelope ----> TransportAdapter (future host implementation)
        |                                      |
        v                                      v
CoreMessageBinding                       TransportReceipt
        |
        v
Content-free AuditEvent
```

The reference app uses `CoreMessageBinding` only. A future protocol host may serialise an envelope, encrypt a payload, sign the result, select a transport, and record a receipt. Core intentionally does not implement those security-sensitive operations.

## Evidence, not blanket trust

`VerificationState` is one of `unknown`, `verified`, `identity-changed`, or `revoked`. A `verified` state can include evidence such as a device-to-device QR comparison or a future signed proof. It does not state that a device, server, contact, or plugin is universally trustworthy.

When a contact identity changes, `markIdentityChanged` preserves prior evidence while requiring the host application to surface a new verification action before the user continues sensitive communication.

## Transport boundary

Every `TransportAdapter` exposes availability and enqueue operations. The current `createUnavailableTransport` implementation returns an explicit failed receipt; it never reports a network delivery that did not happen. LAN, Bluetooth, relay, and Internet adapters remain host-provided future work.

`RelayPolicy` requires explicit user consent and bounded hop and envelope-size values. Validation is not routing: a production mesh must still add cryptographic authentication, replay protection, loop prevention, quotas, battery/data controls, abuse controls, and independent review.

## Least-privilege boundary

`CapabilityGrant` gives one plugin one declared capability for one reason and scope, optionally until an expiry time. `PrivacyBudget` records a feature purpose, data classes, scope, and optional expiry. Neither construct grants operating-system access by itself; a host must enforce it and write appropriate content-free audit events.

## Safety boundary

Panic Mode and Dead Man’s Switch types store policy intent only. Core does not schedule a background timer, erase data, revoke a remote session, or uninstall an application. Those actions require host implementation, clear user confirmation, recovery design, and an independent threat-model review.
