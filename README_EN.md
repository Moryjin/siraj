<div align="center">
  <img src="website/assets/icon.png" alt="Siraj Lantern & Proof Logo" width="104" height="104" />

  <h1>Siraj Messenger v5.0 · سراج</h1>

  <p>
    <strong>Native Arabic-First RTL (+ English LTR) Android Messenger built across 6 Modular <code>Kotlin 2.1</code> + <code>Jetpack Compose Material 3</code> Gradle Modules</strong><br />
    <strong>~2.64 MB</strong> Release APK · <code>Room SQLite + DataStore</code> · <code>Android Keystore AES-256-GCM + PBKDF2 120k</code> · <code>WorkManager</code> Outbox · <code>Supabase RLS</code> · Auto <code>LAN NSD</code>
  </p>

  <p>
    <a href="https://github.com/Moryjin/siraj/actions/workflows/ci.yml">
      <img src="https://github.com/Moryjin/siraj/actions/workflows/ci.yml/badge.svg" alt="Android Kotlin Multi-Module CI" />
    </a>
    <a href="https://github.com/Moryjin/siraj/releases/latest">
      <img src="https://img.shields.io/github/v/release/Moryjin/siraj?color=f59e0b&label=Release&style=flat" alt="Latest Release" />
    </a>
    <img src="https://img.shields.io/badge/APK-2.64%20MB%20(-95.8%25)-10b981?style=flat" alt="APK 2.64 MB" />
    <img src="https://img.shields.io/badge/Modules-6%20Kotlin%20Gradle-7f52ff?logo=kotlin&logoColor=white&style=flat" alt="6 Kotlin Modules" />
    <img src="https://img.shields.io/badge/Storage-Room%20SQLite%20%2B%20DataStore-3b82f6?style=flat" alt="Room + DataStore" />
    <img src="https://img.shields.io/badge/Security-Keystore%20AES--256--GCM%20%2B%20PBKDF2-f59e0b?style=flat" alt="Keystore AES-256-GCM" />
    <a href="LICENSE">
      <img src="https://img.shields.io/badge/License-MIT-0f766e?style=flat" alt="MIT License" />
    </a>
  </p>

  <p>
    <a href="https://github.com/Moryjin/siraj/releases/latest"><strong>⬇️ Download Full v5.0.0 Android APK</strong></a>
    &nbsp;·&nbsp;
    <a href="https://moryjin.github.io/siraj/"><strong>🌐 Live Website</strong></a>
    &nbsp;·&nbsp;
    <a href="README.md"><strong>🇱🇾 النسخة العربية</strong></a>
    &nbsp;·&nbsp;
    <a href="FEATURE_STATUS.md"><strong>📊 Honest Feature Status</strong></a>
    &nbsp;·&nbsp;
    <a href="https://github.com/Moryjin/siraj/tree/archive/expo-v3"><strong>📦 Expo v3 Archive</strong></a>
  </p>

  <br />
  <img src="docs/images/siraj-v5-hero-banner.png" alt="Siraj v5.0 Multi-Module Kotlin Native Hero Banner" width="100%" />
</div>

---

## 🚀 Evolution: `v3.1 (Expo)` → `v4.0 (Kotlin)` → `v5.0 (6-Module Platform)`

| Dimension | Legacy (`Expo v3.1`) | `Kotlin v4.0` | Full Release (`Siraj v5.0`) |
| :--- | :--- | :--- | :--- |
| **Release APK Size** | `63.56 MB` | `2.31 MB` | **`~2.64 MB`** (including Room + DataStore + WorkManager + 6 modules!) |
| **Architecture** | Monolithic JS/TS | Single `:app` module | **6 Modular Gradle Libraries** (`model`, `common`, `security`, `database`, `ui`, `app`) |
| **Local Persistence** | `AsyncStorage` | Single JSON file | **`Room SQLite` (6 indexed tables + `outbox_queue`) + `Jetpack DataStore`** |
| **Local Security** | Basic `SHA-256` | Plain `SharedPreferences` | **`Android Keystore AES-256-GCM` + `PBKDF2 120k` + Persistent Lockout + `FLAG_SECURE`** |
| **Backups** | Plain JSON | Plain JSON | **Password-Encrypted `AES-256-GCM` Backups + SHA-256 Verified JSON** |
| **Chat Experience** | Basic | Replies & reactions | **Bubble Grouping, Swipe-to-Reply, Edit, Cloud Delete, Forward, Drafts, Pinned Banner, Global & In-Chat Search** |
| **Offline Resilience** | None | Drops on disconnect | **Durable Room Outbox + `WorkManager` Auto-Retry + Exponential-Backoff WebSocket Reconnect** |
| **Themes & BiDi** | Arabic RTL | 3 themes | **Light / Dark / AMOLED × 4 Accent Presets + Live Arabic RTL / English LTR Toggle** |

