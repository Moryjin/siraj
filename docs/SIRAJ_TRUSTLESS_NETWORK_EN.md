# Siraj: Trustless Network and Buildable Core Roadmap

> **This is a technical direction for a prototype.** It does not claim that a decentralized network, end-to-end encryption, or complete identity verification already exists. Do not use the current build to protect sensitive data or for real emergency use.

## The idea

Siraj is intended to evolve into a **messaging protocol plus a reference application**, not just one app. A user should control their identity, devices, and keys. Servers and relay devices are constrained transport layers, never parties that receive default trust.

> There is no “trust state.” There is only evidence: a **verified identity, verified device, authenticated server, and source-signed message**.

## Siraj Core

The long-term core separates stable interfaces for messaging, identity, groups, media, local transport, and synchronization from the visual application.

| Layer | Responsibility | Status |
|---|---|---|
| `Siraj Core` | Interfaces for identity, encrypted envelopes, transport, groups, media, and auditability | Future roadmap |
| `Siraj App` | Personal messaging experience | Current prototype |
| `Siraj Business` | Work identity, team spaces, and constrained administration policies | Future roadmap |
| `Siraj Community` | Communities, channels, and sub-groups in a Discord-like experience | Future roadmap |
| `Siraj Offline` | Local connectivity, opt-in relays, and delayed synchronization | Early interfaces exist; a protocol and field testing are required |
| `Libya Offline Pack` | Reference example for unreliable connectivity using LAN, Bluetooth, and delayed sync | Future roadmap |

## Siraj Network and transports

When available, a user could select Internet, local network, or Bluetooth transport. A message must be wrapped before transport; a relay device should not read its contents. Any real relay network requires quotas or fees, anti-spam and loop prevention, session keys, duplicate handling, and explicit opt-in.

| Feature | Meaning | Required before production |
|---|---|---|
| **Local Mesh** | Pass message envelopes between nearby devices as `A → B → C → D` | Routing protocol, loop/spam controls, encryption, and independent review |
| **Siraj Relay** | Explicit consent to let a device relay bounded encrypted traffic | Clear battery/data impact, quotas, instant disablement, and no content storage |
| **Local groups** | Nearby rooms without a central account for campuses, events, or trips | Safe discovery, short-lived invites, moderation rules, and abuse controls |
| **Multi-channel emergency** | Short “I am safe” or “I need help” messages using available transport | Must not be marketed as rescue service; needs delivery receipts, privacy policy, and field tests |
| **Serverless files** | Nearby device-to-device transfer without server content visibility | Connection negotiation, hashes, secure resume, explicit consent, and hostile-file protections |
| **Smart Sync** | Resume interrupted transfers from a verified checkpoint | Encrypted chunks, integrity checks, progress logs, and storage limits |

## Proof instead of trust

| Feature | Proposed behavior |
|---|---|
| No default-trust server | A server coordinates transport or encrypted storage and does not own a user identity or message contents |
| Portable identity | A user can move hosting without making their identity the server's property |
| Unverified device | A new device starts with minimum permissions and is shown as “unverified,” never simply “trusted” |
| Device-to-device verification | A new device shows a QR code for an existing device to verify after a substitution-resistant protocol is designed |
| Message provenance | A signed envelope enables source and integrity verification without exposing unnecessary identity data |
| Identity change | A visible warning says: “This contact’s identity changed. Verify before continuing.” |
| No absolute admin | Sensitive powers are constrained, logged, and may require more than one administrator |

## Privacy and security first

**Siraj Trustless Mode** treats the network, server, another device, a plugin, and a contact account as potentially compromised. It favors minimum necessary data and scoped permissions, rather than calling anything permanently trusted.

| Principle | Future application |
|---|---|
| Privacy Budget | A feature receives only the least data and shortest duration it needs, such as one photo rather than standing camera access |
| Trustless plugins | Every plugin receives explicit capabilities, for example `messages.read`, rather than broad contact, file, or camera access |
| Explainable audit | Siraj records why a permission was granted, its scope, and duration without logging message contents for that purpose |
| Panic Mode | A confirmed action can lock the app, hide notification content, pause syncing, or remove selected local secrets; it cannot claim to delete remote data without server protocol support |
| Dead Man's Switch | An opt-in rule may remove a device or selected local secrets after missed confirmation; it needs strict security review and safe recovery design |

## Community and extensibility

The roadmap includes personal, work, and community identities; Communities containing channels and sub-groups; importable and shareable themes; and a plugin surface with declared capabilities. These are architectural directions, not production guarantees in the current prototype.

## Recommended build order

Define message formats and transport interfaces in `Siraj Core`, then device-to-device verification and a local exportable audit trail. Next, build a small two-device LAN room with signed messages and field test it. Do not build Relay, Federation, or multi-channel emergency flows before an independent cryptographic review, threat model, and abuse-resistance testing.
