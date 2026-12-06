# Siraj v2.0 — Quantum Leap Design Specification

**Date:** 2026-12-06  
**Author:** Abdulazim Alshurayqi (`Moryjin`) + Neon Engineering Spec  
**Status:** Draft — Pending Approval  
**Target Version:** `2.0.0` (Android APK + Web + GitHub Showcase + Supabase Realtime)

---

## 1. Intent & Why

Siraj v1.2 proved the Arabic-first RTL messaging concept, shipped security hardening (`LAN TCP` auth, salted vault, emergency wipe, server CORS/rate-limiting), launched a redesigned static website (`https://moryjin.github.io/siraj/`), and produced its first working Android APK.

However, inspecting the installed APK reveals four gaps holding Siraj back from feeling like a flagship product:
1. **Visual disconnect**: The app still uses generic purple (`#5B5CE2`) and system fonts, detached from the warm architectural *Lantern & Proof* identity established on the website.
2. **Flat motion & dated interactions**: `react-native-reanimated 4`, `react-native-gesture-handler`, and `expo-haptics` are installed but largely unused; actions rely on raw `Alert.alert` dialogs, tabs lack fluid polish/unread badges, and `Welcome` overflows small screens without scrolling.
3. **Architectural weight**: `lib/siraj-store.tsx` (~830 lines) acts as a single God Context re-rendering unrelated screens, and `app/chat/[id].tsx` (~1,100 lines) bundles all chat UI and audio logic into one file.
4. **No live multi-user sync yet**: Chats remain local-only until connected to a real backend with strict Row-Level Security (`RLS`).

**Goal:** Deliver **Siraj v2.0** — a cohesive, 60fps Arabic-first messaging experience uniting a signature visual design system, clean modular architecture, optional-graceful `Supabase Realtime` multi-user messaging, updated GitHub visual showcase, and a signed `v2.0.0` Android APK published in GitHub Releases.

---

## 2. Approaches Considered & Selected

| Approach | Summary | Trade-off | Decision |
|---|---|---|---|
| **A — UI + Architecture + GitHub/APK only** | Full visual/architectural overhaul + APK v2.0, deferring online sync to v2.1. | Lower scope/risk, but chats stay single-device except over LAN/BT. | Rejected by owner |
| **B — Full v2.0: UI + Architecture + Supabase Realtime + GitHub/APK** | Phased 4-milestone execution: Design System → Modular Screens → Supabase Realtime (graceful offline fallback) → GitHub v2.0 & APK Release. | Larger scope; mitigated by strict 4-milestone gating where each milestone compiles, passes 100% tests, and ships clean state. | **Selected** |
| **C — Visual skinning only** | Recolor tokens without decomposing `siraj-store` or `chat/[id]`. | Leaves jank and technical debt intact; fails "quantum leap" bar. | Rejected |

---

## 3. Goals, Non-Goals & Anti-Goals

### Goals
- **Unified Visual Identity (*Lantern & Proof*):** Warm alabaster Light (`#F8F5EE`), Observatory Dark (`#0C1020`), True `AMOLED` (`#000000`), Lantern Amber accent (`#D97706` / `#F59E0B`), Verification Emerald (`#0F766E` / `#2DD4BF`), and bundled Arabic typography (`Readex Pro` display + `IBM Plex Sans Arabic` body).
- **Fluid Physical Feel (`apple-design` + `emil-design-eng`):** Instant press feedback (`scale(0.97)` spring + `Haptics`), custom floating pill tab bar with live unread badge, native-feeling `SirajBottomSheet` replacing raw `Alert.alert` menus, `Swipe-to-Reply` on message bubbles, and `reduceMotion` compliance everywhere.
- **Clean Modular Architecture (`coding-pro`):** Decompose `lib/siraj-store.tsx` into focused domain slices/modules without breaking existing screens, and decompose `app/chat/[id].tsx` into `components/chat/*`.
- **Real-Time Multi-User Messaging (`Supabase Realtime`):** Production-ready SQL schema + strict `RLS` policies (`profiles`, `conversations`, `conversation_members`, `messages`, `message_reactions`, `user_blocks`, `content_reports`) plus a clean `lib/realtime-sync.ts` client that works seamlessly when `EXPO_PUBLIC_SUPABASE_URL` & `EXPO_PUBLIC_SUPABASE_ANON_KEY` are set, and degrades cleanly to local/offline mode when unset.
- **Flagship GitHub Presentation & Release:** Fresh screenshots of the redesigned v2.0 app & website, upgraded `README.md`/`README_EN.md`, direct APK download CTA on `https://moryjin.github.io/siraj/`, and an official `GitHub Release v2.0.0` attaching the freshly built EAS APK.

