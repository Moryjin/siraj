# Siraj — Target Modular Architecture (`ARCHITECTURE.md`)

> **Architecture Version:** `v5.0-foundation` (Multi-Module Native Kotlin Android)
> **Primary Stack:** Kotlin 2.1 · Android SDK 35 (`minSdk 24`) · Jetpack Compose Material 3 · Coroutines & Flow · Room SQLite · Jetpack DataStore · OkHttp/Ktor · WorkManager · Hilt (planned in Milestone 4) · JUnit / Compose Test

---

## 1. Architectural Principles

1. **Strict Separation of Concerns:** UI screens render immutable `UiState` snapshots and emit intents; they never touch raw HTTP sockets, SQLite cursors, or cryptographic primitives directly.
2. **Offline-First Single Source of Truth:** Room SQLite (`core:database`) is the authoritative local store for conversations, messages, outbox items, contacts, and social posts. Network & LAN transports synchronize into Room; UI observes Room via `Flow`.
3. **Transport-Agnostic Messaging Core:** Cloud (`Supabase`), LAN (`TCP + NSD`), and future `Bluetooth Classic / BLE / Wi-Fi Direct` engines implement a shared `SirajTransport` contract so delivery queues, deduplication, and retries work identically across transports.
4. **Hardware-Backed Security by Default:** Secrets and session keys never touch plaintext `SharedPreferences`. Sensitive state uses Android Keystore-backed AES-256-GCM encryption (`core:security`) and PBKDF2-HMAC-SHA256 key derivation.
5. **Pragmatic Modularity (Zero Over-Engineering):** Modules are introduced incrementally as features mature so Gradle builds stay fast (<3 min on CI) and every module has clear ownership and unit tests.

---

## 2. Module Dependency Graph

```mermaid
flowchart TD
    APP[":app\nApplication, NavHost, MainActivity, DI Wiring"]

    APP --> UI[":core:ui\nDesign System Tokens, Themes, RTL/LTR, Reusable Components"]
    APP --> DB[":core:database\nRoom Entities, DAOs, Migrations, DataStore Prefs"]
    APP --> NET[":core:network\nCloud Client, Realtime WS, Offline Sync Contracts"]
    APP --> SEC[":core:security\nPBKDF2 PIN KDF, AES-256-GCM Crypto, Persistent Lockout, Encrypted Backup"]
    APP --> MOD[":core:model\nPure Kotlin Domain Models & Validators (KMP-ready)"]
    APP --> COM[":core:common\nResult Types, Dispatchers, Time/Formatters, Deep-Link Parser"]

    UI --> MOD
    DB --> MOD
    DB --> SEC
    NET --> MOD
    NET --> COM
    SEC --> MOD
    COM --> MOD
```

### Planned Feature Module Expansion (Milestones 3–13)

As Milestones 3–13 are built out, screens and domain use cases extract cleanly out of `:app` into dedicated feature modules:
- `:feature:auth` (Onboarding, Email OTP/Link, Recovery, Session/Device Management)
- `:feature:chat` (Conversation List, Private Chat, Replies/Edits/Reactions/Search, Offline Outbox)
- `:feature:offline` (Transport abstraction: LAN TCP+NSD, Bluetooth Classic, BLE Discovery, Wi-Fi Direct)
- `:feature:groups` (Group creation, Admin/Moderator RBAC, Invite links, Pinned announcements)
- `:feature:media` (Image/Video/Audio/Voice/Document pipeline, Chunked upload/download, Compression, Caching)
- `:feature:social` (Independent Social Feed, Posts, Comments, Stories, Moderation)
- `:feature:calls` (WebRTC 1:1 Audio/Video, CallKit/ConnectionService, STUN/TURN)
- `:feature:ai` (Opt-in BYOK / Self-Hosted AI Provider Abstraction — strictly isolated from private chats)
- `:feature:settings` (Profile, Themes, Accent Colors, Privacy, Security, Encrypted Backup/Restore)

---

## 3. Data Flow & Synchronization Architecture

