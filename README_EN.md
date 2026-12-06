<div align="center">
  <img src="website/assets/icon.png" alt="Siraj Lantern & Proof Logo" width="96" height="96" />

  <h1>Siraj Messenger v4.0 · سراج</h1>

  <p>
    <strong>Native Arabic-First RTL Android Messenger built 100% in <code>Kotlin 2.1</code> &amp; <code>Jetpack Compose Material 3</code></strong><br />
    <strong>2.31 MB</strong> Release APK · Free Cloud Messaging on <code>Supabase PostgreSQL + RLS</code> · Automatic <code>NSD/mDNS</code> Offline LAN Rooms · <code>SHA-256</code> Vault
  </p>

  <p>
    <a href="https://github.com/Moryjin/siraj/actions/workflows/ci.yml">
      <img src="https://github.com/Moryjin/siraj/actions/workflows/ci.yml/badge.svg" alt="Android Kotlin CI" />
    </a>
    <a href="https://github.com/Moryjin/siraj/releases/latest">
      <img src="https://img.shields.io/github/v/release/Moryjin/siraj?color=f59e0b&label=Release&style=flat" alt="Latest Release" />
    </a>
    <img src="https://img.shields.io/badge/APK-2.31%20MB%20(-96.4%25)-10b981?style=flat" alt="APK 2.31 MB" />
    <img src="https://img.shields.io/badge/Kotlin-2.1.20-7f52ff?logo=kotlin&logoColor=white&style=flat" alt="Kotlin 2.1.20" />
    <img src="https://img.shields.io/badge/Jetpack%20Compose-Material%203-4285f4?logo=jetpackcompose&logoColor=white&style=flat" alt="Jetpack Compose Material 3" />
    <img src="https://img.shields.io/badge/Cloud-Supabase%20RLS-3ecf8e?logo=supabase&logoColor=white&style=flat" alt="Supabase PostgreSQL RLS" />
    <a href="LICENSE">
      <img src="https://img.shields.io/badge/License-MIT-0f766e?style=flat" alt="MIT License" />
    </a>
  </p>

  <p>
    <a href="https://github.com/Moryjin/siraj/releases/latest"><strong>⬇️ Download Android APK (2.31 MB)</strong></a>
    &nbsp;·&nbsp;
    <a href="https://moryjin.github.io/siraj/"><strong>🌐 Live Website</strong></a>
    &nbsp;·&nbsp;
    <a href="README.md"><strong>🇱🇾 النسخة العربية</strong></a>
    &nbsp;·&nbsp;
    <a href="https://github.com/Moryjin/siraj/tree/archive/expo-v3"><strong>📦 Expo v3 Archive</strong></a>
  </p>

  <br />
  <img src="docs/images/siraj-v4-hero-banner.png" alt="Siraj v4.0 Kotlin Native Hero Banner" width="100%" />
</div>

---

## ✨ Why Siraj `v4.0`?

In `v4.0`, **Siraj** migrated completely from `Expo / React Native` to a **100% Native Kotlin + Jetpack Compose Material 3** Android application—eliminating JS bridge overhead, solving RTL mirroring natively, and shrinking the APK by **96.4%**:

| Metric | Legacy (`Expo v3.1`) | Siraj Native (`Kotlin v4.0`) | Improvement |
| :--- | :--- | :--- | :--- |
| **Release APK Size** | `63.56 MB` | **`2.31 MB`** (`R8` + `ShrinkResources`) | **27× smaller (`-96.4%`)** |
| **Arabic & RTL Support** | RN double-mirror workarounds | **100% Native** (`LayoutDirection.Rtl` + 6 bundled Arabic fonts) | **Zero layout drift** |
| **Rendering Performance** | JS / Hermes bridge | **Native `120 Hz`** `Jetpack Compose M3` | **Instant startup & lower RAM** |
| **Offline LAN Discovery** | Manual IP typing | **Automatic `Android NsdManager` (`_siraj._tcp.`)** | **1-tap Wi-Fi pairing** |
| **Demo Data** | Bundled fake chats in v2 | **Zero mock data** (your real chats & private notes only) | **Truly standalone** |
| **GitHub Actions CI Time** | `~12 min` + `Node/pnpm` | **`~4 min`** with `Gradle 8.13` only | **3× faster builds** |

