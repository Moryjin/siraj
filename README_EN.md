<div align="center">
  <img src="website/assets/icon.png" alt="Siraj Logo — Lantern & Proof" width="104" height="104" />

  <h1>Siraj Messenger v6.0 · سراج</h1>

  <p>
    <strong>Sovereign, Arabic-first (RTL + English LTR) native Android communication & social platform built with <code>Kotlin 2.1</code> & <code>Jetpack Compose Material 3</code> across 6 modular Gradle subprojects</strong>
  </p>

  <p>
    <a href="https://github.com/Moryjin/siraj/actions/workflows/ci.yml">
      <img src="https://github.com/Moryjin/siraj/actions/workflows/ci.yml/badge.svg" alt="Android Kotlin Multi-Module CI" />
    </a>
    <a href="https://github.com/Moryjin/siraj/releases/latest">
      <img src="https://img.shields.io/github/v/release/Moryjin/siraj?color=f59e0b&label=Release&style=flat" alt="Latest Release" />
    </a>
    <img src="https://img.shields.io/badge/Roadmap-16%2F16%20Milestones-10b981?style=flat" alt="16/16 Milestones" />
    <img src="https://img.shields.io/badge/Crypto-Tink%20X25519%20%2B%20AES--GCM-f59e0b?style=flat" alt="Tink E2EE" />
    <img src="https://img.shields.io/badge/Calls-WebRTC%20SDK-3b82f6?style=flat" alt="WebRTC" />
    <a href="LICENSE">
      <img src="https://img.shields.io/badge/License-MIT-0f766e?style=flat" alt="MIT License" />
    </a>
  </p>

  <p>
    <a href="https://github.com/Moryjin/siraj/releases/latest"><strong>⬇️ Download v6.0.0 (APK + Play AAB)</strong></a>
    &nbsp;·&nbsp;
    <a href="https://moryjin.github.io/siraj/"><strong>🌐 Live Website</strong></a>
    &nbsp;·&nbsp;
    <a href="README.md"><strong>🇱🇾 العربية</strong></a>
    &nbsp;·&nbsp;
    <a href="FEATURE_STATUS.md"><strong>📊 Honest Feature Status</strong></a>
    &nbsp;·&nbsp;
    <a href="docs/SELF_HOSTING_DEPLOYMENT.md"><strong>🐳 Self-Hosting Guide</strong></a>
  </p>

  <br />
  <img src="docs/images/siraj-v5-hero-banner.png" alt="Siraj v6.0 Hero Banner" width="100%" />
</div>

## What's Inside `Siraj v6.0.0` (All 16 Milestones Implemented)

- **6-Module Native Kotlin Architecture (`M1–M2`)**: `:core:model` (KMP-ready), `:core:common`, `:core:security`, `:core:database` (Room SQLite v3 with `Migration 1→2→3` + DataStore + `WorkManager` outbox), `:core:ui`, and `:app`.
- **Arabic-First Design System & Accessibility (`M3, M14`)**: 3 themes (Light / Dark / AMOLED) × 4 accent presets, live Arabic RTL / English LTR switch, bundled Arabic typography, TalkBack semantics, and responsive tablet layout (`760dp` cap).
- **Identity, Multi-Device Sessions & Real-Time Messaging (`M4–M5`)**: Email Auth (OTP + 1-tap link + password recovery), `user_devices` remote revocation, global sign-out, live `INSERT`/`UPDATE`/`DELETE` + typing indicators, swipe-to-reply, edits, deletes, forwarding, drafts, reactions, read receipts & Vault-safe global search.
- **Tink E2EE Protocol Layer & Local Hardening (`M6`)**: Google Tink `1.15.0` audited primitives (`X25519` ECDH + `Ed25519` signed prekeys + `HKDF-SHA256` chain ratchet + `AES-256-GCM` AEAD with strict conversation AAD binding), `ReplayWindowTracker`, symmetric 60-digit Safety Numbers + QR sheet, `AndroidKeystoreVault`, `PBKDF2 120k` Vault PIN, `FLAG_SECURE`, and password-encrypted `AES-256-GCM` backups.
- **Media, Voice Notes & Files (`M7`)**: Image downsampling (`1280px` JPEG), real `MediaRecorder`/`MediaPlayer` M4A voice notes with live waveform, file attachments via `FileProvider`, `60 MB` LRU cache, Supabase Storage signed uploads (`0007`), and full-screen image viewer.
- **Encrypted Offline Networking (`M8`)**: `AES-256-GCM AEAD` encrypted Wi-Fi LAN TCP rooms + `NsdManager`, real `Bluetooth Classic RFCOMM` encrypted transport with Android 12+ runtime permissions, and `OfflineStoreForwardQueue`.
- **Groups RBAC & Independent Social Layer (`M9–M10`)**: Private/public groups with `OWNER`/`ADMIN`/`MODERATOR`/`MEMBER` roles, `siraj://group/{code}` QR invites, pinned announcements, cloud+local social feed, comments, 24h stories, follows & audience privacy (`0008`).
- **WebRTC Calling & Isolated AI Assistant (`M11, M13`)**: `stream-webrtc-android` SDK + Supabase Realtime SDP/ICE signaling + `AudioManager` controls + configurable STUN/TURN + call logs (`0009`), plus a strictly opt-in, isolated AI Assistant supporting BYOK OpenAI-compatible, Gemini & local Ollama with Keystore-encrypted API keys excluded from backups.
- **Self-Hosting & CI/CD (`M12, M15–M16`)**: `deploy/docker-compose.yml` (PostgreSQL 15 + PostgREST + GoTrue + Coturn TURN), `scripts/apply_migrations.sh`, full multi-module unit tests, and automated Release APK + Google Play AAB + R8 mapping CI.

> **Honest Engineering Boundaries:** See [FEATURE_STATUS.md](FEATURE_STATUS.md) — independent external cryptographic audit (for `M6`) and physical two-device field validation (for `M8` Bluetooth RFCOMM & `M11` WebRTC NAT/TURN) are explicitly noted as post-build verification gates.

## Build & Test

```bash
./gradlew :core:model:test :core:common:test :core:security:testDebugUnitTest :core:database:testDebugUnitTest :app:testDebugUnitTest
./gradlew :app:assembleRelease :app:bundleRelease
```
