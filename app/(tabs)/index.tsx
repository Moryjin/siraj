import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";

import { AppScreen, Avatar, IconTap, StatusPill } from "@/components/siraj";
import { Chat, useSiraj, useSirajColors } from "@/lib/siraj-store";

function ChatRow({ chat }: { chat: Chat }) {
  const router = useRouter();
  const colors = useSirajColors();
  const { isRTL, markChatUnread, setChatMuted } = useSiraj();
  const quickActions = () =>
    Alert.alert(chat.name, "إجراءات المحادثة", [
      {
        text: chat.muted ? "إلغاء الكتم" : "كتم",
        onPress: () => setChatMuted(chat.id, !chat.muted),
      },
      { text: "تعليم كغير مقروء", onPress: () => markChatUnread(chat.id) },
      { text: "إلغاء", style: "cancel" },
    ]);
  return (
    <Pressable
      onPress={() =>
        router.push({
          pathname: "/chat/[id]",
          params: { id: chat.id },
        } as never)
      }
      onLongPress={quickActions}
      style={({ pressed }) => [
        styles.chatRow,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          opacity: pressed ? 0.72 : 1,
          transform: [{ scale: pressed ? 0.985 : 1 }],
        },
      ]}
    >
      <Avatar name={chat.name} color={chat.avatarColor} />
      <View
        style={[
          styles.chatInfo,
          { alignItems: isRTL ? "flex-end" : "flex-start" },
        ]}
      >
        <View
          style={[
            styles.rowTop,
            { flexDirection: isRTL ? "row-reverse" : "row" },
          ]}
        >
          <View
            style={[
              styles.nameLine,
              { flexDirection: isRTL ? "row-reverse" : "row" },
            ]}
          >
            <Text style={[styles.chatName, { color: colors.text }]}>
              {chat.name}
            </Text>
            {chat.verified ? (
              <MaterialIcons name="verified" size={15} color={colors.primary} />
            ) : null}
          </View>
          <View
            style={[
              styles.timeLine,
              { flexDirection: isRTL ? "row-reverse" : "row" },
            ]}
          >
            {chat.muted ? (
              <MaterialIcons name="volume-off" size={14} color={colors.muted} />
            ) : null}
            <Text style={[styles.time, { color: colors.muted }]}>
              {chat.updatedAt}
            </Text>
          </View>
        </View>
        <View
          style={[
            styles.rowTop,
            { flexDirection: isRTL ? "row-reverse" : "row" },
          ]}
        >
          <Text
            numberOfLines={1}
            style={[
              styles.preview,
              { color: colors.muted, textAlign: isRTL ? "right" : "left" },
            ]}
          >
            {chat.lastMessage}
          </Text>
          {chat.unread > 0 ? (
            <View style={[styles.unread, { backgroundColor: colors.primary }]}>
              <Text style={styles.unreadText}>{chat.unread}</Text>
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

function AssistantShortcut() {
  const router = useRouter();
  const { isRTL } = useSiraj();
  const colors = useSirajColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="فتح مساعد سراج"
      onPress={() => router.push("/assistant" as never)}
      style={({ pressed }) => [
        styles.assistantCard,
        {
          backgroundColor: colors.primary,
          opacity: pressed ? 0.84 : 1,
          flexDirection: isRTL ? "row-reverse" : "row",
        },
      ]}
    >
      <View style={styles.assistantMark}>
        <MaterialIcons name="auto-awesome" size={20} color={colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <View
          style={[
            styles.assistantTitleLine,
            { flexDirection: isRTL ? "row-reverse" : "row" },
          ]}
        >
          <Text
            style={[
              styles.assistantTitle,
              { textAlign: isRTL ? "right" : "left" },
            ]}
          >
            مساعد سراج
          </Text>
          <View style={styles.assistantLive}>
            <View style={styles.assistantDot} />
            <Text style={styles.assistantLiveText}>جاهز</Text>
          </View>
        </View>
        <Text
          style={[styles.assistantSub, { textAlign: isRTL ? "right" : "left" }]}
        >
          صياغة رسالة أو تلخيص محادثة أو ترتيب فكرة بسرعة
        </Text>
      </View>
      <MaterialIcons
        name={isRTL ? "chevron-left" : "chevron-right"}
        size={24}
        color="#FFFFFF"
      />
    </Pressable>
  );
}

export default function ChatsScreen() {
  const router = useRouter();
  const { state, t, isRTL } = useSiraj();
  const colors = useSirajColors();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "unread" | "muted">("all");
  const chats = useMemo(
    () =>
      state.chats.filter(
        (chat) =>
          !chat.hidden &&
          `${chat.name} ${chat.handle}`
            .toLowerCase()
            .includes(query.toLowerCase()) &&
          (filter === "all" || filter === "unread"
            ? chat.unread > 0
            : Boolean(chat.muted)),
      ),
    [filter, query, state.chats],
  );
  return (
    <AppScreen padded={false}>
      <FlatList
        data={chats}
        keyExtractor={(chat) => chat.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => <ChatRow chat={item} />}
        ListHeaderComponent={
          <View>
            <View
              style={[
                styles.header,
                { flexDirection: isRTL ? "row-reverse" : "row" },
              ]}
            >
              <View>
                <Text
                  style={[
                    styles.kicker,
                    {
                      color: colors.primary,
                      textAlign: isRTL ? "right" : "left",
                    },
                  ]}
                >
                  مساحتك الخاصة
                </Text>
                <Text
                  style={[
                    styles.heading,
                    { color: colors.text, textAlign: isRTL ? "right" : "left" },
                  ]}
                >
                  {t("chats")}
                </Text>
              </View>
              <View
                style={[
                  styles.headerActions,
                  { flexDirection: isRTL ? "row-reverse" : "row" },
                ]}
              >
                <IconTap
                  icon="bookmark-border"
                  label="الرسائل المحفوظة"
                  onPress={() => router.push("/saved-messages" as never)}
                />
                <IconTap
                  icon="person-add-alt-1"
                  label={t("addFriend")}
                  onPress={() => router.push("/add-friend" as never)}
                />
                <IconTap
                  icon="account-circle"
                  label="الملف الشخصي"
                  onPress={() => router.push("/profile" as never)}
                />
              </View>
            </View>
            <Pressable
              onPress={() => router.push("/add-friend" as never)}
              style={({ pressed }) => [
                styles.friendBanner,
                {
                  backgroundColor: colors.elevated,
                  opacity: pressed ? 0.75 : 1,
                  flexDirection: isRTL ? "row-reverse" : "row",
                },
              ]}
            >
              <View
                style={[styles.friendIcon, { backgroundColor: colors.primary }]}
              >
                <MaterialIcons
                  name="alternate-email"
                  size={18}
                  color="#FFFFFF"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.friendTitle,
                    { color: colors.text, textAlign: isRTL ? "right" : "left" },
                  ]}
                >
                  أضف صديقاً عبر معرّف سراج
                </Text>
                <Text
                  style={[
                    styles.friendSub,
                    {
                      color: colors.muted,
                      textAlign: isRTL ? "right" : "left",
                    },
                  ]}
                >
                  شارك معرّفك أو ابحث بالمعرّف
                </Text>
              </View>
              <MaterialIcons
                name={isRTL ? "chevron-left" : "chevron-right"}
                size={22}
                color={colors.muted}
              />
            </Pressable>
            <AssistantShortcut />
            <View
              style={[
                styles.search,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  flexDirection: isRTL ? "row-reverse" : "row",
                },
              ]}
            >
              <MaterialIcons name="search" size={21} color={colors.muted} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder={t("search")}
                placeholderTextColor={colors.muted}
                style={[
                  styles.searchInput,
                  { color: colors.text, textAlign: isRTL ? "right" : "left" },
                ]}
              />
            </View>
            <View
              style={[
                styles.filters,
                { flexDirection: isRTL ? "row-reverse" : "row" },
              ]}
            >
              {(["all", "unread", "muted"] as const).map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setFilter(item)}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor:
                        filter === item ? colors.primary : colors.elevated,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.filterText,
                      { color: filter === item ? "#FFFFFF" : colors.muted },
                    ]}
                  >
                    {item === "all"
                      ? "الكل"
                      : item === "unread"
                        ? "غير المقروءة"
                        : "المكتومة"}
                  </Text>
                </Pressable>
              ))}
            </View>
            <View
              style={[
                styles.subHeader,
                { flexDirection: isRTL ? "row-reverse" : "row" },
              ]}
            >
              <Text style={[styles.subHeaderTitle, { color: colors.text }]}>
                {query ? "نتائج البحث" : "أحدث المحادثات"}
              </Text>
              <StatusPill text={`${chats.length} نشطة`} tone="mint" />
            </View>
          </View>
        }
        ItemSeparatorComponent={() => (
          <View
            style={[styles.separator, { backgroundColor: colors.border }]}
          />
        )}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("newMessage")}
        onPress={() => router.push("/add-friend" as never)}
        style={({ pressed }) => [
          styles.fab,
          {
            backgroundColor: colors.primary,
            opacity: pressed ? 0.82 : 1,
            transform: [{ scale: pressed ? 0.96 : 1 }],
          },
        ]}
      >
        <MaterialIcons name="edit" size={24} color="#FFFFFF" />
      </Pressable>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  listContent: { paddingHorizontal: 18, paddingBottom: 110 },
  header: {
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 8,
    marginBottom: 16,
  },
  kicker: {
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 0.7,
    marginBottom: 3,
  },
  heading: { fontSize: 29, fontWeight: "900", letterSpacing: -0.4 },
  headerActions: { gap: 9 },
  friendBanner: {
    borderRadius: 19,
    padding: 13,
    alignItems: "center",
    gap: 11,
    marginBottom: 10,
  },
  friendIcon: {
    width: 36,
    height: 36,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  friendTitle: { fontSize: 13, fontWeight: "900" },
  friendSub: { marginTop: 3, fontSize: 11 },
  assistantCard: {
    borderRadius: 19,
    padding: 13,
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
    shadowColor: "#24246E",
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 2,
  },
  assistantMark: {
    width: 38,
    height: 38,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
  assistantTitleLine: { alignItems: "center", gap: 7 },
  assistantTitle: { color: "#FFFFFF", fontSize: 13, fontWeight: "900" },
  assistantLive: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 99,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  assistantDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#BDEFE1",
  },
  assistantLiveText: { color: "#FFFFFF", fontSize: 8, fontWeight: "900" },
  assistantSub: {
    color: "#E5E5FF",
    fontSize: 10,
    lineHeight: 15,
    marginTop: 3,
  },
  search: {
    height: 48,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: "center",
    paddingHorizontal: 13,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, height: "100%" },
  filters: { gap: 7, marginTop: 11 },
  filterChip: { borderRadius: 99, paddingHorizontal: 12, paddingVertical: 7 },
  filterText: { fontSize: 10, fontWeight: "900" },
  subHeader: {
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 19,
    marginBottom: 8,
  },
  subHeaderTitle: { fontSize: 16, fontWeight: "900" },
  chatRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderWidth: 1,
    borderRadius: 19,
    marginBottom: 8,
  },
  chatInfo: { flex: 1, gap: 5 },
  rowTop: {
    width: "100%",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  nameLine: { alignItems: "center", gap: 5, flex: 1 },
  chatName: { fontWeight: "900", fontSize: 15 },
  timeLine: { gap: 4, alignItems: "center" },
  time: { fontSize: 11, fontWeight: "600" },
  preview: { fontSize: 12, flex: 1 },
  unread: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 5,
  },
  unreadText: { color: "#FFFFFF", fontSize: 10, fontWeight: "900" },
  separator: { height: 0 },
  fab: {
    position: "absolute",
    bottom: 23,
    right: 22,
    width: 56,
    height: 56,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#1D1E76",
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
});
