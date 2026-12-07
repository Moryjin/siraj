<div align="center">
  <img src="website/assets/icon.png" alt="Siraj Logo — Lantern & Proof" width="104" height="104" />

  <h1>Siraj Messenger v6.1.0 · سراج</h1>

  <p>
    <strong>Arabic-first (RTL + English LTR) native Android messaging &amp; social app built with <code>Kotlin 2.1.20</code> &amp; <code>Jetpack Compose Material 3</code> across 6 modular Gradle subprojects</strong>
  </p>

  <p>
    <a href="https://github.com/Moryjin/siraj/actions/workflows/ci.yml">
      <img src="https://github.com/Moryjin/siraj/actions/workflows/ci.yml/badge.svg" alt="Android Kotlin Multi-Module CI" />
    </a>
    <a href="https://github.com/Moryjin/siraj/releases/latest">
      <img src="https://img.shields.io/github/v/release/Moryjin/siraj?color=f59e0b&label=Release&style=flat" alt="Latest Release" />
    </a>
    <img src="https://img.shields.io/badge/Version-v6.1.0-f59e0b?style=flat" alt="Version v6.1.0" />
    <img src="https://img.shields.io/badge/Crypto-Tink%20Primitives%20(In%20Hardening)-d97706?style=flat" alt="Tink Primitives In Hardening" />
    <img src="https://img.shields.io/badge/Calls-WebRTC%20Audio%20(Beta)-3b82f6?style=flat" alt="WebRTC Audio Beta" />
    <a href="LICENSE">
      <img src="https://img.shields.io/badge/License-MIT-0f766e?style=flat" alt="MIT License" />
    </a>
  </p>

  <p>
    <a href="https://github.com/Moryjin/siraj/releases/latest"><strong>⬇️ Releases (v6.1.0 APK + AAB)</strong></a>
    &nbsp;·&nbsp;
    <a href="https://moryjin.github.io/siraj/"><strong>🌐 Static Showcase Website</strong></a>
    &nbsp;·&nbsp;
    <a href="README.md"><strong>العربية</strong></a>
    &nbsp;·&nbsp;
    <a href="FEATURE_STATUS.md"><strong>📊 Feature Status</strong></a>
    &nbsp;·&nbsp;
    <a href="docs/SELF_HOSTING_DEPLOYMENT.md"><strong>🐳 Self-Hosting Notes</strong></a>
  </p>

  <br />
  <img src="docs/images/siraj-v5-hero-banner.png" alt="Siraj v6.1.0 Hero Banner" width="100%" />
</div>

## Security & Scope Transparency (`v6.1.0` — Under Hardening)

This project does **not** claim certified end-to-end encryption or production readiness until the following code-verified limitations are resolved:

- **1:1 Message Encryption (`SirajE2eeProtocol`)**: Built on `Google Tink 1.15.0` primitives (`X25519`, `Ed25519`, `HKDF-SHA256`, `AES-256-GCM`) for 1:1 messages when a peer bundle is available, **but currently** silently falls back to plaintext on bundle fetch failure, sends edited messages (`editMessage`) in plaintext, lacks a `Double Ratchet` / full forward secrecy, and keeps `ReplayWindowTracker` in memory only. Local `Room` SQLite is unencrypted (`SQLCipher` is not integrated).
- **Groups, Media, Stories & Posts**: Not end-to-end encrypted (`TLS` transport only). Attachment bytes in `siraj-media` are currently uploaded unencrypted; additive migration [`0011_security_rls_hardening.sql`](supabase/migrations/0011_security_rls_hardening.sql) (with rollback script and [`docs/RLS_TEST_MATRIX_0011.md`](docs/RLS_TEST_MATRIX_0011.md)) has been authored to restrict Storage and database RLS policies prior to client-side media encryption.
- **Calls (`WebRTC`)**: Audio-only via `stream-webrtc-android` (`PeerConnectionFactory`, `SDP/ICE` over Supabase Realtime Broadcast). **No `VideoTrack` is implemented yet**, no default `TURN` server, no background/killed-app ringing (`Foreground Service` / `Telecom` / Push), no `ICE restart`/`glare` handling, and signaling DTLS fingerprints are not yet signed.
- **Self-Hosting (`deploy/docker-compose.yml`)**: Starter stack (`PostgreSQL 15`, `GoTrue`, `PostgREST`, `Coturn`) — **not sufficient on its own** to run all app features because `supabase/realtime`, `supabase/storage-api`, and a unified API gateway (`Kong`/`Nginx`) are not included yet. `scripts/apply_migrations.sh` applies strictly numbered `[0-9][0-9][0-9][0-9]_*.sql` migrations idempotently with `DRY_RUN=1` support.
- **Isolated AI Assistant (`SirajAiEngine`)**: Disabled by default (`enabled = false`), isolated from chats and Vault, sending only explicitly typed prompts (Gemini API key is currently passed in query string; planned to move to HTTP header).
- **Privacy & F-Droid Alignment**: Zero ad SDKs, zero analytics/crash trackers, and zero `Google Play Services` / `Firebase` dependencies in `gradle/libs.versions.toml`.

## Build & Test (`JDK 17` + `Android SDK 35`)

```bash
./gradlew :core:model:test :core:common:test :core:security:testDebugUnitTest :core:database:testDebugUnitTest :app:testDebugUnitTest
./gradlew :app:assembleRelease :app:bundleRelease
```

## License

Released under the [MIT License](LICENSE). Legacy Expo v3 codebase is archived on [`archive/expo-v3`](https://github.com/Moryjin/siraj/tree/archive/expo-v3).
