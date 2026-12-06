# Siraj v2.0 Quantum Leap Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` (recommended) or `superpowers:executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform Siraj into `v2.0.0` with a unified *Lantern & Proof* design system, fluid Reanimated/Haptic UI, modular store & chat architecture, production-ready `Supabase Realtime` multi-user messaging (with graceful offline fallback), refreshed GitHub visual showcase, and an official `v2.0.0` Android APK Release.

**Architecture:** Four sequential, independently testable milestones: (1) Design tokens, bundled Arabic fonts, and Reanimated motion/sheet primitives; (2) Store & Chat decomposition plus flagship screen redesigns; (3) `Supabase` SQL/RLS schema and `Realtime` sync adapter; (4) Visual assets refresh, `README`/Website APK integration, EAS Android build, and `GitHub Release v2.0.0`.

**Tech Stack:** Expo SDK 54, React Native 0.81, TypeScript 5.9, `react-native-reanimated 4`, `react-native-gesture-handler`, `expo-haptics`, `@expo-google-fonts/readex-pro`, `@expo-google-fonts/ibm-plex-sans-arabic`, `@supabase/supabase-js`, Vitest, ESLint (`--max-warnings=0`), EAS Build.

**Spec:** `docs/superpowers/specs/2026-12-06-siraj-v2-quantum-leap-design.md`

## Global Constraints

- `tsc --noEmit` and `tsc -p siraj-core/tsconfig.json --noEmit` must exit 0 after every milestone.
- `eslint . --max-warnings=0` must exit 0 with 0 errors and 0 warnings.
- `vitest run` must pass 100% of existing (44) + new tests with 0 skipped.
- Every animated component must honor `state.reduceMotion` cleanly.
- No Supabase secrets or service keys in Git; missing `EXPO_PUBLIC_SUPABASE_*` env vars must cleanly fall back to local mode without throwing.
- All Arabic UI prose and RTL alignments must stay consistent across `light`, `dark`, and `amoled` themes.

## Review Focus

1. **Missing or offline Supabase credentials** — Opening the app, signing in locally, or sending messages when `EXPO_PUBLIC_SUPABASE_URL` is unset or network is offline must never throw or freeze UI; covered in Task 7 (`tests/realtime-sync.test.ts`).
2. **Small-screen keyboard overlap on `Welcome` / `Account`** — Forms with 4 fields must stay scrollable inside `KeyboardAvoidingView` so the primary CTA is always reachable; covered in Task 5.
3. **AMOLED contrast & Arabic font fallback** — Text, badges, and message bubbles must maintain high contrast across `light`, `dark`, and `amoled`, and fonts must degrade gracefully in Node/Vitest without native font loading; covered in Task 1 (`tests/design-tokens.test.ts`).
4. **Duplicate realtime message echo** — Optimistically sent messages must deduplicate cleanly against incoming Supabase Realtime `INSERT` events by client/envelope ID; covered in Task 7 (`tests/realtime-sync.test.ts`).
5. **EAS Android Gradle compatibility with new font packages** — Installing `@expo-google-fonts/*` must pass `expo config` and cloud `eas build --platform android --profile preview` cleanly; covered in Task 9.

---

## Milestone 1: Unified Design System & Fluid Motion Primitives

### Task 1: Design Tokens (`Lantern & Proof`) & Theme Sync

**Files:**
- Create: `lib/design-tokens.ts`
- Modify: `theme.config.js`
- Modify: `lib/siraj-store.tsx` (`useSirajColors` delegates to `getSirajPalette`)
- Test: `tests/design-tokens.test.ts`

**Interfaces:**
- Produces: `export type SirajPalette`, `export function getSirajPalette(theme: AppTheme): SirajPalette`, `export const SIRAJ_RADII`, `export const SIRAJ_SPACING`, `export const SIRAJ_FONTS`

