import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { AppScreen, Avatar, EmptyState, IconTap, StatusPill } from "@/components/siraj";
import { SirajBottomSheet } from "@/components/ui/bottom-sheet";
import { SpringPressable } from "@/components/ui/spring-pressable";
import { SIRAJ_FONTS, SIRAJ_RADII } from "@/lib/design-tokens";
import { type Chat, useSiraj, useSirajColors } from "@/lib/siraj-store";
import { isSupabaseConfigured } from "@/lib/supabase";

function ChatRow({
  chat,
  onLongPress,
}: {
  chat: Chat;
  onLongPress: (chat: Chat) => void;
}) {
  const router = useRouter();
  const colors = useSirajColors();
  const { isRTL } = useSiraj();

  return (
    <SpringPressable
      onPress={() =>
        router.push({
          pathname: "/chat/[id]",
          params: { id: chat.id },
        } as never)
      }
      onLongPress={() => onLongPress(chat)}
      style={[
        styles.chatRow,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          flexDirection: isRTL ? "row-reverse" : "row",
        },
      ]}
    >
      <Avatar name={chat.name} color={chat.avatarColor} size={50} />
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
            <Text numberOfLines={1} style={[styles.chatName, { color: colors.text }]}>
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
            { flexDirection: isRTL ? "row-reverse" : "row", marginTop: 4 },
          ]}
        >
          <Text
            numberOfLines={1}
            style={[
              styles.preview,
              {
                color: chat.unread > 0 ? colors.text : colors.muted,
                fontFamily: chat.unread > 0 ? SIRAJ_FONTS.bodySemi : SIRAJ_FONTS.body,
                textAlign: isRTL ? "right" : "left",
              },
            ]}
          >
            {chat.lastMessage || "ابدأ المحادثة الآن"}
          </Text>
          {chat.unread > 0 ? (
            <View style={[styles.unread, { backgroundColor: colors.primary }]}>
              <Text style={[styles.unreadText, { color: colors.primaryInk }]}>
                {chat.unread}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    </SpringPressable>
  );
}

function AssistantShortcut() {
  const router = useRouter();
  const { isRTL } = useSiraj();
  const colors = useSirajColors();

  return (
    <SpringPressable
      accessibilityRole="button"
      accessibilityLabel="فتح مساعد سراج"
      onPress={() => router.push("/assistant" as never)}
      style={[
        styles.assistantCard,
        {
          backgroundColor: colors.nightCard,
          borderColor: colors.border,
          flexDirection: isRTL ? "row-reverse" : "row",
        },
      ]}
    >
      <View style={[styles.assistantMark, { backgroundColor: colors.primarySoft }]}>
        <MaterialIcons name="auto-awesome" size={21} color={colors.primary} />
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
              { color: colors.nightText, textAlign: isRTL ? "right" : "left" },
            ]}
          >
            مساعد سراج
          </Text>
          <View style={[styles.assistantLive, { backgroundColor: colors.mintSoft }]}>
            <View style={[styles.assistantDot, { backgroundColor: colors.mint }]} />
            <Text style={[styles.assistantLiveText, { color: colors.mint }]}>
              جاهز
            </Text>
          </View>
        </View>
        <Text
          numberOfLines={1}
          style={[
            styles.assistantSub,
            { color: colors.nightMuted, textAlign: isRTL ? "right" : "left" },
          ]}
        >
          صياغة رسالة أو تلخيص محادثة أو ترتيب فكرة بسرعة
        </Text>
      </View>
      <MaterialIcons
        name={isRTL ? "chevron-left" : "chevron-right"}
        size={22}
        color={colors.nightMuted}
      />
    </SpringPressable>
  );
}

