# Siraj — Honest Feature Implementation Status (`FEATURE_STATUS.md`)

> **Last Verified Against:** Milestones 7–8 (`v5.3.0-m7-m8`, branch `feat/m7-m8-media-offline`) — updated at completion of every milestone.
> **Legend:**
> - `✅ REAL` — Implemented with real backend/OS functionality and verified by build/tests.
> - `🟡 PARTIAL` — Working core exists, but missing production hardening or secondary capabilities noted explicitly.
> - `🔴 NOT IMPLEMENTED` — Not built yet; explicitly scheduled in `ROADMAP.md`.

---

| Domain | Feature | Status | Current Reality & Remaining Gaps | Target Milestone |
| :--- | :--- | :--- | :--- | :---: |
| **Platform** | Multi-Module Kotlin + Jetpack Compose M3 Android App | ✅ REAL | 6 Gradle modules (`:core:model`, `:core:common`, `:core:security`, `:core:database`, `:core:ui`, `:app`), Kotlin `2.1.20`, KSP `2.1.20-2.0.1`, Compose BOM `2025.04.01`, R8 Release APK. | M2 ✅ |
| **Platform** | Legacy TypeScript/Expo Preservation | ✅ REAL | Preserved untouched on Git branch `origin/archive/expo-v3`. | M1 ✅ |
| **Storage** | Local Relational Database (Room SQLite + Outbox + DataStore) | ✅ REAL | `SirajDatabase` (6 Room tables with FK cascade & indexes + durable `outbox_queue`) + Jetpack DataStore + seamless one-time migration from `siraj_state_v4.json`. | M2 ✅ |
| **Storage** | Android Keystore Encrypted Token Storage | ✅ REAL | `AndroidKeystoreVault` AES-256-GCM wraps cloud JWT access & refresh tokens + auto-upgrades legacy plaintext tokens. | M2 ✅ |
| **UI / UX** | Arabic-First RTL + English LTR + Light / Dark / AMOLED + 4 Accents | ✅ REAL | Native `LayoutDirection.Rtl` / `Ltr` + `LocalSirajStrings` (Arabic & English UI copy), 6 bundled Arabic fonts, 3 themes + 4 custom accent presets (`AMBER`, `EMERALD`, `COBALT`, `ROSE`). | M3 ✅ |
| **UI / UX** | Centralized `:core:ui` Design System + Redesigned Chat/Home/Search/Splash | ✅ REAL | `SirajSplashScreen`, `SirajMessageBubble` (grouping + swipe-to-reply + delivery ticks + reactions), `SirajChatComposer` (reply/edit/draft), `SirajPinnedBanner`, `SirajDateDivider`, `GlobalSearchScreen`, in-chat search. *(Multi-device screenshot QA & secondary screens for Calls/Groups/Media/AI remain for M7–M15.)* | M3 ✅ |
| **UI / UX** | Deep Links (`siraj://add/...`, `siraj://lan?...`) | ✅ REAL | Wired live in `MainActivity.onCreate` & `onNewIntent` via `QrCodeUtils.parseInvite`. | M2 ✅ |
| **Auth** | Email Registration + Dual Confirmation (OTP + 1-Tap Link) + Password Recovery | ✅ REAL | Live on Supabase Auth (`email=true`, `autoconfirm=false`) with `@siraj_id` handle provisioning, synchronized token refresh, and email password recovery (`POST /auth/v1/recover`). | M4 ✅ |
| **Auth** | Multi-Device Sessions, Global Sign-Out & Self-Service Account Data Deletion | ✅ REAL | `user_devices` migration `0005` + live device list/revoke UI in `DataBackupScreen`, `POST /auth/v1/logout?scope=global`, and `delete_my_account_data` purge. *(Apply `0004` + `0005` SQL in Supabase Dashboard to enable server-side RPCs.)* | M4 ✅ |
| **Messaging** | 1:1 Cloud Realtime Messaging (`Supabase PostgreSQL + RLS`) | ✅ REAL | Live `INSERT`/`UPDATE`/`DELETE` + live `typing` broadcast indicators + exponential-backoff WebSocket reconnect + durable Room `outbox_queue` + `WorkManager` background drain (`SirajOutboxWorker`). | M5 ✅ |
| **Messaging** | Replies, Edits, Delete, Forward, Drafts, Reactions, Read Receipts, Blocks/Reports, Search | ✅ REAL | Swipe-to-reply, cloud+local edit (`PATCH`), cloud+local delete (`DELETE`), cloud+local reactions, cloud read receipts (`mark_conversation_read`), cloud blocks/reports, forwarding, persistent drafts, sticky pinned banner, global + in-chat search. | M5 ✅ |
| **Security** | Vault PIN (PBKDF2 120k) + Persistent Lockout + `FLAG_SECURE` | ✅ REAL | `PBKDF2WithHmacSHA256` (120,000 iterations) with legacy `v4$` upgrade, persistent lockout snapshot across restarts, and real OS `WindowManager.LayoutParams.FLAG_SECURE`. | M2 ✅ |
| **Security** | Encrypted Local Backups (`AES-256-GCM`) | ✅ REAL | Password-encrypted `AES/GCM/NoPadding` + `PBKDF2WithHmacSHA256` (120k) backup export & restore + SHA-256 verified plaintext compatibility. | M2 ✅ |
| **Security** | End-to-End Encryption Protocol Layer (`X25519` + `Ed25519` + `HKDF-SHA256` + `AES-256-GCM`) & Safety Numbers | 🟡 PARTIAL (NEEDS EXTERNAL AUDIT) | Implemented on Google Tink `1.15.0` audited primitives (`SirajE2eeProtocol`, `SirajSafetyNumber` 60-digit + QR, `ReplayWindowTracker`, Keystore-encrypted private identity, `0006_e2ee_key_bundles.sql`, negative security unit tests). **Pending independent third-party cryptographic audit & applying migration `0006` in Supabase Dashboard before certified E2EE claim.** | M6 ✅ |
| **Media** | Image, Voice Note (`MediaRecorder`/`MediaPlayer`) & File Sharing + Full-Screen Viewer | ✅ REAL | Real Android `BitmapFactory` JPEG compression, `M4A/AAC` voice recorder + live waveform player, `60 MB` LRU disk cache, `FileProvider`, `Room Migration(1, 2)`, `SirajMediaWireCodec` (E2EE-compatible), Supabase Storage upload (`0007_storage_media_policies.sql`) & `FullScreenImageViewerDialog`. *(Apply `0007` SQL in Supabase Dashboard for cloud storage bucket.)* | M7 ✅ |
| **Offline** | Encrypted Wi-Fi LAN Rooms (`AES-256-GCM AEAD` + `NsdManager`) & Store-and-Forward | ✅ REAL | Every LAN frame authenticated & encrypted via `SirajLanAead` (`HKDF-SHA256` + `AES-256-GCM`), automatic NSD discovery, QR invite & `OfflineStoreForwardQueue`. | M8 ✅ |
| **Offline** | Bluetooth Classic RFCOMM Direct Transport (`AEAD`) | 🟡 PARTIAL (NEEDS 2 PHYSICAL DEVICES) | Implemented real Android `BluetoothRoomEngine` (`RFCOMM` sockets + `AES-256-GCM AEAD` + Android 12+ runtime permissions + bonded peer list + Store-and-Forward). **Requires physical two-phone Bluetooth pairing validation.** | M8 ✅ |
| **Groups** | Private/Public Groups, Roles & Permissions | 🔴 NOT IMPLEMENTED | SQL schema has `conversations.kind='group'`, but group creation/RBAC/UI scheduled in M9. | M9 |
| **Social** | Cloud Social Feed, Comments, Stories & Moderation | 🟡 PARTIAL | Local-only community composer exists; cloud feed/follows/stories scheduled in M10. | M10 |
| **Calls** | Real Audio & Video Calling (WebRTC) | 🔴 NOT IMPLEMENTED | Scheduled in M11 (WebRTC + signaling + STUN/TURN). | M11 |
| **AI** | Opt-In Isolated AI Assistant (BYOK / Self-Hosted) | 🔴 NOT IMPLEMENTED | Scheduled in M13. | M13 |
| **QA** | Unit, Room, Sync, UI & Multi-Device Tests | 🟡 PARTIAL | Expanding JUnit suite across all `:core:*` modules in M2; Compose UI & physical device matrix in M14–M15. | M2, M15 |