- [ ] **Step 1: Write failing test (`tests/design-tokens.test.ts`)** asserting `getSirajPalette("light" | "dark" | "amoled")` returns distinct background/surface/primary/mint/bubble tokens, `#000000` for `amoled`, and non-empty font family tokens.
- [ ] **Step 2: Run `vitest run tests/design-tokens.test.ts`** — Expected: FAIL (`lib/design-tokens` not found).
- [ ] **Step 3: Implement `lib/design-tokens.ts`** and align `theme.config.js` + `useSirajColors()` in `lib/siraj-store.tsx`.
- [ ] **Step 4: Run `vitest run tests/design-tokens.test.ts` + `tsc --noEmit`** — Expected: PASS.
- [ ] **Step 5: Commit** `feat(design): add Lantern & Proof design tokens for light, dark, and AMOLED`.

### Task 2: Bundled Arabic Typography & Fluid UI Primitives (`Reanimated 4` + `Haptics`)

**Files:**
- Modify: `package.json` (add `@expo-google-fonts/ibm-plex-sans-arabic` and `@expo-google-fonts/readex-pro`)
- Modify: `app/_layout.tsx` (load fonts with `useFonts` + `SplashScreen.preventAutoHideAsync` / `hideAsync` + `GestureHandlerRootView`)
- Create: `components/ui/spring-pressable.tsx`
- Create: `components/ui/bottom-sheet.tsx`
- Create: `components/ui/floating-tab-bar.tsx`
- Modify: `components/siraj.tsx` (upgrade `AppScreen`, `IconTap`, `SectionTitle`, `StatusPill`, `Avatar`, `EmptyState` to use new tokens, fonts, and `SpringPressable`)
- Modify: `app/(tabs)/_layout.tsx` (wire `FloatingTabBar` with live unread badge + 1-tap `Settings` tab)

**Interfaces:**
- Produces: `SpringPressable`, `SirajBottomSheet`, `FloatingTabBar`
- Consumes: `getSirajPalette`, `SIRAJ_FONTS`, `useSiraj`, `useSirajColors`

- [ ] **Step 1: Install font packages** via `pnpm add @expo-google-fonts/ibm-plex-sans-arabic @expo-google-fonts/readex-pro`.
- [ ] **Step 2: Implement `SpringPressable`, `SirajBottomSheet`, and `FloatingTabBar`** honoring `state.reduceMotion` and triggering subtle `Haptics.impactAsync` on native platforms.
- [ ] **Step 3: Wire font loading + `GestureHandlerRootView`** in `app/_layout.tsx` and upgrade `components/siraj.tsx` + `app/(tabs)/_layout.tsx`.
- [ ] **Step 4: Run `tsc --noEmit`, `eslint . --max-warnings=0`, `vitest run`** — Expected: 0 errors, 0 warnings, all tests pass.
- [ ] **Step 5: Commit** `feat(ui): add Arabic typography, spring pressables, bottom sheet, and floating tab bar`.

---

## Milestone 2: Modular Architecture & Flagship Screen Redesigns

### Task 3: Decompose `lib/siraj-store.tsx` Into Pure Domain Modules

**Files:**
- Create: `lib/store/types.ts`
- Create: `lib/store/defaults.ts`
- Create: `lib/store/i18n.ts`
- Create: `lib/store/reducers.ts`
- Modify: `lib/siraj-store.tsx` (thin provider delegating to pure reducers + exporting `useSirajUnreadCount`)
- Test: `tests/store-reducers.test.ts`

**Interfaces:**
- Produces: `applySendMessage`, `applyUpsertRemoteMessage`, `computeTotalUnread`, `createEmptySirajState`, `starterState`, `languageOptions`, `copy`

- [ ] **Step 1: Write failing tests (`tests/store-reducers.test.ts`)** covering `applySendMessage`, `applyUpsertRemoteMessage` (deduplication by `id` / `core.envelopeId`), and `computeTotalUnread` (excluding hidden/muted chats accurately).
- [ ] **Step 2: Run `vitest run tests/store-reducers.test.ts`** — Expected: FAIL.
- [ ] **Step 3: Extract `types.ts`, `defaults.ts`, `i18n.ts`, `reducers.ts`** and refactor `lib/siraj-store.tsx` keeping full API compatibility.
- [ ] **Step 4: Run `tsc --noEmit`, `eslint . --max-warnings=0`, `vitest run`** — Expected: PASS.
- [ ] **Step 5: Commit** `refactor(store): decompose siraj-store into pure domain modules and reducers`.