export default function ChatsScreen() {
  const router = useRouter();
  const { state, t, isRTL, markChatUnread, setChatMuted } = useSiraj();
  const colors = useSirajColors();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "unread" | "muted">("all");
  const [sheetChat, setSheetChat] = useState<Chat | null>(null);

  const chats = useMemo(
    () =>
      state.chats.filter((chat) => {
        if (chat.hidden) return false;
        const matchesQuery = `${chat.name} ${chat.handle}`
          .toLowerCase()
          .includes(query.trim().toLowerCase());
        if (!matchesQuery) return false;
        if (filter === "unread") return chat.unread > 0;
        if (filter === "muted") return Boolean(chat.muted);
        return true;
      }),
    [filter, query, state.chats],
  );

  const quickShortcuts = [
    {
      id: "lan",
      label: "غرفة LAN",
      icon: "wifi-tethering" as const,
      route: "/local-network",
      accent: colors.mint,
    },
    {
      id: "bt",
      label: "بلوتوث",
      icon: "bluetooth" as const,
      route: "/bluetooth-chat",
      accent: colors.primary,
    },
    {
      id: "hidden",
      label: "المساحة الخاصة",
      icon: "lock-outline" as const,
      route: "/hidden-chats",
      accent: colors.text,
    },
    {
      id: "friend",
      label: "إضافة صديق",
      icon: "person-add-alt-1" as const,
      route: "/add-friend",
      accent: colors.primary,
    },
  ];

  return (
    <AppScreen padded={false}>
      <FlatList
        data={chats}
        keyExtractor={(chat) => chat.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <ChatRow chat={item} onLongPress={(chat) => setSheetChat(chat)} />
        )}
        ListEmptyComponent={
          <View style={{ paddingHorizontal: 18 }}>
            <EmptyState
              icon="forum"
              title="لا توجد محادثات مطابقة"
              description="جرّب إزالة الفلتر أو أضف صديقاً جديداً عبر معرّف سراج أو افتح غرفة LAN محلية."
            />
          </View>
        }
        ListHeaderComponent={
          <View style={styles.headerBlock}>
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
                    { color: colors.primary, textAlign: isRTL ? "right" : "left" },
                  ]}
                >
                  {isSupabaseConfigured ? "سراج · مزامنة فورية" : "سراج · مساحتك الخاصة"}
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
                  icon="account-circle"
                  label="الملف الشخصي"
                  onPress={() => router.push("/profile" as never)}
                />
              </View>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={[
                styles.quickStrip,
                { flexDirection: isRTL ? "row-reverse" : "row" },
              ]}
            >
              {quickShortcuts.map((item) => (
                <SpringPressable
                  key={item.id}
                  onPress={() => router.push(item.route as never)}
                  style={[
                    styles.quickChip,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      flexDirection: isRTL ? "row-reverse" : "row",
                    },
                  ]}
                >
                  <MaterialIcons name={item.icon} size={17} color={item.accent} />
                  <Text style={[styles.quickChipText, { color: colors.text }]}>
                    {item.label}
                  </Text>
                </SpringPressable>
              ))}
            </ScrollView>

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
              <MaterialIcons name="search" size={20} color={colors.muted} />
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
              {query ? (
                <Pressable onPress={() => setQuery("")} accessibilityLabel="مسح البحث">
                  <MaterialIcons name="close" size={18} color={colors.muted} />
                </Pressable>
              ) : null}
            </View>

            <View
              style={[
                styles.filters,
                { flexDirection: isRTL ? "row-reverse" : "row" },
              ]}
            >
              {(["all", "unread", "muted"] as const).map((item) => {
                const active = filter === item;
                return (
                  <Pressable
                    key={item}
                    onPress={() => setFilter(item)}
                    style={[
                      styles.filterChip,
                      {
                        backgroundColor: active ? colors.primary : colors.elevated,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterText,
                        { color: active ? colors.primaryInk : colors.muted },
                      ]}
                    >
                      {item === "all"
                        ? "الكل"
                        : item === "unread"
                          ? "غير المقروءة"
                          : "المكتومة"}
                    </Text>
                  </Pressable>
                );
              })}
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
      />

      <SpringPressable
        accessibilityRole="button"
        accessibilityLabel={t("newMessage")}
        onPress={() => router.push("/add-friend" as never)}
        haptic="medium"
        style={[styles.fab, { backgroundColor: colors.primary }]}
      >
        <MaterialIcons name="edit" size={23} color={colors.primaryInk} />
      </SpringPressable>

      <SirajBottomSheet
        visible={Boolean(sheetChat)}
        title={sheetChat?.name}
        subtitle={sheetChat?.handle}
        onClose={() => setSheetChat(null)}
        actions={
          sheetChat
            ? [
                {
                  id: "open",
                  label: "فتح المحادثة",
                  icon: "forum",
                  tone: "accent",
                  onPress: () =>
                    router.push({
                      pathname: "/chat/[id]",
                      params: { id: sheetChat.id },
                    } as never),
                },
                {
                  id: "mute",
                  label: sheetChat.muted ? "إلغاء الكتم" : "كتم الإشعارات",
                  icon: sheetChat.muted ? "volume-up" : "volume-off",
                  onPress: () => setChatMuted(sheetChat.id, !sheetChat.muted),
                },
                {
                  id: "unread",
                  label: "تعليم كغير مقروءة",
                  icon: "mark-email-unread",
                  onPress: () => markChatUnread(sheetChat.id),
                },
              ]
            : []
        }
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingBottom: 110,
  },
  headerBlock: {
    paddingHorizontal: 18,
    paddingTop: 10,
  },
  header: {
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  kicker: {
    fontFamily: SIRAJ_FONTS.bodyBold,
    fontSize: 11,
    letterSpacing: 0.4,
  },
  heading: {
    fontFamily: SIRAJ_FONTS.display,
    fontSize: 30,
    lineHeight: 38,
  },
  headerActions: {
    gap: 8,
  },
  quickStrip: {
    gap: 8,
    paddingBottom: 14,
  },
  quickChip: {
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 14,
    borderWidth: 1,
  },
  quickChipText: {
    fontFamily: SIRAJ_FONTS.bodySemi,
    fontSize: 12,
  },
  assistantCard: {
    alignItems: "center",
    gap: 12,
    padding: 15,
    borderRadius: SIRAJ_RADII.card,
    borderWidth: 1,
    marginBottom: 14,
  },
  assistantMark: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  assistantTitleLine: {
    alignItems: "center",
    gap: 8,
  },
  assistantTitle: {
    fontFamily: SIRAJ_FONTS.displaySemi,
    fontSize: 15,
  },
  assistantLive: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 99,
  },
  assistantDot: {
    width: 6,
    height: 6,
    borderRadius: 99,
  },
  assistantLiveText: {
    fontFamily: SIRAJ_FONTS.bodyBold,
    fontSize: 10,
  },
  assistantSub: {
    fontFamily: SIRAJ_FONTS.body,
    fontSize: 12,
    marginTop: 3,
  },
  search: {
    height: 48,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontFamily: SIRAJ_FONTS.body,
    fontSize: 14,
  },
  filters: {
    gap: 8,
    marginBottom: 16,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 99,
  },
  filterText: {
    fontFamily: SIRAJ_FONTS.bodyBold,
    fontSize: 12,
  },
  subHeader: {
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  subHeaderTitle: {
    fontFamily: SIRAJ_FONTS.displaySemi,
    fontSize: 15,
  },
  chatRow: {
    marginHorizontal: 18,
    marginBottom: 9,
    padding: 13,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    gap: 12,
  },
  chatInfo: {
    flex: 1,
  },
  rowTop: {
    width: "100%",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  nameLine: {
    alignItems: "center",
    gap: 5,
    flexShrink: 1,
  },
  chatName: {
    fontFamily: SIRAJ_FONTS.displaySemi,
    fontSize: 15,
  },
  timeLine: {
    alignItems: "center",
    gap: 4,
  },
  time: {
    fontFamily: SIRAJ_FONTS.bodyMedium,
    fontSize: 11,
  },
  preview: {
    flex: 1,
    fontSize: 13,
  },
  unread: {
    minWidth: 22,
    height: 22,
    borderRadius: 99,
    paddingHorizontal: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  unreadText: {
    fontFamily: SIRAJ_FONTS.bodyBold,
    fontSize: 11,
    includeFontPadding: false,
  },
  fab: {
    position: "absolute",
    bottom: 20,
    left: 20,
    width: 56,
    height: 56,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#141933",
    shadowOpacity: 0.24,
    shadowRadius: 16,
    elevation: 8,
  },
});
