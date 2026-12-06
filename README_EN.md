<div align="center">
  <img src="website/assets/icon.png" alt="Siraj logo" width="96" height="96" />

  <h1>Siraj · سراج</h1>

  <p><strong>An Arabic-first, RTL-native open-source messaging prototype built with Expo, React Native, local LAN/Bluetooth rooms, and a standalone contract core.</strong></p>

  <p>An Arabic project from <strong>Libya</strong> · Created by <strong>Abdulazim Alshurayqi</strong></p>

  <p>
    <a href="https://github.com/Moryjin/siraj/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Moryjin/siraj/ci.yml?branch=main&label=CI&style=flat-square" alt="CI Status" /></a>
    <a href="https://github.com/Moryjin/siraj/releases/latest"><img src="https://img.shields.io/badge/Android%20APK-v4.0.0%20Kotlin-d97706?style=flat-square&logo=android&logoColor=white" alt="Download Android APK" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-0f766e?style=flat-square" alt="MIT License" /></a>
    <img src="https://img.shields.io/badge/Kotlin-2.1%20Native-7F52FF?style=flat-square&logo=kotlin&logoColor=white" alt="Kotlin 2.1" />
    <img src="https://img.shields.io/badge/Jetpack%20Compose-Material%203-141933?style=flat-square&logo=jetpackcompose&logoColor=white" alt="Jetpack Compose" />
    <img src="https://img.shields.io/badge/Realtime-Supabase%20RLS-0f766e?style=flat-square&logo=supabase&logoColor=white" alt="Supabase Realtime" />
  </p>

  <p>
    <a href="https://github.com/Moryjin/siraj/releases/latest"><strong>📱 Download Android APK</strong></a> ·
    <a href="https://moryjin.github.io/siraj/"><strong>🌐 Live Website</strong></a> ·
    <a href="#why-siraj">Features</a> ·
    <a href="#architecture">Architecture</a> ·
    <a href="#run-locally">Quick Start</a> ·
    <a href="#documentation-map">Docs</a> ·
    <a href="README.md">العربية</a>
  </p>
</div>

---

> [!IMPORTANT]
> **Prototype · Open-Source Messaging Foundation**
>
> **Siraj is not a finished production messenger and does not claim audited end-to-end encryption or cross-device sync yet.** Its goal is to provide a clean, honest, Arabic-first open-source foundation that developers can learn from, inspect, extend, or build upon under the `MIT` license.

<div align="center">
  <img src="docs/images/siraj-website-preview.webp" alt="Siraj website preview" width="840" />
</div>

---

## ✨ Why Siraj?

Siraj is not a static screen kit. It is a **practical foundation for a modern Arabic messaging app** combining `Expo` and `React Native` flows, offline local rooms (`LAN TCP` & `Bluetooth`), a standalone protocol contract package (`siraj-core`), and an optional server (`Express + tRPC`) with explicit engineering boundaries.

| Pillar | What you actually get |
|---|---|
| **Arabic-First (`RTL`)** | Native RTL alignment, flows, and typography designed for Arabic first, plus English, French, Turkish, and Spanish, with `Light`, `Dark`, and `AMOLED` themes. |
| **Standalone `Siraj Core`** | Decoupled identity, device verification, content-free message envelopes, transport selection, audit events, and capability grants in [`siraj-core`](siraj-core). |
| **Offline-Capable Rooms** | Local Wi-Fi `TCP` rooms with room-code authentication, socket-bound sender identity, and file transfer up to `3MB`, plus Android `Bluetooth Classic` chat. |
| **Disciplined Local & Server Security** | Salted hashed local vault secrets, PIN brute-force lockout, comprehensive local wipe, server-only `Gemini` integration with rate limiting, and explicit `CORS` allowlisting. |
| **Standalone Landing Site** | A responsive static Arabic site in [`website`](website) with live theme switching and interactive previews, ready for `GitHub Pages`. |

---

## 🧭 Architecture

```mermaid
flowchart LR
    App["Siraj v2.0 App<br/>Lantern &amp; Proof · Reanimated 4 · RTL"] --> Core["siraj-core<br/>Envelopes · Identity · Policies · Audit"]
    App --> Local["Offline Transport<br/>LAN TCP Rooms &amp; Android Bluetooth"]
    App --> Vault["Local Security<br/>Salted Vault · PIN Lockout · Wipe"]
    App -. "Live Sync (Optional)" .-> Supa["Supabase Realtime + RLS<br/>Profiles · Conversations · Messages"]
    App -. "Optional tRPC API" .-> Server["Express + tRPC Server<br/>CORS Guard · Rate Limiter"]
    Server -. "Server-Side Only" .-> Gemini["Gemini Assistant API"]
```

- **Trustless Network Roadmap:** [Siraj Network & Siraj Core Roadmap](docs/SIRAJ_TRUSTLESS_NETWORK_EN.md)
- **Standalone Core Guide:** [Siraj Core Documentation](docs/SIRAJ_CORE_EN.md)
- **Privacy & Emergency Mode:** [Privacy & Emergency Wipe Changes](docs/PRIVACY_EMERGENCY_CHANGES_EN.md)

---

## 🔍 Explicit Boundaries (Local Today vs. Server Needed)

> **Engineering honesty first:** We clearly separate what runs locally today from what requires shared backend infrastructure and an independent security audit before serving real users.

