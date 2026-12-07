<div align="center">
  <img src="website/assets/icon.png" alt="Siraj App Icon" width="112" height="112" />

  <h1>Siraj Messenger · سراج</h1>

  <p>
    <strong>Arabic-first (RTL + English LTR) native Android messenger built with <code>Kotlin 2.1.20</code> &amp; <code>Jetpack Compose Material 3</code></strong><br />
    Fluid RTL-aware navigation motion · Consumer-clean UI · Hardened <code>Google Tink</code> encryption (<code>OPK</code> deletion, fail-closed send/edit, <code>SirajMediaCipher</code>) · Offline Wi-Fi &amp; Bluetooth rooms · Signed voice calls · Optional isolated AI assistant
  </p>

  <p>
    <a href="https://github.com/Moryjin/siraj/releases/latest">
      <img src="https://img.shields.io/badge/Download_APK-v7.0.0-D97706?style=for-the-badge&logo=android&logoColor=white" alt="Download APK v7.0.0" />
    </a>
    <a href="https://moryjin.github.io/siraj/">
      <img src="https://img.shields.io/badge/Website-Live_Showcase-0B1021?style=for-the-badge&logo=githubpages&logoColor=F59E0B" alt="Live Showcase" />
    </a>
    <a href="https://github.com/Moryjin/siraj/actions/workflows/ci.yml">
      <img src="https://img.shields.io/github/actions/workflow/status/Moryjin/siraj/ci.yml?branch=main&style=for-the-badge&label=Kotlin%20CI&color=10B981" alt="Android Kotlin CI" />
    </a>
    <img src="https://img.shields.io/badge/Kotlin-2.1.20-7F52FF?style=for-the-badge&logo=kotlin&logoColor=white" alt="Kotlin 2.1.20" />
    <a href="LICENSE">
      <img src="https://img.shields.io/badge/License-MIT-0F766E?style=for-the-badge" alt="MIT License" />
    </a>
  </p>

  <p>
    <a href="https://github.com/Moryjin/siraj/releases/latest"><strong>Releases (v7.0.0 APK + AAB)</strong></a>
    &nbsp;·&nbsp;
    <a href="https://moryjin.github.io/siraj/"><strong>Showcase Website</strong></a>
    &nbsp;·&nbsp;
    <a href="README.md"><strong>العربية</strong></a>
    &nbsp;·&nbsp;
    <a href="SECURITY_PLAN.md"><strong>Security Plan</strong></a>
    &nbsp;·&nbsp;
    <a href="docs/SELF_HOSTING_DEPLOYMENT.md"><strong>Self-Hosting</strong></a>
  </p>

  <br />
  <img src="docs/images/siraj-v5-hero-banner.png" alt="Siraj v7.0.0 Hero Banner" width="100%" />
</div>

---

## What's New in `Siraj v7.0.0`

- **60fps Shimmering Particle Spoiler Messages (`||spoiler||`)**: Tap-to-reveal animated particle veil inside chat bubbles + one-tap `||` Spoiler chip in the composer strip.
- **Smart Chat Folders Strip**: Scrollable folder pills (`All`, `Unread`, `Groups`, `Muted`) with live unread/group counters alongside instant `Saved Messages` access.
- **Haptic Swipe-to-Reply**: Tactile threshold detent tick on RTL-aware message swipe gestures.
- **Magnetically-Snapping Draggable Call PiP + Breathing Voice Halo**: Drag self-view video freely; releases spring-snap cleanly to the nearest safe screen corner, with calm concentric call rings.
- **Live 60fps LAN Sonar Radar**: Tactical radar sweep plotting nearby Wi-Fi LAN discovery peers offline.

---

## Security & Scope Transparency (`v7.0.0`)

`v6.2.0` and `v6.3.0` close the core security and craft items from our audit: fail-closed `Android Keystore` secret storage, monotonic exponential vault lockout, immediate `OPK` private-key deletion after decryption, fail-closed `E2EE` send/edit, persistent `Room` replay guard, `SirajMediaCipher` AES-256-GCM attachment encryption, `Ed25519`-signed DTLS call signaling with `ForegroundService`, `AudioFocus`, glare resolution, and `ICE restart`, plus `x-goog-api-key` header auth for Gemini.

Verified remaining boundaries:

- **1:1 Encryption (`SirajE2eeProtocol`)**: Uses one-shot X3DH-style handshake with symmetric `HKDF` key derivation — `Double Ratchet` (Post-Compromise Security) and local `SQLCipher` database encryption remain on the roadmap. See [`SECURITY_PLAN.md`](SECURITY_PLAN.md).
- **Groups, Stories & Posts**: Transported over `TLS` (with RLS hardened by migration [`0011_security_rls_hardening.sql`](supabase/migrations/0011_security_rls_hardening.sql)); not end-to-end encrypted.
- **Calls**: Audio-only (`VideoTrack` not yet implemented); restricted NAT networks benefit from configuring a relay server in settings.
- **Self-Hosting (`deploy/docker-compose.yml`)**: Starter stack (`PostgreSQL 15`, `GoTrue`, `PostgREST`, `Coturn`); `supabase/realtime`, `supabase/storage-api`, and an API gateway are not yet bundled.
- **Privacy**: Zero ad SDKs, zero analytics/crash trackers, and zero `Google Play Services` or `Firebase` dependencies.

## Build & Test (`JDK 17` + `Android SDK 35`)

```bash
./gradlew :core:model:test :core:common:test :core:security:testDebugUnitTest :core:database:testDebugUnitTest :app:testDebugUnitTest
./gradlew :app:assembleRelease :app:bundleRelease
```

## License

Released under the [MIT License](LICENSE). Legacy Expo v3 codebase is archived on [`archive/expo-v3`](https://github.com/Moryjin/siraj/tree/archive/expo-v3).