### 3.1 Local Persistence (`:core:database`)
- **Room Database (`SirajDatabase`):**
  - `conversations` (`ConversationEntity`): `id`, `kind`, `title`, `handle`, `avatarColorHex`, `verified`, `muted`, `hidden`, `disappearingSeconds`, `isCloud`, `unreadCount`, `lastMessagePreview`, `updatedAtMs`, `draftText`.
  - `messages` (`MessageEntity`): `id`, `clientMsgId` (idempotency key), `conversationId`, `senderId`, `fromMe`, `body`, `deliveryStatus` (`PENDING`, `SENT`, `DELIVERED`, `READ`, `FAILED`), `replyToId`, `replyToText`, `replyToFromMe`, `reactionsJson`, `saved`, `pinned`, `editedAtMs`, `deletedForEveryone`, `expiresAtMs`, `createdAtMs`.
  - `outbox_queue` (`OutboxMessageEntity`): durable retry queue for messages composed while offline, drained automatically by `WorkManager` / connectivity restoration with exponential backoff and server-side deduplication via `clientMsgId`.
  - `safety_entries` (`BlockedHandleEntity`, `SafetyReportEntity`).
  - `community_posts` (`CommunityPostEntity`).
- **Jetpack DataStore (`SirajPreferencesStore`):**
  - Typed `Preferences DataStore` for theme mode (`LIGHT`/`DARK`/`AMOLED`), accent preset, language/RTL preference, screenshot blocking (`FLAG_SECURE`), read receipts, notification toggles, persistent vault lockout timestamps, and profile metadata.
- **Legacy State Migration:** Automatic one-time non-destructive migration imports any existing `siraj_state_v4.json` into Room + DataStore on first launch so existing `v4.0.x` users lose zero data.

### 3.2 Security Layer (`:core:security`)
- **PIN KDF (`SirajVaultKdf`):** Upgrades from 1-round SHA-256 to `PBKDF2WithHmacSHA256` (`120,000` iterations, 16-byte random salt, 32-byte derived key, constant-time verification), while preserving seamless backwards verification + transparent upgrade of legacy `v4$` hashes.
- **Authenticated Encryption (`SirajAesGcmCrypto`):** Standard JCA `AES/GCM/NoPadding` (256-bit key, 96-bit random IV, 128-bit auth tag) with optional password-based key derivation (`PBKDF2WithHmacSHA256`) for encrypted local backups (`siraj-encrypted-backup-v5`) and Android Keystore master key wrapping for local tokens/secrets.
- **Persistent Vault Lockout:** Failed attempt count and `lockedUntilMs` persist to DataStore so force-stopping the app never bypasses brute-force protection.

### 3.3 Transport Layer (`:core:network` & `:feature:offline`)
- **Cloud Transport:** Supabase Auth + Postgrest RPC + Realtime WebSocket with automatic token refresh, exponential backoff reconnect, and `INSERT`/`UPDATE`/`DELETE` event handling.
- **Local Transport Interface:** Common `LocalTransport` interface (`discoverPeers()`, `startSession()`, `sendFrame()`, `incomingFrames: Flow<TransportFrame>`) decoupling the chat engine from TCP/NSD, Bluetooth Classic, BLE, and Wi-Fi Direct.

---

## 4. Build, CI & Verification Strategy

- **Single Gradle Root** with Version Catalog (`gradle/libs.versions.toml`) + KSP (for Room code generation) — keeping builds fast and reproducible on JDK 17.
- **Automated CI (`.github/workflows/ci.yml`):** Runs unit tests across ALL modules (`./gradlew testDebugUnitTest`) and builds the R8-minified Release APK (`./gradlew assembleRelease`) on every PR and `main` push.
- **Honest Verification Boundary:** Compilation and unit tests validate logic and contracts; multi-device E2EE, Bluetooth/Wi-Fi Direct, and WebRTC calls require explicit physical-device integration evidence before being marked `COMPLETE` in `FEATURE_STATUS.md`.
