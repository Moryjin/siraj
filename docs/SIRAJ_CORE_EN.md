# Siraj Core: the standalone Siraj foundation

**Language:** [العربية](SIRAJ_CORE_AR.md) · [English](SIRAJ_CORE_EN.md)

> **Current status:** `Siraj Core` now exists as a standalone package in [`siraj-core`](../siraj-core). It is a buildable and testable foundation, not an encryption protocol or production messaging network.

## What Siraj Core is

The package separates shared domain contracts from the Expo interface and from Siraj's future server. A personal, business, or community application can use the same identity, device, message-envelope, transport, and audit contracts while owning its own user experience.

| Area | What exists now | What it does not claim |
|---|---|---|
| Identity and device | Valid IDs and evidence states: unknown, verified, identity changed, or revoked | No keys, passwords, or working cryptographic proof |
| Message | Versioned envelope, identifier, timestamp, content descriptor, and local state | No message body or file, encryption, or signature |
| Transport | Adapter contract, availability selection, and explicit failure when no adapter exists | No working LAN, Bluetooth, or relay transport |
| Audit | A message-content-free event shape for action, reason, scope, and time | No central surveillance or server audit service |
| Plugins | One declared capability with reason, scope, and optional expiry | No plugin installation or execution engine |
| Emergency and relay | Policy contracts for consent and boundaries | No relay runtime, destructive action, or destructive timer |

## Proof rather than trust

Core does not use “trusted device” or “trusted server” as absolute states. An identity keeps an inspectable state with evidence. When a contact identity changes, `markIdentityChanged` produces the `identity-changed` state so the host app can warn the user and request verification again.

> `verified` does not assert universal safety. It only says that the host retains a defined piece of prior evidence, such as a manual comparison, a future device QR check, or a future signed proof.

## Current integration with Siraj

When a new local message is created, the app calls `createChatCoreBinding`. The host application keeps its normal visible message data while Core adds metadata that excludes the text, media URI, and secrets:

```ts
{
  protocolVersion: "0.1.0",
  envelopeId: "env-…",
  createdAtMs: 0,
  deliveryState: "local-only"
}
```

This creates a disciplined path toward a future transport. It does not mean the message left the device or reached another person.

## Build and inspect the package

From the repository root, run:

```bash
pnpm core:check
pnpm core:build
cd siraj-core && npm pack --dry-run
```

The build produces `siraj-core/dist` JavaScript and TypeScript declarations. The package and its explanation are included in the source and user-release archive, but this repository does not publish it to npm. See [`siraj-core/README.md`](../siraj-core/README.md) and [`siraj-core/ARCHITECTURE.md`](../siraj-core/ARCHITECTURE.md) for the technical contract.

## Required work before a real network

| Required stage | Why it cannot be skipped |
|---|---|
| A reviewed encryption and key specification | A message descriptor cannot be presented as working encryption |
| Device QR verification and safe recovery | The design must resist substitution and device loss, not merely show a QR code |
| Bounded LAN, Bluetooth, and relay adapters | They need replay, loop, spam, battery, and data controls |
| Enforced emergency policies | They need consent, safe recovery, and tests against accidental destruction |
| Enforced plugin permissions | The host or operating system must actually enforce a grant, not only record one |

Do not use the current state for sensitive conversations or as a real emergency service.
