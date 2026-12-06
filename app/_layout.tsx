import "../global.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { FloatingChat } from "@/components/floating-chat";
import { SirajProvider, useSiraj } from "@/lib/siraj-store";
import { createTRPCClient, trpc } from "@/lib/trpc";

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

function SirajStatusBar() {
  const { isDark } = useSiraj();
  return <StatusBar style={isDark ? "light" : "dark"} />;
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    IBMPlexSansArabic_400Regular: require("../assets/fonts/IBMPlexSansArabic-Regular.ttf"),
    IBMPlexSansArabic_500Medium: require("../assets/fonts/IBMPlexSansArabic-Medium.ttf"),
    IBMPlexSansArabic_600SemiBold: require("../assets/fonts/IBMPlexSansArabic-SemiBold.ttf"),
    IBMPlexSansArabic_700Bold: require("../assets/fonts/IBMPlexSansArabic-Bold.ttf"),
    ReadexPro_600SemiBold: require("../assets/fonts/ReadexPro-SemiBold.ttf"),
    ReadexPro_700Bold: require("../assets/fonts/ReadexPro-Bold.ttf"),
  });

  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: 1, refetchOnWindowFocus: false },
        },
      }),
  );
  const [trpcClient] = useState(() => createTRPCClient());

  useEffect(() => {
    if (fontsLoaded || fontError) {
      void SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <trpc.Provider client={trpcClient} queryClient={queryClient}>
          <QueryClientProvider client={queryClient}>
            <SirajProvider>
              <SirajStatusBar />
              <View style={{ flex: 1, direction: "ltr" }}>
                <Stack
                  screenOptions={{ headerShown: false, animation: "fade" }}
                >
                  <Stack.Screen name="index" />
                  <Stack.Screen name="welcome" />
                  <Stack.Screen
                    name="account"
                    options={{ animation: "slide_from_right" }}
                  />
                  <Stack.Screen name="(tabs)" />
                  <Stack.Screen
                    name="chat/[id]"
                    options={{ animation: "slide_from_right" }}
                  />
                  <Stack.Screen
                    name="call"
                    options={{
                      presentation: "fullScreenModal",
                      animation: "fade",
                    }}
                  />
                  <Stack.Screen
                    name="call-history"
                    options={{ animation: "slide_from_right" }}
                  />
                  <Stack.Screen
                    name="media"
                    options={{
                      presentation: "modal",
                      animation: "slide_from_bottom",
                    }}
                  />
                  <Stack.Screen
                    name="privacy"
                    options={{ animation: "slide_from_right" }}
                  />
                  <Stack.Screen
                    name="hidden-chats"
                    options={{ animation: "slide_from_bottom" }}
                  />
                  <Stack.Screen
                    name="add-friend"
                    options={{
                      presentation: "modal",
                      animation: "slide_from_bottom",
                    }}
                  />
                  <Stack.Screen
                    name="create-group"
                    options={{
                      presentation: "modal",
                      animation: "slide_from_bottom",
                    }}
                  />
                  <Stack.Screen
                    name="create-post"
                    options={{
                      presentation: "modal",
                      animation: "slide_from_bottom",
                    }}
                  />
                  <Stack.Screen
                    name="create-status"
                    options={{
                      presentation: "modal",
                      animation: "slide_from_bottom",
                    }}
                  />
                  <Stack.Screen
                    name="social-preferences"
                    options={{ animation: "slide_from_right" }}
                  />
                  <Stack.Screen
                    name="admin"
                    options={{ animation: "slide_from_right" }}
                  />
                  <Stack.Screen
                    name="profile"
                    options={{ animation: "slide_from_right" }}
                  />
                  <Stack.Screen
                    name="appearance"
                    options={{ animation: "slide_from_right" }}
                  />
                  <Stack.Screen
                    name="browser"
                    options={{
                      presentation: "fullScreenModal",
                      animation: "fade",
                    }}
                  />
                  <Stack.Screen name="website" options={{ animation: "fade" }} />
                  <Stack.Screen
                    name="group/[id]"
                    options={{ animation: "slide_from_right" }}
                  />
                  <Stack.Screen
                    name="ai-settings"
                    options={{ animation: "slide_from_right" }}
                  />
                  <Stack.Screen
                    name="language"
                    options={{ animation: "slide_from_right" }}
                  />
                  <Stack.Screen
                    name="chat-folders"
                    options={{ animation: "slide_from_right" }}
                  />
                  <Stack.Screen
                    name="saved-messages"
                    options={{ animation: "slide_from_right" }}
                  />
                  <Stack.Screen
                    name="scheduled-items"
                    options={{ animation: "slide_from_right" }}
                  />
                  <Stack.Screen
                    name="data-devices"
                    options={{ animation: "slide_from_right" }}
                  />
                  <Stack.Screen
                    name="terms"
                    options={{ animation: "slide_from_right" }}
                  />
                  <Stack.Screen
                    name="local-network"
                    options={{ animation: "slide_from_right" }}
                  />
                  <Stack.Screen
                    name="bluetooth-chat"
                    options={{ animation: "slide_from_right" }}
                  />
                </Stack>
                <FloatingChat />
              </View>
            </SirajProvider>
          </QueryClientProvider>
        </trpc.Provider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
