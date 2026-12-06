import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Tabs } from "expo-router";
import { Platform, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useSiraj, useSirajColors } from "@/lib/siraj-store";

export default function TabsLayout() {
  const colors = useSirajColors();
  const { t, isRTL } = useSiraj();
  const insets = useSafeAreaInsets();
  const bottomPadding = Platform.OS === "web" ? 10 : Math.max(insets.bottom, 9);
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: [
          styles.tabBar,
          {
            height: 58 + bottomPadding,
            paddingBottom: bottomPadding,
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            direction: isRTL ? "rtl" : "ltr",
          },
        ],
        tabBarLabelStyle: [
          styles.tabLabel,
          { writingDirection: isRTL ? "rtl" : "ltr" },
        ],
        tabBarItemStyle: { direction: isRTL ? "rtl" : "ltr" },
        tabBarIcon: ({ color, focused }) => {
          const icon =
            route.name === "index"
              ? "chat-bubble"
              : route.name === "community"
                ? "groups"
                : route.name === "assistant"
                  ? "auto-awesome"
                  : route.name === "videos"
                    ? "video-library"
                    : "settings";
          return (
            <MaterialIcons name={icon} size={focused ? 24 : 22} color={color} />
          );
        },
      })}
    >
      <Tabs.Screen
        name="index"
        options={{ title: t("chats"), tabBarLabel: t("chats") }}
      />
      <Tabs.Screen
        name="community"
        options={{ title: t("groups"), tabBarLabel: t("groups") }}
      />
      <Tabs.Screen
        name="videos"
        options={{
          title: t("videos"),
          tabBarLabel: t("videos"),
          tabBarStyle: { display: "none" },
        }}
      />
      <Tabs.Screen name="assistant" options={{ href: null }} />
      <Tabs.Screen name="settings" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: { borderTopWidth: 1, paddingTop: 8, elevation: 0 },
  tabLabel: { fontSize: 10, fontWeight: "800", marginTop: 1 },
});
