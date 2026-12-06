export type SirajThemeMode = "light" | "dark" | "amoled";

export type SirajPalette = {
  background: string;
  surface: string;
  elevated: string;
  text: string;
  muted: string;
  border: string;
  primary: string;
  primarySoft: string;
  primaryInk: string;
  mint: string;
  mintSoft: string;
  bubble: string;
  bubbleText: string;
  danger: string;
  dangerSoft: string;
  nightCard: string;
  nightText: string;
  nightMuted: string;
};

export const SIRAJ_PALETTES: Record<SirajThemeMode, SirajPalette> = {
  light: {
    background: "#F8F5EE",
    surface: "#FFFFFF",
    elevated: "#F1ECE1",
    text: "#141933",
    muted: "#5A6178",
    border: "#E4DED0",
    primary: "#D97706",
    primarySoft: "rgba(217, 119, 6, 0.13)",
    primaryInk: "#FFFFFF",
    mint: "#0F766E",
    mintSoft: "rgba(15, 118, 110, 0.12)",
    bubble: "#141933",
    bubbleText: "#F8FAFC",
    danger: "#DC2626",
    dangerSoft: "#FEE2E2",
    nightCard: "#141933",
    nightText: "#F8FAFC",
    nightMuted: "#B7C1DE",
  },
  dark: {
    background: "#0C1020",
    surface: "#141B31",
    elevated: "#1B2440",
    text: "#F3F5FC",
    muted: "#9DA8C7",
    border: "#263152",
    primary: "#F59E0B",
    primarySoft: "rgba(245, 158, 11, 0.16)",
    primaryInk: "#141933",
    mint: "#2DD4BF",
    mintSoft: "rgba(45, 212, 191, 0.14)",
    bubble: "#243056",
    bubbleText: "#F8FAFC",
    danger: "#F87171",
    dangerSoft: "rgba(248, 113, 113, 0.16)",
    nightCard: "#19223E",
    nightText: "#F8FAFC",
    nightMuted: "#A9B5D6",
  },
  amoled: {
    background: "#000000",
    surface: "#0A0B10",
    elevated: "#13151F",
    text: "#F8F9FC",
    muted: "#98A0B8",
    border: "#202330",
    primary: "#FBBF24",
    primarySoft: "rgba(251, 191, 36, 0.16)",
    primaryInk: "#090B10",
    mint: "#34D399",
    mintSoft: "rgba(52, 211, 153, 0.15)",
    bubble: "#1A1E2E",
    bubbleText: "#FFFFFF",
    danger: "#F87171",
    dangerSoft: "rgba(248, 113, 113, 0.18)",
    nightCard: "#11131C",
    nightText: "#FFFFFF",
    nightMuted: "#A2ABC4",
  },
};

export function getSirajPalette(theme: SirajThemeMode): SirajPalette {
  return SIRAJ_PALETTES[theme] ?? SIRAJ_PALETTES.light;
}

export const SIRAJ_FONTS = {
  display: "ReadexPro_700Bold",
  displaySemi: "ReadexPro_600SemiBold",
  body: "IBMPlexSansArabic_400Regular",
  bodyMedium: "IBMPlexSansArabic_500Medium",
  bodySemi: "IBMPlexSansArabic_600SemiBold",
  bodyBold: "IBMPlexSansArabic_700Bold",
} as const;

export const SIRAJ_RADII = {
  chip: 999,
  button: 16,
  input: 16,
  card: 22,
  sheet: 28,
  bubble: 20,
} as const;

export const SIRAJ_SPACING = {
  screenX: 18,
  cardPad: 16,
  gapSm: 8,
  gapMd: 12,
  gapLg: 18,
} as const;
