import "../global.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { FloatingChat } from "@/components/floating-chat";
import { SirajProvider } from "@/lib/siraj-store";
import { createTRPCClient, trpc } from "@/lib/trpc";

export default function RootLayout() {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
      }),
  );
  const [trpcClient] = useState(() => createTRPCClient());
  return (
    <SafeAreaProvider>
      <trpc.Provider client={trpcClient} queryClient={queryClient}>
        <QueryClientProvider client={queryClient}>
          <SirajProvider>
            <StatusBar style="auto" />
            <View style={{ flex: 1 }}>
              <Stack screenOptions={{ headerShown: false, animation: "fade" }}>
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
  );
}