### Non-Goals
- Claiming audited end-to-end encryption (`E2EE`) before an independent cryptographic review (retain Siraj's signature honesty!).
- Building `WebRTC` voice/video media relay servers in v2.0 (keep existing local call preview + honest boundary notice).
- Breaking existing local-only flows, `LAN TCP` rooms, Android `Bluetooth`, or `Siraj Core` contracts.

### Anti-Goals (Failure Conditions)
- Crashing when `Supabase` env vars are absent or offline.
- Introducing any `TypeScript` errors, `ESLint` warnings (`--max-warnings=0`), or regressions in the 44 existing unit tests.
- Shipping unverified UI mockups or broken Android Gradle builds on EAS.

---

## 4. Technical Architecture & Design Decisions

### 4.1 Design System (`lib/design-tokens.ts` + `components/ui/`)
- **Palette Contract (`SirajPalette`):**
  - `light`: `background: "#F8F5EE"`, `surface: "#FFFFFF"`, `elevated: "#F1ECE1"`, `text: "#141933"`, `muted: "#5A6178"`, `border: "#E4DED0"`, `primary: "#D97706"`, `primaryInk: "#FFFFFF"`, `mint: "#0F766E"`, `bubble: "#141933"`, `bubbleText: "#F8FAFC"`, `danger: "#DC2626"`
  - `dark`: `background: "#0C1020"`, `surface: "#141B31"`, `elevated: "#1B2440"`, `text: "#F3F5FC"`, `muted: "#9DA8C7"`, `border: "#263152"`, `primary: "#F59E0B"`, `primaryInk: "#141933"`, `mint: "#2DD4BF"`, `bubble: "#243056"`, `bubbleText: "#F8FAFC"`, `danger: "#F87171"`
  - `amoled`: `background: "#000000"`, `surface: "#0A0B10"`, `elevated: "#13151F"`, `text: "#F8F9FC"`, `muted: "#98A0B8"`, `border: "#202330"`, `primary: "#FBBF24"`, `primaryInk: "#090B10"`, `mint: "#34D399"`, `bubble: "#1A1E2E"`, `bubbleText: "#FFFFFF"`, `danger: "#F87171"`
- **Typography (`@expo-google-fonts/ibm-plex-sans-arabic` + `@expo-google-fonts/readex-pro`):**
  - Loaded in `app/_layout.tsx` via `useFonts` with clean splash-screen gating and safe system fallback on web/tests.
- **Motion Primitives (`components/ui/motion.tsx` + `components/ui/bottom-sheet.tsx`):**
  - `SpringPressable`: critically damped Reanimated spring (`scale: 0.97` on press-in, optional light haptic, instant zero-animation fallback when `state.reduceMotion` is true).
  - `SirajBottomSheet`: modal sheet with backdrop fade, handle bar, RTL-aligned action rows, and safe-area bottom inset.
  - `FloatingTabBar`: custom bottom navigation bar for `Chats` (with live unread count badge), `Community`, `Videos`, and `Settings` (making Settings 1-tap reachable instead of hidden!).

### 4.2 Modular State & Screen Decomposition
- Extract pure domain helpers & reducers into:
  - `lib/store/types.ts` (shared state & action types)
  - `lib/store/defaults.ts` (starter data & `createEmptySirajState`)
  - `lib/store/i18n.ts` (5-language copy dictionary)
  - `lib/store/reducers.ts` (pure, unit-testable messaging/social/profile state transitions)
- Keep `lib/siraj-store.tsx` thin (~220 lines) exporting the exact same `useSiraj()` and `useSirajColors()` APIs + granular selector hooks (`useSirajTheme()`, `useSirajUnreadCount()`) so all 35 screens keep working with zero breakage.
- Decompose `app/chat/[id].tsx` into `components/chat/`:
  - `ChatHeader.tsx`
  - `MessageBubble.tsx` (with gesture-driven `Swipe-to-Reply` + `Siraj Core` badge + reaction pills)
  - `AudioMessage.tsx`
  - `ChatComposer.tsx` (fluid voice record button + attachment trigger + reply banner)
  - `MessageActionSheet.tsx` (replaces raw alert menus using `SirajBottomSheet`)

### 4.3 Supabase Realtime Layer (`supabase/` + `lib/realtime-sync.ts`)
- **SQL Migration (`supabase/migrations/0001_siraj_realtime.sql`):**
  - Tables: `profiles`, `conversations`, `conversation_members`, `messages`, `message_reactions`, `user_blocks`, `content_reports`.
  - Strict `RLS` on every table:
    - Users can only read/write conversations where `exists (select 1 from conversation_members where conversation_id = ... and user_id = auth.uid())`.
    - Users can only insert messages with `sender_id = auth.uid()` into conversations they belong to.
    - Users can only update/delete their own messages and profile.
    - Helper RPC `find_or_create_direct_conversation(target_siraj_id text)` with `SECURITY DEFINER` and strict auth checks so adding a friend by `@siraj_id` works cleanly without leaking unrelated user emails.
  - Enable `supabase_realtime` publication on `messages`, `message_reactions`, and `conversation_members`.
- **Client Sync Engine (`lib/realtime-sync.ts`):**
  - Pure testable adapter + `SupabaseRealtimeDriver` wrapping `@supabase/supabase-js`.
  - Clean mapping between remote DB rows and local `Chat` / `ChatMessage` models (attaching `CoreMessageBinding` via `createChatCoreBinding`).
  - Optimistic send + automatic reconciliation on realtime insert + clean offline fallback notice when Supabase is unconfigured or unreachable.

### 4.4 GitHub Showcase & APK Release v2.0.0
- Capture fresh screenshots of the redesigned website & app screens in `docs/images/`.
- Add live APK download button to `website/index.html`, `README.md`, and `README_EN.md`.
- Bump `version` to `"2.0.0"` in `package.json` and `app.config.ts`.
- Run full verification (`core:check`, `tsc --noEmit`, `eslint . --max-warnings=0`, `vitest run`), build `APK v2.0.0` via `eas build --platform android --profile preview`, and publish `GitHub Release v2.0.0` with the `.apk` attached!

---

## 5. Global Constraints

- Zero `TypeScript` errors (`pnpm check` + `pnpm core:check`).
- Zero `ESLint` errors and zero warnings (`eslint . --max-warnings=0`).
- Strict TDD on all new logic (`design-tokens`, `store/reducers`, `realtime-sync`, `chat` helpers).
- Zero secrets or service-role keys committed to Git (`EXPO_PUBLIC_*` only via `.env` / EAS env).
- Respect `state.reduceMotion` on every animated component.
- Preserve Arabic-first RTL layout across all 5 languages (`ar`, `en`, `fr`, `tr`, `es`) and all 3 themes (`light`, `dark`, `amoled`).