### Task 4: Decompose & Redesign `app/chat/[id].tsx` (`components/chat/*`)

**Files:**
- Create: `components/chat/ChatHeader.tsx`
- Create: `components/chat/AudioMessage.tsx`
- Create: `components/chat/MessageBubble.tsx` (gesture-driven `Swipe-to-Reply`, Lantern/Night bubble geometry, reactions, `Siraj Core` indicator)
- Create: `components/chat/ChatComposer.tsx` (animated voice pill, reply preview, smooth send CTA)
- Create: `components/chat/MessageActionSheet.tsx` (replaces raw alerts with `SirajBottomSheet`)
- Modify: `app/chat/[id].tsx` (slim orchestrator <260 lines)

**Interfaces:**
- Consumes: `SpringPressable`, `SirajBottomSheet`, `useSiraj`, `useSirajColors`, `visibleChatMessages`

- [ ] **Step 1: Implement modular `components/chat/*` components** with RTL-safe swipe directions (`Swipe-to-Reply`) and `reduceMotion` fallback.
- [ ] **Step 2: Refactor `app/chat/[id].tsx`** to compose the new components cleanly.
- [ ] **Step 3: Run `tsc --noEmit`, `eslint . --max-warnings=0`, `vitest run`** — Expected: PASS.
- [ ] **Step 4: Commit** `feat(chat): decompose chat room and add swipe-to-reply and action sheet`.

### Task 5: Redesign Flagship Screens (`Welcome`, `Chats`, `Community`, `Profile`, `Settings`, `Local Room`)

**Files:**
- Modify: `app/welcome.tsx` (scrollable Lantern editorial hero, smooth segmented toggle, keyboard-safe layout)
- Modify: `app/(tabs)/index.tsx` (upgraded search pill, live connection/offline status strip, polished `ChatRow` with `SirajBottomSheet` quick actions, sleek `AssistantShortcut`)
- Modify: `app/(tabs)/community.tsx` (refined card typography, Lantern accents, clean spacing)
- Modify: `app/profile.tsx`, `app/(tabs)/settings.tsx`, `app/local-network.tsx`, `app/bluetooth-chat.tsx` (harmonize tokens, typography, and `SpringPressable` polish)

- [ ] **Step 1: Redesign `app/welcome.tsx` and `app/(tabs)/index.tsx`** with `Lantern & Proof` hierarchy, `SirajBottomSheet` chat actions, and keyboard-safe scrolling.
- [ ] **Step 2: Harmonize `app/(tabs)/community.tsx`, `app/profile.tsx`, `app/(tabs)/settings.tsx`, `app/local-network.tsx`, and `app/bluetooth-chat.tsx`** with the new design tokens and `SpringPressable`.
- [ ] **Step 3: Run `tsc --noEmit`, `eslint . --max-warnings=0`, `vitest run`** — Expected: PASS.
- [ ] **Step 4: Commit** `feat(screens): redesign welcome, chats, community, profile, settings, and local rooms`.

---

## Milestone 3: Real-Time Online Messaging (`Supabase Realtime`)

### Task 6: Supabase SQL Schema & Strict RLS Migration + Documentation

**Files:**
- Create: `supabase/migrations/0001_siraj_realtime.sql`
- Create: `docs/SUPABASE_REALTIME_AR.md`
- Modify: `ENVIRONMENT_TEMPLATE.txt` (document `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`)

