import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { type ReactNode } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { SpringPressable } from "@/components/ui/spring-pressable";
import { SIRAJ_FONTS, SIRAJ_RADII, SIRAJ_SPACING } from "@/lib/design-tokens";
import { useSiraj, useSirajColors } from "@/lib/siraj-store";

export function AppScreen({
  children,
  padded = true,
}: {
  children: ReactNode;
  padded?: boolean;
}) {
  const colors = useSirajColors();
  return (
    <SafeAreaView
      style={[
        styles.screen,
        {
          backgroundColor: colors.background,
          paddingHorizontal: padded ? SIRAJ_SPACING.screenX : 0,
          direction: "ltr",
        },
      ]}
      edges={["top", "left", "right"]}
    >
      {children}
    </SafeAreaView>
  );
}

export function BrandMark({ size = 44 }: { size?: number }) {
  const colors = useSirajColors();
  return (
    <View
      style={[
        styles.brandFrame,
        {
          width: size + 6,
          height: size + 6,
          borderRadius: size * 0.32,
          backgroundColor: colors.primarySoft,
          borderColor: colors.border,
        },
      ]}
    >
      <Image
        source={require("@/assets/images/icon.png")}
        style={{
          width: size,
          height: size,
          borderRadius: size * 0.26,
        }}
      />
    </View>
  );
}

export function Avatar({
  name,
  uri,
  color = "#D97706",
  size = 48,
}: {
  name: string;
  uri?: string;
  color?: string;
  size?: number;
}) {
  const colors = useSirajColors();
  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={{
          width: size,
          height: size,
          borderRadius: size * 0.36,
          backgroundColor: color,
          borderWidth: 1.5,
          borderColor: colors.border,
        }}
      />
    );
  }
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.36,
        backgroundColor: color,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1.5,
        borderColor: "rgba(255,255,255,0.28)",
      }}
    >
      <Text
        style={{
          color: "#FFFFFF",
          fontSize: size * 0.36,
          fontFamily: SIRAJ_FONTS.display,
          includeFontPadding: false,
        }}
      >
        {name.trim().slice(0, 1).toUpperCase() || "س"}
      </Text>
    </View>
  );
}

export function IconTap({
  icon,
  onPress,
  label,
  muted = false,
}: {
  icon: keyof typeof MaterialIcons.glyphMap;
  onPress: () => void;
  label: string;
  muted?: boolean;
}) {
  const colors = useSirajColors();
  return (
    <SpringPressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={[
        styles.iconTap,
        {
          backgroundColor: muted ? colors.elevated : colors.surface,
          borderColor: colors.border,
        },
      ]}
    >
      <MaterialIcons name={icon} size={21} color={colors.text} />
    </SpringPressable>
  );
}

export function SectionTitle({
  eyebrow,
  title,
  action,
}: {
  eyebrow?: string;
  title: string;
  action?: ReactNode;
}) {
  const colors = useSirajColors();
  const { isRTL } = useSiraj();
  return (
    <View
      style={[
        styles.sectionTitle,
        { flexDirection: isRTL ? "row-reverse" : "row" },
      ]}
    >
      <View style={{ flex: 1 }}>
        {eyebrow ? (
          <Text
            style={[
              styles.eyebrow,
              { color: colors.primary, textAlign: isRTL ? "right" : "left" },
            ]}
          >
            {eyebrow}
          </Text>
        ) : null}
        <Text
          style={[
            styles.title,
            { color: colors.text, textAlign: isRTL ? "right" : "left" },
          ]}
        >
          {title}
        </Text>
      </View>
      {action}
    </View>
  );
}

export function StatusPill({
  text,
  tone = "primary",
}: {
  text: string;
  tone?: "primary" | "mint" | "neutral";
}) {
  const colors = useSirajColors();
  const background =
    tone === "mint"
      ? colors.mintSoft
      : tone === "neutral"
        ? colors.elevated
        : colors.primarySoft;
  const foreground =
    tone === "mint"
      ? colors.mint
      : tone === "neutral"
        ? colors.muted
        : colors.primary;
  return (
    <Text
      style={[styles.pill, { backgroundColor: background, color: foreground }]}
    >
      {text}
    </Text>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: keyof typeof MaterialIcons.glyphMap;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  const colors = useSirajColors();
  return (
    <View
      style={[
        styles.empty,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <View style={[styles.emptyIcon, { backgroundColor: colors.primarySoft }]}>
        <MaterialIcons name={icon} size={26} color={colors.primary} />
      </View>
      <Text style={[styles.emptyTitle, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.emptyDescription, { color: colors.muted }]}>
        {description}
      </Text>
      {action ? <View style={styles.emptyAction}>{action}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  brandFrame: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  iconTap: {
    width: 42,
    height: 42,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    shadowColor: "#141933",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  sectionTitle: { alignItems: "center", gap: 12, marginBottom: 16, paddingTop: 6 },
  eyebrow: {
    fontFamily: SIRAJ_FONTS.bodyBold,
    fontSize: 11,
    letterSpacing: 0.6,
    marginBottom: 3,
  },
  title: {
    fontFamily: SIRAJ_FONTS.display,
    fontSize: 27,
    lineHeight: 36,
    letterSpacing: -0.3,
  },
  pill: {
    overflow: "hidden",
    alignSelf: "flex-start",
    borderRadius: SIRAJ_RADII.chip,
    paddingHorizontal: 11,
    paddingVertical: 5,
    fontSize: 11,
    fontFamily: SIRAJ_FONTS.bodyBold,
    includeFontPadding: false,
  },
  empty: {
    alignItems: "center",
    padding: 28,
    borderWidth: 1,
    borderRadius: SIRAJ_RADII.card,
    marginTop: 24,
  },
  emptyIcon: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  emptyTitle: {
    fontFamily: SIRAJ_FONTS.display,
    fontSize: 17,
    marginBottom: 6,
    textAlign: "center",
  },
  emptyDescription: {
    fontFamily: SIRAJ_FONTS.body,
    textAlign: "center",
    lineHeight: 21,
    fontSize: 13,
  },
  emptyAction: {
    width: "100%",
    marginTop: 18,
    gap: 9,
  },
});
