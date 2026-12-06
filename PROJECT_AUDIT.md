# Siraj — Complete Repository & Technical Audit (`PROJECT_AUDIT.md`)

> **Audit Baseline:** Commit `5f0df1f` (`v4.0.1`, branch `main`) + archived TypeScript/Expo branch `origin/archive/expo-v3`
> **Audit Date:** 2026-12-06
> **Methodology:** Full static source inspection of every Kotlin file, Gradle build script, Android manifest, SQL migration, GitHub Actions workflow, and archived Expo/RN codebase.

---

## 1. Executive Summary

Siraj has already completed an initial single-module migration from Expo/React Native (`origin/archive/expo-v3`, `63.56 MB` APK) to native Android Kotlin + Jetpack Compose (`main`, `v4.0.1`, `2.31 MB` R8-minified APK, 17 Kotlin source files, ~5,800 LOC).

While `v4.0.1` compiles, passes basic JUnit tests, and ships working cloud signup/login + live Supabase messaging + Wi-Fi LAN TCP rooms, **it is NOT yet a production-grade modular platform**. This audit documents every working feature, every hidden bug/gap discovered in source code, and the exact technical debt that Milestones 2–16 must systematically resolve.

---

## 2. Complete Source Inventory (`main` @ `5f0df1f`)

| File | LOC | Responsibility | Audit Verdict |
| :--- | ---: | :--- | :--- |
| `app/src/main/AndroidManifest.xml` | 35 | Permissions, `siraj://` deep-link intent filter, `allowBackup=false` | **GAP:** Declares `siraj://` intent filter, but `MainActivity` never consumes `intent?.data`. |
| `MainActivity.kt` | 245 | Single-activity Compose `NavHost`, edge-to-edge theming | **GAP:** Hardcodes `isRtl = true`, never wires `FLAG_SECURE`, never handles deep-link intents, no real splash screen. |
| `SirajViewModel.kt` | 600 | Monolithic state holder owning storage, cloud, LAN, chats, posts, vault, backup | **DEBT:** God-object (`AndroidViewModel`); mixes UI state, persistence, networking, and domain logic without DI or repositories. |
| `data/model/SirajModels.kt` | 127 | `@Serializable` models (`SirajState`, `ChatThread`, `ChatMessage`, `UserProfile`, `CommunityPost`, etc.) | **PARTIAL:** Clean Kotlin models, but lacks message delivery status (`PENDING`/`SENT`/`DELIVERED`/`READ`), media attachments, edit/delete tombstones, device sessions, and group roles. |
| `data/local/SirajStorage.kt` | 108 | Saves entire `SirajState` to `siraj_state_v4.json`; tokens & PIN hash in `SharedPreferences` | **CRITICAL DEBT:** O(N) full-file JSON rewrite on every message; tokens stored in unencrypted `SharedPreferences` (not Keystore/Encrypted DataStore); no Room SQLite database. |
| `data/local/VaultSecurity.kt` | 81 | Salted single-round `SHA-256` PIN hashing + in-memory `VaultPinLockout` | **SECURITY GAP:** Single-round SHA-256 is too fast against offline brute force (needs PBKDF2-HMAC-SHA256 ≥120k iterations); `VaultPinLockout` is in-memory only and resets on app restart. |
| `data/local/LocalBackupEngine.kt` | 87 | Plaintext JSON export/import with 64-bit custom FNV-style checksum | **SECURITY GAP:** Backups are unencrypted plaintext JSON; custom non-cryptographic checksum instead of AES-256-GCM authenticated encryption + SHA-256 integrity. |
| `data/cloud/SirajCloudClient.kt` | 598 | OkHttp REST + Supabase Auth (Email OTP/Link) + Postgrest RPC + Phoenix WebSocket | **PARTIAL:** Working signup/login/OTP/link, profile upsert, DM start, message send/fetch, and `INSERT` WebSocket. **GAPS:** No WS auto-reconnect/backoff, no offline outbox queue, ignores `UPDATE`/`DELETE` events, drops `reply_to_id`/`media_url`/`expires_at` on parse. |
| `data/lan/LanRoomEngine.kt` | 465 | TCP `ServerSocket`/`Socket` LAN chat + Android `NsdManager` (`_siraj._tcp.`) | **PARTIAL:** Real TCP room + NSD discovery + room code auth (`SIRAJ-XXXX`). **GAPS:** Plaintext TCP frames (no TLS/AEAD encryption), no `LocalTransport` interface, no Bluetooth Classic/BLE/Wi-Fi Direct, no store-and-forward queue. |
| `data/qr/QrCodeUtils.kt` | 87 | ZXing Core QR matrix generator + `siraj://add/...` & `siraj://lan?...` parser | **SOLID:** Clean pure logic; needs camera QR scanner UI (CameraX + ML Kit/ZXing) to complement manual paste. |
| `ui/theme/SirajTheme.kt` | 227 | Light/Dark/AMOLED palettes + 6 bundled Arabic TTF fonts | **PARTIAL:** Clean base palette, but missing centralized spacing/elevation/motion/radius tokens, custom accent picker, dynamic color option, and semantic accessibility helpers. |
| `ui/components/SirajComponents.kt` | 447 | Top bar, icon tile, emblem, avatar, chip, empty card, QR share card, floating bottom bar | **PARTIAL:** Reusable starter set, but missing unified buttons, text inputs, dialogs, bottom sheets, skeleton loaders, error banners, and chat composer components. |
| `ui/screens/*.kt` (5 files) | 3,409 | 12 Compose screens bundled into 5 large multi-screen files | **DEBT:** Large multi-screen files (up to 946 LOC) with direct `SirajViewModel` coupling; missing dedicated screens for Splash, Recovery, Group Management, Media Viewer, Calls, AI Assistant, Device Management, Search. |
| `app/src/test/kotlin/SirajCoreUnitTest.kt` | 113 | 5 JUnit unit tests covering starter state, PIN hash/lockout, backup, QR, handle validation | **GAP:** Minimal coverage; zero database tests, zero repository/sync tests, zero Compose UI tests, zero encryption tests. |
| `supabase/migrations/*.sql` (3 files) | 448 | PostgreSQL schema (`profiles`, `conversations`, `conversation_members`, `messages`, `message_reactions`, `user_blocks`, `content_reports`) + strict RLS + RPCs | **SOLID BASE:** Properly revokes `PUBLIC`/`anon` on `SECURITY DEFINER` RPCs; needs migrations for E2EE identity/prekey bundles, devices, message edits/tombstones, groups, social posts, and media storage policies. |
| `origin/archive/expo-v3` | Archived | Full legacy Expo/RN + `siraj-core` + `Express/tRPC` codebase | **PRESERVED:** Safely archived on dedicated Git branch `archive/expo-v3`. |

