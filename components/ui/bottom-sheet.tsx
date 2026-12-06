import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { type ReactNode } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SIRAJ_FONTS, SIRAJ_RADII } from "@/lib/design-tokens";
import { useSiraj, useSirajColors } from "@/lib/siraj-store";
import { SpringPressable } from "@/components/ui/spring-pressable";

export type BottomSheetAction = {
  id: string;
  label: string;
  subtitle?: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  tone?: "default" | "accent" | "danger";
  onPress: () => void;
};

type SirajBottomSheetProps = {
  visible: boolean;
  title?: string;
  subtitle?: string;
  onClose: () => void;
  actions?: BottomSheetAction[];
  children?: ReactNode;
};

export function SirajBottomSheet({
  visible,
  title,
  subtitle,
  onClose,
  actions = [],
  children,
}: SirajBottomSheetProps) {
  const colors = useSirajColors();
  const { isRTL } = useSiraj();
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="إغلاق القائمة"
          style={styles.backdrop}
          onPress={onClose}
        />
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              paddingBottom: Math.max(insets.bottom, 16) + 8,
            },
          ]}
        >
          <View style={[styles.handle, { backgroundColor: colors.border }]} />
          {title ? (
            <View style={styles.header}>
              <Text
                style={[
                  styles.title,
                  { color: colors.text, textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {title}
              </Text>
              {subtitle ? (
                <Text
                  numberOfLines={2}
                  style={[
                    styles.subtitle,
                    { color: colors.muted, textAlign: isRTL ? "right" : "left" },
                  ]}
                >
                  {subtitle}
                </Text>
              ) : null}
            </View>
          ) : null}

          {children}

          {actions.length > 0 ? (
            <View style={styles.actions}>
              {actions.map((action) => {
                const isDanger = action.tone === "danger";
                const isAccent = action.tone === "accent";
                const fg = isDanger
                  ? colors.danger
                  : isAccent
                    ? colors.primary
                    : colors.text;
                const iconBg = isDanger
                  ? colors.dangerSoft
                  : isAccent
                    ? colors.primarySoft
                    : colors.elevated;

                return (
                  <SpringPressable
                    key={action.id}
                    onPress={() => {
                      onClose();
                      action.onPress();
                    }}
                    style={[
                      styles.actionRow,
                      {
                        backgroundColor: colors.background,
                        borderColor: colors.border,
                        flexDirection: isRTL ? "row-reverse" : "row",
                      },
                    ]}
                  >
                    <View style={[styles.actionIcon, { backgroundColor: iconBg }]}>
                      <MaterialIcons name={action.icon} size={20} color={fg} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          styles.actionLabel,
                          { color: fg, textAlign: isRTL ? "right" : "left" },
                        ]}
                      >
                        {action.label}
                      </Text>
                      {action.subtitle ? (
                        <Text
                          style={[
                            styles.actionSub,
                            { color: colors.muted, textAlign: isRTL ? "right" : "left" },
                          ]}
                        >
                          {action.subtitle}
                        </Text>
                      ) : null}
                    </View>
                  </SpringPressable>
                );
              })}
            </View>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    direction: "ltr",
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(10, 14, 28, 0.56)",
  },
  sheet: {
    borderTopLeftRadius: SIRAJ_RADII.sheet,
    borderTopRightRadius: SIRAJ_RADII.sheet,
    borderTopWidth: 1,
    paddingHorizontal: 18,
    paddingTop: 10,
    shadowColor: "#000000",
    shadowOpacity: 0.22,
    shadowRadius: 24,
    elevation: 16,
  },
  handle: {
    width: 42,
    height: 4,
    borderRadius: 99,
    alignSelf: "center",
    marginBottom: 14,
  },
  header: {
    marginBottom: 14,
  },
  title: {
    fontFamily: SIRAJ_FONTS.display,
    fontSize: 18,
  },
  subtitle: {
    fontFamily: SIRAJ_FONTS.body,
    fontSize: 12,
    marginTop: 4,
    lineHeight: 18,
  },
  actions: {
    gap: 8,
  },
  actionRow: {
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  actionIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  actionLabel: {
    fontFamily: SIRAJ_FONTS.bodyBold,
    fontSize: 14,
  },
  actionSub: {
    fontFamily: SIRAJ_FONTS.body,
    fontSize: 11,
    marginTop: 2,
  },
});