---

## 💌 Cloud Messaging & Email Verification (No Phone Number Required)

Siraj works out-of-the-box in both **Cloud Mode** and **Standalone / Offline LAN Mode**:

- **Email + `@siraj_id` Identity (No Phone Number):** Siraj intentionally avoids phone/SMS verification so you never have to expose your phone number and the cloud backend stays 100% free (global SMS gateways like Twilio are paid). Add friends safely via `@siraj_id` or `siraj://add/...` QR cards.
- **Dual Email Confirmation Flow (`v4.0.1`):** Supports both numeric email OTP codes **and** 1-tap **"I confirmed via the email link — Sign In"** right inside the verification screen, so users never get stuck regardless of email template format.
- **Realtime PostgreSQL + RLS:** Live messaging powered by `Supabase` (`PostgreSQL` + `Row-Level Security` + `WebSocket Realtime`) with an automated GitHub Actions keep-alive ping ([supabase-keepalive.yml](.github/workflows/supabase-keepalive.yml)). Custom self-hosted endpoints are also configurable inside Settings.

---

## 🛡️ Core Capabilities

- **🎨 Native Arabic Design System (`Lantern & Proof`):** Light, Dark, and true `AMOLED` themes with bundled `Readex Pro` & `IBM Plex Sans Arabic` typography and a clean floating navigation pill.
- **📡 Zero-Internet LAN Rooms:** Host or join local TCP rooms over Wi-Fi with automatic `NsdManager` (`_siraj._tcp.`) discovery and `siraj://lan?...` QR sharing.
- **🔐 Hardened Private Vault:** Salted `SHA-256` PIN hashing, brute-force lockout, `FLAG_SECURE` screenshot blocking, and instant contact blocking.
- **💾 Checksummed SAF JSON Backup & Restore:** Export and restore your full profile, contacts, and chats locally without third-party cloud lock-in.

---

## 🧭 Architecture

```mermaid
flowchart LR
    UI["Jetpack Compose M3\nNative RTL + 3 Themes"] --> VM["SirajViewModel\nStateFlow & Coroutines"]
    VM --> Cloud["SirajCloudClient\nOkHttp + Email OTP/Link\nSupabase Postgrest & Realtime WS"]
    VM --> LAN["LanRoomEngine\nTCP Sockets + Android NSD\n(_siraj._tcp. Auto Discovery)"]
    VM --> Local["SirajStorage & Vault\nSHA-256 PIN + SAF JSON Backup\nZXing QR Matrix"]
    Cloud --> DB[("Supabase PostgreSQL\nRLS Policies + RPCs")]
```

---

## ⚡ Build From Source

No `Node.js`, `pnpm`, or `Expo` required—just `JDK 17` and `Android SDK 35` (or open directly in `Android Studio`):

```bash
git clone https://github.com/Moryjin/siraj.git
cd siraj

# Run Kotlin JUnit unit tests
./gradlew testDebugUnitTest

# Build R8-minified Release APK (~2.31 MB)
./gradlew assembleRelease
```

> Want to install right away? Grab the prebuilt APK from [GitHub Releases](https://github.com/Moryjin/siraj/releases/latest) (`Android 7.0+`).

---

## 📚 Documentation & Links

- [Release Notes `v4.0.0` (Arabic — Kotlin Native Migration)](docs/RELEASE_NOTES_v4.0.0_AR.md)
- [Cloud Database & Supabase Realtime Guide (Arabic)](docs/SUPABASE_REALTIME_AR.md)
- [Local LAN Messaging Specification](docs/LOCAL_MESSAGING.md)
- [SQL Migrations & RLS Policies](supabase/migrations/0002_siraj_profiles_and_inbox.sql)
- [Legacy Expo / TypeScript `v3.1` Archive Branch](https://github.com/Moryjin/siraj/tree/archive/expo-v3)

---

## ⚖️ License

Open-source Arabic project from Libya · Created by **Abdulazeem Alshriqi** · Licensed under [MIT](LICENSE).