- [ ] **Step 1: Author `supabase/migrations/0001_siraj_realtime.sql`** with `profiles`, `conversations`, `conversation_members`, `messages`, `message_reactions`, `user_blocks`, `content_reports`, strict `RLS` policies on every table, `find_or_create_direct_conversation(target_siraj_id text)` RPC, and `supabase_realtime` publication.
- [ ] **Step 2: Author `docs/SUPABASE_REALTIME_AR.md`** with exact 3-minute setup steps (paste SQL in Supabase SQL Editor + set EAS env vars).
- [ ] **Step 3: Update `ENVIRONMENT_TEMPLATE.txt`** and verify zero secrets exist in Git.
- [ ] **Step 4: Commit** `feat(supabase): add realtime messaging schema, RLS policies, and Arabic setup guide`.

### Task 7: Realtime Sync Engine (`lib/realtime-sync.ts`) & Store Integration

**Files:**
- Create: `lib/realtime-sync.ts`
- Modify: `lib/siraj-store.tsx` (subscribe when Supabase session active, sync sends/friends optimistically, graceful offline fallback)
- Modify: `app/add-friend.tsx` & `app/account.tsx` (live `@siraj_id` lookup and cloud sync status indicator when Supabase configured)
- Test: `tests/realtime-sync.test.ts`

**Interfaces:**
- Produces: `mapRemoteMessageToChatMessage`, `mergeIncomingMessage`, `createRealtimeMessagingService`

- [ ] **Step 1: Write failing tests (`tests/realtime-sync.test.ts`)** verifying: (a) offline/unconfigured mode returns `{ mode: "local" }` without throwing; (b) `mapRemoteMessageToChatMessage` preserves `CoreMessageBinding` & sender orientation; (c) `mergeIncomingMessage` deduplicates optimistic local messages against Realtime echo by `envelopeId` or `id`.
- [ ] **Step 2: Run `vitest run tests/realtime-sync.test.ts`** — Expected: FAIL.
- [ ] **Step 3: Implement `lib/realtime-sync.ts`** and wire cleanly into `lib/siraj-store.tsx`, `app/account.tsx`, and `app/add-friend.tsx`.
- [ ] **Step 4: Run `tsc --noEmit`, `eslint . --max-warnings=0`, `vitest run`** — Expected: PASS.
- [ ] **Step 5: Commit** `feat(realtime): add Supabase Realtime messaging sync with graceful offline fallback`.

---

## Milestone 4: GitHub v2.0 Showcase, Live Website APK CTA & Official APK Release

### Task 8: Bump Version to `2.0.0`, Upgrade Website & GitHub `README`s + Fresh Visuals

**Files:**
- Modify: `package.json`, `app.config.ts` (`version: "2.0.0"`)
- Modify: `website/index.html`, `website/styles.css` (add **«تحميل للأندرويد APK v2.0»** CTA button linked to `https://github.com/Moryjin/siraj/releases/latest`, update badges to `v2.0`)
- Modify: `README.md`, `README_EN.md` (add prominent APK download button, `v2.0` highlights, Supabase Realtime architecture branch, refreshed screenshots)
- Create: `docs/RELEASE_NOTES_v2.0.0_AR.md`

- [ ] **Step 1: Update versions, release notes, `website/`, `README.md`, and `README_EN.md`**.
- [ ] **Step 2: Run full local verification** (`core:check`, `tsc --noEmit`, `eslint . --max-warnings=0`, `vitest run`, `expo config --type public`).
- [ ] **Step 3: Commit & open PR to `main`**, verify GitHub Actions CI passes green, and merge to `main` (auto-deploying updated `https://moryjin.github.io/siraj/`).

### Task 9: Build `APK v2.0.0` on Expo EAS & Publish `GitHub Release v2.0.0`

- [ ] **Step 1: Run `eas build --platform android --profile preview --non-interactive`** and monitor until `FINISHED`.
- [ ] **Step 2: Download the built `.apk` artifact** locally to scratch, verify non-empty valid APK zip header, and publish `gh release create v2.0.0 siraj-v2.0.0.apk --title "Siraj v2.0.0 — Quantum Leap" --notes-file docs/RELEASE_NOTES_v2.0.0_AR.md`.
- [ ] **Step 3: Verify `https://github.com/Moryjin/siraj/releases/latest` and `https://moryjin.github.io/siraj/` return HTTP 200**.