---

## ✨ What Works Today in `v5.0.0` (Verified on CI)

- **💬 Redesigned Native Messaging UI (`:core:ui`):** Branded `SirajSplashScreen`, grouped `SirajMessageBubble` with horizontal spring **Swipe-to-Reply**, delivery ticks, date dividers, sticky pinned banner, per-chat persistent drafts, message editing, local + cloud `DELETE`, message forwarding, and Vault-safe global & in-chat search.
- **☁️ Free Cloud Auth & Realtime Sync (No Phone Number):** Email registration + dual confirmation (numeric `OTP` or 1-tap email link) + **Email Password Recovery** (`POST /auth/v1/recover`) + `Supabase PostgreSQL` with strict `RLS` + auto-reconnecting `WebSocket` + `WorkManager` offline outbox worker.
- **🔐 Standards-Based Local Security:** Hardware-backed `Android Keystore AES-256-GCM` token storage, `PBKDF2WithHmacSHA256` (`120,000` iterations) Vault PINs with restart-proof lockout, OS-enforced `FLAG_SECURE`, and `AES-256-GCM` encrypted backups.
- **📡 Zero-Internet LAN Rooms:** Local TCP rooms with automatic `Android NsdManager` (`_siraj._tcp.`) discovery, `SIRAJ-XXXX` room codes, QR cards, and real `siraj://` deep-link handling.

> **⚠️ Engineering Honesty:** True audited E2EE (`X3DH / Double Ratchet`), media/voice attachments, Bluetooth/Wi-Fi Direct, WebRTC calling, and cloud groups are **not yet complete** and are transparently tracked in [FEATURE_STATUS.md](FEATURE_STATUS.md) and [ROADMAP.md](ROADMAP.md).

---

## 🧭 6-Module Architecture

```mermaid
flowchart TD
    APP[":app\nMainActivity (FLAG_SECURE + DeepLinks)\nSirajViewModel · Screens · WorkManager Outbox"]

    APP --> UI[":core:ui\nSirajTheme (3 Modes × 4 Accents)\nArabic RTL / English LTR · Design System"]
    APP --> DB[":core:database\nRoom SQLite (6 Tables + Outbox)\nJetpack DataStore · Auto v4 Migration"]
    APP --> SEC[":core:security\nAndroid Keystore AES-256-GCM\nPBKDF2 120k · Encrypted Backups"]
    APP --> COM[":core:common\nZXing QR Matrix · siraj:// Parser"]
    APP --> MOD[":core:model\nPure Kotlin Domain Models (KMP-Ready)"]
    APP --> CLOUD[("Supabase PostgreSQL + RLS\nAuth OTP/Link/Recover · Realtime WS")]
    APP --> LAN["LanRoomEngine\nTCP Sockets + Android NSD (_siraj._tcp.)"]

    UI --> MOD
    UI --> COM
    DB --> MOD
    DB --> SEC
    SEC --> MOD
    COM --> MOD
```

---

## ⚡ Build & Test From Source

```bash
git clone https://github.com/Moryjin/siraj.git
cd siraj

# Run unit tests across all modules
./gradlew :core:model:test :core:common:test :core:security:testDebugUnitTest :core:database:testDebugUnitTest :app:testDebugUnitTest

# Build R8-minified Release APK (~2.64 MB)
./gradlew :app:assembleRelease
```

---

## 📚 Engineering Documentation

- [PROJECT_AUDIT.md](PROJECT_AUDIT.md) — Full codebase audit & fixed defects
- [ARCHITECTURE.md](ARCHITECTURE.md) — 6-module Kotlin architecture & Room schema
- [ROADMAP.md](ROADMAP.md) — 16-milestone execution roadmap
- [FEATURE_STATUS.md](FEATURE_STATUS.md) — Honest feature matrix (`REAL` / `PARTIAL` / `NOT IMPLEMENTED`)
- [SECURITY_PLAN.md](SECURITY_PLAN.md) — Threat model, Keystore/PBKDF2/AES-GCM & E2EE gate
- [UI_DESIGN_GUIDE.md](UI_DESIGN_GUIDE.md) — *Lantern & Proof* design tokens & accessibility
- [supabase/migrations/0004_harden_rls_and_outbox_idempotency.sql](supabase/migrations/0004_harden_rls_and_outbox_idempotency.sql) — Hardened PostgreSQL RLS migrations
- [archive/expo-v3](https://github.com/Moryjin/siraj/tree/archive/expo-v3) — Preserved Expo/TypeScript `v3.1` archive

---

## ⚖️ License

Open-source Arabic project from Libya · Created by **Abdulazeem Alshriqi** · Licensed under [MIT](LICENSE).
