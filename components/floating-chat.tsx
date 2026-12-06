import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { usePathname, useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Avatar } from "@/components/siraj";
import { useSiraj, useSirajColors } from "@/lib/siraj-store";

export function FloatingChat() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { state, setFloatingChat, isRTL } = useSiraj();
  const colors = useSirajColors();
  const chat = state.chats.find((item) => item.id === state.floatingChatId);

  if (!chat || pathname.startsWith("/chat/")) return null;

  const open = () => {
    setFloatingChat(undefined);
    router.push({ pathname: "/chat/[id]", params: { id: chat.id } } as never);
  };

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.wrap,
        {
          bottom: Math.max(insets.bottom + 78, 96),
          alignItems: isRTL ? "flex-start" : "flex-end",
        },
      ]}
    >
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            flexDirection: isRTL ? "row-reverse" : "row",
          },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`فتح محادثة ${chat.name}`}
          onPress={open}
          style={[
            styles.open,
            { flexDirection: isRTL ? "row-reverse" : "row" },
          ]}
        >
          <View>
            <Avatar name={chat.name} color={chat.avatarColor} size={42} />
            <View style={[styles.dot, { borderColor: colors.surface }]} />
          </View>
          <View style={{ flexShrink: 1 }}>
            <Text
              numberOfLines={1}
              style={[
                styles.name,
                { color: colors.text, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              {chat.name}
            </Text>
            <Text
              numberOfLines={1}
              style={[
                styles.preview,
                { color: colors.muted, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              {chat.lastMessage || "متابعة سريعة"}
            </Text>
          </View>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="إغلاق النافذة العائمة"
          onPress={() => setFloatingChat(undefined)}
          style={({ pressed }) => [
            styles.close,
            { backgroundColor: colors.elevated, opacity: pressed ? 0.65 : 1 },
          ]}
        >
          <MaterialIcons name="close" size={16} color={colors.muted} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: 18, right: 18, zIndex: 50 },
  card: {
    maxWidth: 276,
    borderWidth: 1,
    borderRadius: 21,
    padding: 7,
    alignItems: "center",
    gap: 7,
    shadowColor: "#172033",
    shadowOpacity: 0.16,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 7 },
    elevation: 7,
  },
  open: { flex: 1, alignItems: "center", gap: 9, minWidth: 0 },
  dot: {
    position: "absolute",
    bottom: -1,
    right: -1,
    width: 12,
    height: 12,
    borderRadius: 7,
    backgroundColor: "#37C89D",
    borderWidth: 2,
  },
  name: { fontSize: 12, fontWeight: "900" },
  preview: { fontSize: 10, marginTop: 2 },
  close: {
    width: 30,
    height: 30,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
});