| Area | Available in Current Prototype | Required Before Production |
|---|---|---|
| **Accounts & Profile** | Local email flow with salted vault hashing, English Siraj ID, and change cooldowns | Shared identity provider and server-backed account recovery |
| **Conversations & Media** | 1:1 chats, replies, reactions, pinning, scheduling, disappearing timer, and media/voice flows | `WebSocket` real-time sync, signed object storage, and audited `E2EE` |
| **Communities & Feed** | Groups, stories, For You feed, comments, and local owner moderation | Shared content database, authorization rules, and server moderation |
| **Local Rooms (`LAN / BT`)** | Code-authenticated `TCP` LAN rooms with file transfer + Android `Bluetooth Classic` | Two-device field testing + transport-layer encryption |
| **Voice & Video Calls** | Local call UI, camera preview, permissions, and history ([`CALLS.md`](CALLS.md)) | `WebRTC`, authenticated signaling server, and `STUN/TURN` relays |
| **AI Assistant (`Gemini`)** | Optional server-side endpoint with rate limiting; zero keys in the client bundle | Per-user quotas and production telemetry when scaled |

<details>
<summary><strong>📋 View Full Feature Catalogue (click to expand)</strong></summary>

### Account, Identity & Privacy
| Feature | Details | Status |
|---|---|---|
| Local sign-in & sign-up | Email forms with field validation and salted local credential hashing | Local or UI |
| Siraj ID & cooldowns | English ID with instant validation; name change every 7 days, ID every 30 days | Local or UI |
| Hidden chats & vault | Separate locked space with PIN brute-force cooldown (`PIN Lockout`) | Local or UI |
| Local wipe & capture shield | Wipes app state, vault secrets, and local-room files + native screen-capture protection | Local or UI |
| Blocking, reporting & owner panel | Local moderation controls and transparent security documentation | Local or UI |

### Conversations, Media & Community
| Feature | Details | Status |
|---|---|---|
| 1:1 messaging & organization | Replies, reactions, pinning, saving, muting, unread flags, and in-chat search | Local or UI |
| Disappearing & scheduled items | Local expiry timer and local message/post scheduling | Local or UI |
| Media & voice | Direct camera, quality presets, image compression, and press-and-hold voice notes | Server required for sharing |
| Groups & For You feed | Groups up to 1,000 members, stories, topics, and post visibility controls | Server required for sync |

### Local Connectivity & Experience
| Feature | Details | Status |
|---|---|---|
| Local LAN rooms | Same-network messaging without internet, room-code auth, file transfer up to 3MB, and delete-for-all | Needs two-device field testing |
| Bluetooth chat | Android `Bluetooth Classic` discovery, connection, and chat | Needs two-device field testing |
| Calls, browser & themes | Call screen, mini browser, full-screen YouTube, and Light / Dark / AMOLED themes | Local or UI |

</details>

---

## ⚡ Run Locally

Requires **`Node.js 22`** and **`pnpm`**. No API key is needed to run the app UI or tests.

```bash
git clone https://github.com/Moryjin/siraj.git
cd siraj
pnpm install
pnpm dev
```

### Quality Checks

```bash
pnpm check        # TypeScript check for app & server
pnpm core:check   # TypeScript check for standalone siraj-core
pnpm lint         # ESLint check
pnpm test         # Vitest unit test suite
```

> For optional server environment variables (`GEMINI_API_KEY`, `ALLOWED_ORIGINS`, `EXPO_PUBLIC_API_BASE_URL`), copy [`ENVIRONMENT_TEMPLATE.txt`](ENVIRONMENT_TEMPLATE.txt) to `.env` locally and never commit it.

---

## 🌐 Free Static Website via GitHub Pages

A standalone Arabic landing page lives in [`website`](website) with zero server dependencies or secrets. Once **GitHub Pages** is enabled with **GitHub Actions** as the source, [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) publishes it automatically from `main`.

---

## 📚 Documentation Map

| Document | Purpose |
|---|---|
| [Build & Run Guide](docs/BUILD_AND_RUN_EN.md) | Setup, local dev, web & Android builds, and multi-user limits |
| [Standalone `Siraj Core`](docs/SIRAJ_CORE_EN.md) | Contract package for identity, envelopes, transport, audit, and capabilities |
| [Trustless Network Roadmap](docs/SIRAJ_TRUSTLESS_NETWORK_EN.md) | Future architecture direction and `Libya Offline Pack` |
| [Security Policy](SECURITY.md) | Responsible disclosure and current security boundaries |
| [Privacy & Emergency Mode](docs/PRIVACY_EMERGENCY_CHANGES_EN.md) | Capture shields, local wipe, and practical boundaries |
| [Local Messaging](docs/LOCAL_MESSAGING.md) · [Bluetooth (AR)](docs/BLUETOOTH_CHAT_AR.md) | Same-network LAN room and Android Bluetooth guides |
| [Hosting Options (AR)](docs/HOSTING_OPTIONS_AR.md) · [Free Hosting (AR)](docs/FREE_HOSTING_OPTIONS_AR.md) | Practical hosting comparison for future backend deployment |
| [Contributing](CONTRIBUTING.md) · [User Agreement (AR)](docs/USER_AGREEMENT_AR.md) | Contribution standards and fair-use guidelines |
| [v1.2.0 Release Notes](docs/RELEASE_NOTES_v1.2.0_EN.md) | Summary of v1.2.0 additions and scope |

---

## 🤝 Contributing & License

Contributions, translations, and responsible security reviews are welcome — start with [`CONTRIBUTING.md`](CONTRIBUTING.md).

Licensed under **[`MIT`](LICENSE)**. Keep the copyright notice and license text in derivative distributions, and we appreciate attribution to the original repository:

`Built from the Siraj prototype — https://github.com/Moryjin/siraj`