---

## 3. Critical Defects & Disconnected Claims Found in Audit

1. **`FLAG_SECURE` Not Enforced:** UI/README referenced screenshot blocking, but `MainActivity.kt` never sets `WindowManager.LayoutParams.FLAG_SECURE`. Must be wired to a real persisted privacy preference.
2. **Deep Links (`siraj://`) Unhandled:** `AndroidManifest.xml` registers `<data android:scheme="siraj" />`, yet `MainActivity` never parses `intent?.data` or routes invites to `AddFriend` / `LanRoom`.
3. **Unencrypted Local Tokens & Monolithic JSON State:** Auth JWTs (`access_token`, `refresh_token`) sit in plain `SharedPreferences`, and chat history rewrites a full JSON file on every single message send.
4. **In-Memory Vault Lockout + Fast SHA-256 PIN Hash:** Force-closing the app clears failed PIN attempts; single-round SHA-256 offers negligible offline resistance.
5. **Plaintext Local Backups & Plaintext LAN TCP:** Neither local backups nor LAN TCP packets currently apply authenticated encryption (`AES-256-GCM`).
6. **Local-Only Community Feed:** `CommunityScreen` posts currently live only in local device state (`SirajState.posts`), not synchronized with PostgreSQL.
7. **Zero Offline Outbox / Retry Queue:** If a cloud message fails due to brief network loss, it is not queued in SQLite/WorkManager for automatic retry and deduplication.
8. **100-Message History Cutoff Bug (`SirajCloudClient.kt:428`):** `fetchMessages` queries `order=created_at.asc&limit=100`, cutting off the newest messages once a conversation exceeds 100 messages. Must query `order=created_at.desc&limit=100` and reverse chronologically.
9. **Duplicate Message / `LazyColumn` Key Crash Race (`SirajViewModel.kt`):** If Realtime WebSocket delivers an inserted message before `sendMessage()` completes, replacing `localId` with `remoteMsg.id` produces duplicate IDs and crashes Compose `LazyColumn(key = { it.id })`.
10. **Token Leakage Across Endpoint Switches (`SirajViewModel.kt`):** `saveCustomSupabase` / `resetSupabaseToDefault` did not call `clearCloudSession()`, risking forwarding Server A's Bearer JWT to Server B.
11. **RLS Policy Gaps (`0001_siraj_realtime.sql`):** `reactions_manage_own` lacks an `is_conversation_member` check on write, and `messages_insert_member_as_self` does not reject messages between mutually blocked users (`user_blocks`).
12. **LAN QR Port Mismatch (`LanRoomScreen.kt:462`):** QR invite generation passed constant `SIRAJ_LAN_PORT` instead of the active bound `room.port`.
13. **Unserialized JSON File Write Race (`SirajStorage.kt`):** Concurrent calls to `saveState` race on the same `siraj_state_v4.json.tmp` file without a `Mutex` or transactional SQLite engine.

---

## 4. Functionality That Must Be Preserved During Rebuild

- Native Arabic-first RTL experience with bundled `Readex Pro` and `IBM Plex Sans Arabic` fonts (`Light`, `Dark`, `AMOLED`).
- Zero fake/demo conversations or mock contacts on clean install.
- Live Supabase Cloud integration (`ujrstuexttuanfrjhrkw.supabase.co`, dual Email OTP + 1-Tap Link confirmation, `@siraj_id` handle lookup, real-time inbox).
- Working Wi-Fi LAN TCP rooms with automatic Android `NsdManager` (`_siraj._tcp.`) discovery and `SIRAJ-XXXX` room codes.
- Self-Notes (`ملاحظاتي الخاصة`), QR invite generation (`siraj://add/...`, `siraj://lan?...`), Vault hiding/PIN, safety blocking/reporting, and SAF backup/restore.
- Fast, reproducible GitHub Actions CI (`testDebugUnitTest` + `assembleRelease`) and installable Android APK.
