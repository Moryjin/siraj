# Siraj v1.2.0 release notes

**Language:** [العربية](RELEASE_NOTES_v1.2.0_AR.md) · [English](RELEASE_NOTES_v1.2.0_EN.md)

> This is the **complete Siraj package**: the Siraj application, its interfaces, features, and documentation, plus Siraj Core as a separate layer. It is not a Core-only release.

## Main addition: a standalone Siraj Core

The [`siraj-core`](../siraj-core) package, named `@siraj/core`, can now be built and type-checked independently of Expo. It provides practical contracts for identity and devices, message envelopes, transport adapters, audit records, narrow plugin capabilities, privacy budgets, and Relay, Panic Mode, and Dead Man’s Switch policy intent.

Creating a new local message in the app now also creates a versioned `CoreMessageBinding` with an ID, timestamp, and `local-only` state. This metadata contains no message body, media URI, credential, or key.

| File or path | What was added |
|---|---|
| `siraj-core/src` | Identity, verification, message, transport, audit, plugin, and policy modules |
| `siraj-core/README.md` | Package introduction, build steps, and boundaries |
| `siraj-core/ARCHITECTURE.md` | Contract flow and transport, proof, permission, and emergency boundaries |
| `docs/SIRAJ_CORE_AR.md` | Dedicated Arabic Core guide |
| `docs/SIRAJ_CORE_EN.md` | Dedicated English Core guide |
| `lib/siraj-core-bridge.ts` | A clean bridge from a local app message to content-free Core metadata |

## Trustless principle in executable contracts

Core replaces a blanket “trusted” label with evidence states: `unknown`, `verified`, `identity-changed`, and `revoked`. A verified state does not assert that a device or server is always safe; it retains a defined piece of inspectable evidence. An identity change asks for verification again instead of being silently ignored.

A Relay policy needs explicit consent and bounds for hops and envelope size. Plugins receive one capability with a reason, scope, and optional duration. A privacy budget records what a feature needs, why, and for which scope. These are contracts and safeguards for the next stage; they do not independently run a Relay, plugin, QR flow, or Mesh network.

## What remains unchanged

This remains the complete Siraj application with messaging, media, voice messages, groups, communities, social feed, stories, local calls, Bluetooth, local rooms, browser, YouTube, five languages and RTL, AMOLED, privacy settings, and local Emergency Mode. Those features were not removed or converted into Core.

## Explicit limits

v1.2.0 does not provide finished end-to-end encryption, cryptographic message provenance, working device-to-device QR verification, a multi-hop Local Mesh, a public Relay, or remote wiping. Those features require a key specification, threat model, replay/loop/spam controls, independent review, and field testing.

## Verification and build

Application and Core TypeScript checks, ESLint, application/Core Vitest suites, Expo Web export, and `@siraj/core` package inspection with `npm pack --dry-run` have passed. The user archive contains the complete application, Siraj Core, Core build output, release documentation, and a SHA-256 checksum.

## Before real-user use

Do not use this version for sensitive conversations or as a real emergency service. Shared online use still needs real accounts, an authenticated server, database, real-time synchronization, media storage, and a reviewed cryptographic design.
