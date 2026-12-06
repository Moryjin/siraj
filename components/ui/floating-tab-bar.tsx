import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import * as Haptics from "expo-haptics";
import { Platform, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SpringPressable } from "@/components/ui/spring-pressable";
import { SIRAJ_FONTS } from "@/lib/design-tokens";
import { useSiraj, useSirajColors } from "@/lib/siraj-store";

const VISIBLE_TABS = new Set(["index", "community", "videos", "settings"]);

function iconForRoute(routeName: string): keyof typeof MaterialIcons.glyphMap {
  switch (routeName) {
    case "index":
      return "forum";
    case "community":
      return "groups";
    case "videos":
      return "play-circle-outline";
    case "settings":
      return "tune";
    default:
      return "auto-awesome";
  }
}

export function FloatingTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const colors = useSirajColors();
  const { state: appState, isRTL } = useSiraj();
  const insets = useSafeAreaInsets();

  const currentRoute = state.routes[state.index];
  if (currentRoute?.name === "videos") {
    return null;
  }

  const unreadTotal = appState.chats
    .filter((chat) => !chat.hidden && !chat.muted)
    .reduce((sum, chat) => sum + chat.unread, 0);

  const visibleRoutes = state.routes.filter((route) => VISIBLE_TABS.has(route.name));
  const bottomMargin = Platform.OS === "web" ? 12 : Math.max(insets.bottom, 10);

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.wrapper,
        {
          backgroundColor: colors.background,
          paddingBottom: bottomMargin,
        },
      ]}
    >
      <View
        style={[
          styles.pill,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            flexDirection: isRTL ? "row-reverse" : "row",
          },
        ]}
      >
        {visibleRoutes.map((route) => {
          const { options } = descriptors[route.key];
          const focused = state.routes[state.index]?.key === route.key;
          const label =
            typeof options.tabBarLabel === "string"
              ? options.tabBarLabel
              : typeof options.title === "string"
                ? options.title
                : route.name;

          const onPress = () => {
            if (Platform.OS !== "web") {
              void Haptics.selectionAsync().catch(() => undefined);
            }
            const event = navigation.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };

          const showUnread = route.name === "index" && unreadTotal > 0;

          return (
            <View key={route.key} style={styles.tabSlot}>
              <SpringPressable
                accessibilityRole="tab"
                accessibilityState={{ selected: focused }}
                accessibilityLabel={label}
                onPress={onPress}
                haptic="none"
                scaleTo={0.95}
                style={[
                  styles.item,
                  {
                    backgroundColor: focused ? colors.primarySoft : "transparent",
                  },
                ]}
              >
                <View style={styles.iconWrap}>
                  <MaterialIcons
                    name={iconForRoute(route.name)}
                    size={22}
                    color={focused ? colors.primary : colors.muted}
                  />
                  {showUnread ? (
                    <View
                      style={[
                        styles.badge,
                        {
                          backgroundColor: colors.primary,
                          borderColor: colors.surface,
                        },
                      ]}
                    >
                      <Text style={[styles.badgeText, { color: colors.primaryInk }]}>
                        {unreadTotal > 99 ? "99+" : unreadTotal}
                      </Text>
                    </View>
                  ) : null}
                </View>
                <Text
                  numberOfLines={1}
                  style={[
                    styles.label,
                    {
                      color: focused ? colors.primary : colors.muted,
                      fontFamily: focused ? SIRAJ_FONTS.bodyBold : SIRAJ_FONTS.bodyMedium,
                    },
                  ]}
                >
                  {label}
                </Text>
              </SpringPressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    direction: "ltr",
    paddingHorizontal: 14,
    paddingTop: 6,
  },
  pill: {
    width: "100%",
    direction: "ltr",
    alignItems: "center",
    borderRadius: 24,
    borderWidth: 1,
    padding: 6,
    gap: 4,
    shadowColor: "#141933",
    shadowOpacity: 0.1,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  tabSlot: {
    flex: 1,
    flexBasis: 0,
    minWidth: 0,
  },
  item: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 18,
    gap: 3,
  },
  iconWrap: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 2,
    paddingHorizontal: 8,
  },
  badge: {
    position: "absolute",
    top: -3,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 99,
    borderWidth: 1.5,
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    fontSize: 9,
    fontFamily: SIRAJ_FONTS.bodyBold,
    includeFontPadding: false,
  },
  label: {
    fontSize: 10.5,
    includeFontPadding: false,
    textAlign: "center",
  },
});
