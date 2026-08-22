# Siraj v1.1.0 Release Notes

> **Notice:** This is an open-source prototype, not a production-ready messaging product or a build for sensitive situations.

## What is new

| Area | Update |
|---|---|
| Conversation protection | Screen-capture protection for conversations and calls on supported platforms, plus removal of direct copy and share actions from messages |
| Copy attempt | “Protected copy” prevents content from reaching the clipboard and records a local notice; notifying the other party requires server synchronization in a full version |
| Emergency mode | Confirmed removal of local Siraj data, session material, and temporary files with explicit boundary notes |
| Documentation | Real screenshots in Arabic and English build guides, plus detailed privacy-change documentation |
| Siraj Network | Arabic and English roadmaps for Siraj Core, proof-based identity, local connectivity, opt-in relays, and decentralized features |
| Dependencies | `expo-screen-capture` and `expo-file-system` to support capture protection and clearing temporary Siraj files |

## What this release does not promise

This release does not claim complete end-to-end encryption, two-device calls, synchronized messages between friends, a real other-party copy notification, or remote-data deletion. Those features require a reviewed key protocol, authenticated server, real-time synchronization, and independent security review.

## Verification

The package passed TypeScript, ESLint, Vitest, and production web-build checks before preparation. Verify the accompanying SHA-256 file before extracting the archive.
