# Siraj — UI/UX Design Guide (`UI_DESIGN_GUIDE.md`)

> **Design Identity:** *Lantern & Proof (السراج واليقين)* — Calm, dignified, Arabic-first communication crafted for long daily reading without visual clutter or clone aesthetics.

---

## 1. Visual Identity & Brand Principles

- **Independent Character:** Warm amber lantern light (`#F59E0B` / `#D97706`) paired with deep midnight indigo (`#0B1021` / `#141B34`) and calm desert-oasis emerald (`#0F766E` / `#2DD4BF`) for trust/delivery signals. Never mimics WhatsApp green or Telegram blue.
- **Arabic-First Precision:** Every layout originates in `LayoutDirection.Rtl` with proper directional mirroring, optical alignment, and crisp mixed Arabic+English BiDi rendering (`@siraj_id`, timestamps, IP/ports isolated cleanly). Full English `LTR` support mirrors gracefully without degrading Arabic.
- **Calm Information Hierarchy:** Generous breathing room, clear typographic contrast, restrained elevation, and zero intrusive banners or fake badges.

---

## 2. Centralized Design System Tokens (`:core:ui`)

### 2.1 Color System (3 Themes + Custom Accent Presets)
- **Light (`النهار الهادئ`):** Warm alabaster background (`#F7F4EE`), crisp paper surface (`#FFFFFF`), deep indigo ink (`#111827`), soft warm borders (`#E5DFD3`).
- **Dark (`سراج الليل`):** Midnight navy (`#0B1021`), elevated slate cards (`#131A33`), warm ivory ink (`#F5F2EB`), subtle luminous borders (`#242E52`).
- **True AMOLED (`أسود نقي`):** True `#000000` canvas, `#0C0F19` elevated surfaces for zero-burn OLED power savings.
- **Selectable Accent Presets:**
  1. `AMBER` (Default Lantern — `#F59E0B` / `#D97706`)
  2. `EMERALD` (Oasis — `#14B8A6` / `#0F766E`)
  3. `COBALT` (Night Sky — `#60A5FA` / `#2563EB`)
  4. `ROSE` (Warm Terracotta — `#FB7185` / `#E11D48`)
- **Contrast Rule:** All body text meets WCAG AA (≥4.5:1); primary buttons and interactive icons meet ≥3:1 non-text contrast across all 3 themes and 4 accents.

### 2.2 Arabic & Latin Typography
- **Display & Headings:** `Readex Pro` (`SemiBold`, `Bold`) — geometric, modern Arabic curves with crisp legibility at `20sp–30sp`.
- **Body & Chat Bubbles:** `IBM Plex Sans Arabic` (`Regular`, `Medium`, `SemiBold`, `Bold`) — relaxed line-height (`1.45×–1.55×`) optimized for long Arabic messages and mixed technical tokens.
- **Monospace / Handles / Codes:** Tabular numerals for timestamps, OTP codes, and room codes (`SIRAJ-XXXX`).

### 2.3 Spacing, Radii & Elevation (`SirajSpacing`, `SirajShapes`)
- **Spacing Scale:** `xxs = 4dp`, `xs = 8dp`, `sm = 12dp`, `md = 16dp`, `lg = 20dp`, `xl = 24dp`, `xxl = 32dp`.
- **Corner Radii:** `chip = 12dp`, `input = 14dp`, `button = 15dp`, `card = 20dp`, `bubble = 18dp` (with directional tail corner `4dp`), `sheet = 26dp`, `pill = 999dp`.
- **Touch Targets:** Minimum `48dp × 48dp` on every interactive icon, tab, chip, and list action.

---

## 3. Core Component Catalog (`:core:ui`)

All screens consume shared primitives from `:core:ui` (zero duplicated inline styling):
- `SirajTheme` + `LocalSirajPalette` + `LocalSirajSpacing` + `LocalSirajShapes`
- `SirajTopBar`, `SirajFloatingBottomBar`, `SirajSectionHeader`
- `SirajPrimaryButton`, `SirajSecondaryButton`, `SirajIconTile`
- `SirajTextField`, `SirajSearchBar`
- `SirajCard`, `SirajStatusBanner` (Info / Success / Error / Offline)
- `SirajEmptyStateCard`, `SirajLoadingState`
- `SirajAvatarBadge`, `SirajStatusChip`, `LanternBrandEmblem`
- `SirajQrShareCard`, `SirajMessageBubble` (grouped bubbles, reply quote, delivery ticks, reaction chips)

---

## 4. Screen Quality Assurance Matrix

Every redesigned screen (Milestone 3 onward) must pass visual & interactive verification across:
1. **Arabic RTL** & **English LTR**
2. **Light**, **Dark**, and **AMOLED** themes
3. **Compact phone (`360dp`)**, **Standard (`412dp`)**, and **Tablet / Landscape (`840dp+`)**
4. **System Font Scale (`1.0×` & `1.5×`)** and **TalkBack** semantic labels
