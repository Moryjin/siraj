import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";

import { AppScreen, Avatar, IconTap } from "@/components/siraj";
import { useSiraj, useSirajColors } from "@/lib/siraj-store";

const folders = ["الكل", "غير المقروءة", "المكتومة"] as const;
export default function ChatFoldersScreen() {
  const router = useRouter();
  const { state, isRTL } = useSiraj();
  const colors = useSirajColors();
  const [selected, setSelected] = useState<(typeof folders)[number]>("الكل");
  const chats = useMemo(
    () =>
      selected === "غير المقروءة"
        ? state.chats.filter((chat) => !chat.hidden && chat.unread > 0)
        : selected === "المكتومة"
          ? state.chats.filter((chat) => !chat.hidden && chat.muted)
          : state.chats.filter((chat) => !chat.hidden),
    [selected, state.chats],
  );
  const savedCount = state.chats.reduce(
    (total, chat) =>
      total + chat.messages.filter((message) => message.saved).length,
    0,
  );
  return (
    <AppScreen>
      <View
        style={[styles.top, { flexDirection: isRTL ? "row-reverse" : "row" }]}
      >
        <IconTap
          icon={isRTL ? "arrow-forward" : "arrow-back"}
          label="رجوع"
          onPress={() => router.back()}
        />
        <Text style={[styles.title, { color: colors.text }]}>
          تنظيم المحادثات
        </Text>
        <Pressable onPress={() => router.push("/saved-messages" as never)}>
          <Text style={[styles.action, { color: colors.primary }]}>
            محفوظة {savedCount}
          </Text>
        </Pressable>
      </View>
      <Text
        style={[
          styles.sub,
          { color: colors.muted, textAlign: isRTL ? "right" : "left" },
        ]}
      >
        اختصر طريقك إلى المحادثات المهمة والرسائل المحفوظة.
      </Text>
      <View
        style={[
          styles.folderRow,
          { flexDirection: isRTL ? "row-reverse" : "row" },
        ]}
      >
        {folders.map((folder) => (
          <Pressable
            key={folder}
            onPress={() => setSelected(folder)}
            style={[
              styles.folder,
              {
                backgroundColor:
                  selected === folder ? colors.primary : colors.elevated,
              },
            ]}
          >
            <Text
              style={{
                color: selected === folder ? "#FFFFFF" : colors.text,
                fontSize: 12,
                fontWeight: "900",
              }}
            >
              {folder}
            </Text>
          </Pressable>
        ))}
      </View>
      <FlatList
        data={chats}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={[styles.empty, { backgroundColor: colors.elevated }]}>
            <MaterialIcons
              name="bookmark-border"
              size={25}
              color={colors.primary}
            />
            <Text style={[styles.emptyText, { color: colors.muted }]}>
              لا توجد محادثات في هذا المجلد.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() =>
              router.push({
                pathname: "/chat/[id]",
                params: { id: item.id },
              } as never)
            }
            style={[
              styles.chat,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                flexDirection: isRTL ? "row-reverse" : "row",
              },
            ]}
          >
            <Avatar name={item.name} color={item.avatarColor} size={44} />
            <View style={{ flex: 1 }}>
              <Text
                style={[
                  styles.name,
                  { color: colors.text, textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {item.name}
              </Text>
              <Text
                numberOfLines={1}
                style={[
                  styles.preview,
                  { color: colors.muted, textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {item.lastMessage}
              </Text>
            </View>
            {item.muted ? (
              <MaterialIcons name="volume-off" size={17} color={colors.muted} />
            ) : null}
            {item.unread ? (
              <View style={[styles.badge, { backgroundColor: colors.primary }]}>
                <Text style={styles.badgeText}>{item.unread}</Text>
              </View>
            ) : null}
          </Pressable>
        )}
      />
    </AppScreen>
  );
}
const styles = StyleSheet.create({
  top: {
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 10,
  },
  title: { fontSize: 18, fontWeight: "900" },
  action: { fontSize: 12, fontWeight: "900", padding: 10 },
  sub: { fontSize: 12, marginTop: 18 },
  folderRow: { gap: 8, marginTop: 14 },
  folder: { paddingHorizontal: 13, paddingVertical: 9, borderRadius: 13 },
  list: { paddingTop: 15, gap: 9, paddingBottom: 30 },
  chat: {
    alignItems: "center",
    gap: 11,
    padding: 12,
    borderRadius: 18,
    borderWidth: 1,
  },
  name: { fontSize: 13, fontWeight: "900" },
  preview: { fontSize: 11, marginTop: 4 },
  badge: {
    minWidth: 21,
    height: 21,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 5,
  },
  badgeText: { color: "#FFFFFF", fontSize: 10, fontWeight: "900" },
  empty: { alignItems: "center", borderRadius: 18, padding: 28, gap: 9 },
  emptyText: { fontSize: 12 },
});
