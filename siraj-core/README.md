# @siraj/core

**العربية:** [دليل Siraj Core بالعربية](../docs/SIRAJ_CORE_AR.md) · **English:** [Siraj Core guide](../docs/SIRAJ_CORE_EN.md)

`@siraj/core` is the standalone, transport-agnostic foundation used by the Siraj reference application. It contains typed contracts and small deterministic helpers for identity evidence, device state, message envelopes, transport adapters, audit events, narrowly scoped plugin capabilities, privacy budgets, and policy validation.

> **Prototype boundary:** Core does not encrypt or sign messages, generate keys, scan a QR code, discover devices, run a relay, schedule destructive actions, or connect to any server. Its contracts deliberately reserve those jobs for a reviewed protocol and host implementation.

## What is included now

| Module | Current responsibility |
|---|---|
| `identity` and `verification` | Valid IDs, evidence-based identity/device states, and explicit identity-change status |
| `message` | Versioned, content-descriptor-only envelopes and local message bindings |
| `transport` | Explicit adapter contract and an unavailable adapter that never pretends delivery succeeded |
| `audit` | Content-free audit event shape and test/reference memory sink |
| `plugins` | Narrow plugin capability grants with a reason, scope, and optional expiry |
| `policies` | Validated relay-consent and stored Panic Mode / Dead Man’s Switch policy intent |

## Use in this repository

The Siraj application maps new local chat messages to a `CoreMessageBinding`. That binding stores a protocol version, envelope ID, timestamp, and `local-only` delivery state. Message text, media URIs, credentials, and keys are intentionally not copied into Core.

```ts
import { createReferenceMessageBinding } from "@siraj/core";

const binding = createReferenceMessageBinding({
  conversationId: "lina",
  recipientIdentityId: "lina",
  senderIdentityId: "sara_ali",
  senderDeviceId: "reference-device",
  content: { kind: "text", byteLength: 28 },
});
```

## Build and package

From the repository root, run `pnpm core:check` to type-check Core and `pnpm core:build` to generate `siraj-core/dist`. The package can then be inspected with `cd siraj-core && npm pack --dry-run`. It is included in the source and user-release archive; it is **not** published to npm by this repository.

Read [ARCHITECTURE.md](ARCHITECTURE.md) for the contract boundaries and future protocol work. The package uses the [MIT License](LICENSE).
