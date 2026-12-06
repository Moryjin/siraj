import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { type ReactNode } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useSiraj, useSirajColors } from "@/lib/siraj-store";

export function AppScreen({
  children,
  padded = true,
}: {
  children: ReactNode;
  padded?: boolean;
}) {
  const colors = useSirajColors();
  const { isRTL } = useSiraj();
  return (
    <SafeAreaView
      style={[
        styles.screen,
        {
          backgroundColor: colors.background,
          paddingHorizontal: padded ? 20 : 0,
          direction: isRTL ? "rtl" : "ltr",
        },
      ]}
      edges={["top", "left", "right"]}
    >
      {children}
    </SafeAreaView>
  );
}

export function BrandMark({ size = 44 }: { size?: number }) {
  return (
    <Image
      source={require("@/assets/images/icon.png")}
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.28,
        borderWidth: 1,
        borderColor: "rgba(91,92,226,0.16)",
      }}
    />
  );
}

export function Avatar({
  name,
  uri,
  color = "#5B5CE2",
  size = 48,
}: {
  name: string;
  uri?: string;
  color?: string;
  size?: number;
}) {
  if (uri)
    return (
      <Image
        source={{ uri }}
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
          borderWidth: 2,
          borderColor: "rgba(255,255,255,0.72)",
        }}
      />
    );
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 2,
        borderColor: "rgba(255,255,255,0.72)",
      }}
    >
      <Text
        style={{ color: "#FFFFFF", fontSize: size * 0.34, fontWeight: "800" }}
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
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconTap,
        {
          backgroundColor: muted ? colors.elevated : colors.surface,
          borderColor: colors.border,
          opacity: pressed ? 0.62 : 1,
          transform: [{ scale: pressed ? 0.96 : 1 }],
        },
      ]}
    >
      <MaterialIcons name={icon} size={21} color={colors.text} />
    </Pressable>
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
  const { isDark } = useSiraj();
  const background =
    tone === "mint"
      ? isDark
        ? "#153F39"
        : "#DDF8F1"
      : tone === "neutral"
        ? colors.elevated
        : isDark
          ? "#32326A"
          : "#ECEBFF";
  const foreground =
    tone === "mint"
      ? isDark
        ? "#79E7CE"
        : "#16866C"
      : tone === "neutral"
        ? colors.muted
        : isDark
          ? "#B6B7FF"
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
}: {
  icon: keyof typeof MaterialIcons.glyphMap;
  title: string;
  description: string;
}) {
  const colors = useSirajColors();
  return (
    <View
      style={[
        styles.empty,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <View style={[styles.emptyIcon, { backgroundColor: colors.elevated }]}>
        <MaterialIcons name={icon} size={26} color={colors.primary} />
      </View>
      <Text style={[styles.emptyTitle, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.emptyDescription, { color: colors.muted }]}>
        {description}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  iconTap: {
    width: 42,
    height: 42,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    shadowColor: "#25306B",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 1,
  },
  sectionTitle: { alignItems: "center", gap: 12, marginBottom: 16 },
  eyebrow: {
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 0.9,
    marginBottom: 4,
  },
  title: {
    fontSize: 28,
    lineHeight: 35,
    fontWeight: "900",
    letterSpacing: -0.35,
  },
  pill: {
    overflow: "hidden",
    alignSelf: "flex-start",
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 5,
    fontSize: 11,
    fontWeight: "900",
    includeFontPadding: false,
  },
  empty: {
    alignItems: "center",
    padding: 28,
    borderWidth: 1,
    borderRadius: 26,
    marginTop: 24,
    shadowColor: "#25306B",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 1,
  },
  emptyIcon: {
    width: 50,
    height: 50,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  emptyTitle: { fontSize: 17, fontWeight: "800", marginBottom: 6 },
  emptyDescription: { textAlign: "center", lineHeight: 20, fontSize: 13 },
});
