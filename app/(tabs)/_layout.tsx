import { Tabs } from "expo-router";

import { FloatingTabBar } from "@/components/ui/floating-tab-bar";
import { useSiraj } from "@/lib/siraj-store";

export default function TabsLayout() {
  const { t } = useSiraj();

  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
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
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{ title: t("settings"), tabBarLabel: t("settings") }}
      />
      <Tabs.Screen name="assistant" options={{ href: null }} />
    </Tabs>
  );
}
