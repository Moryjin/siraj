import MaterialIcons from "@expo/vector-icons/MaterialIcons";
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
import { useMemo, useState } from "react";

import {
  AppScreen,
  Avatar,
  EmptyState,
  IconTap,
  SectionTitle,
  StatusPill,
} from "@/components/siraj";
import { useSiraj, useSirajColors } from "@/lib/siraj-store";

type QueueItem = {
  id: string;
  kind: "post" | "message";
  scheduledAt: number;
  title: string;
  subtitle: string;
  chatId?: string;
};

export default function ScheduledItemsScreen() {
  const router = useRouter();
  const { state, scheduleMessage, cancelScheduledItem, isRTL } = useSiraj();
  const colors = useSirajColors();
  const [chatId, setChatId] = useState(state.chats[0]?.id ?? "");
  const [text, setText] = useState("");
  const [scheduledAt, setScheduledAt] = useState(Date.now() + 60 * 60 * 1000);
  const items = useMemo<QueueItem[]>(
    () =>
      [
        ...state.scheduledPosts.map((item) => ({
          id: item.id,
          kind: "post" as const,
          scheduledAt: item.scheduledAt,
          title: item.text || "منشور بصورة",
          subtitle: "منشور مجدول",
        })),
        ...state.scheduledMessages.map((item) => ({
          id: item.id,
          kind: "message" as const,
          scheduledAt: item.scheduledAt,
          title: item.text || "رسالة وسائط",
          subtitle:
            state.chats.find((chat) => chat.id === item.chatId)?.name ??
            "محادثة",
          chatId: item.chatId,
        })),
      ].sort((left, right) => left.scheduledAt - right.scheduledAt),
    [state.chats, state.scheduledMessages, state.scheduledPosts],
  );
  const chooseTime = () =>
    Alert.alert("وقت الإرسال", "تعمل الجدولة محلياً عندما يكون سراج مفتوحاً.", [
      {
        text: "بعد ساعة",
        onPress: () => setScheduledAt(Date.now() + 60 * 60 * 1000),
      },
      {
        text: "غداً صباحاً",
        onPress: () => {
          const next = new Date();
          next.setDate(next.getDate() + 1);
          next.setHours(9, 0, 0, 0);
          setScheduledAt(next.getTime());
        },
      },
      { text: "إلغاء", style: "cancel" },
    ]);
  const schedule = () => {
    if (!chatId || !scheduleMessage(chatId, { text }, scheduledAt)) {
      Alert.alert(
        "تعذر الجدولة",
        "اختر محادثة واكتب رسالة وحدد وقتاً مستقبلياً.",
      );
      return;
    }
    setText("");
  };
  const formatTime = (value: number) =>
    new Date(value).toLocaleString("ar-EG", {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  return (
    <AppScreen>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            <View
              style={[
                styles.top,
                { flexDirection: isRTL ? "row-reverse" : "row" },
              ]}
            >
              <IconTap
                icon={isRTL ? "arrow-forward" : "arrow-back"}
                label="رجوع"
                onPress={() => router.back()}
              />
              <SectionTitle eyebrow="SCHEDULE" title="المحتوى المجدول" />
            </View>
            <View
              style={[
                styles.compose,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View
                style={[
                  styles.composeHead,
                  { flexDirection: isRTL ? "row-reverse" : "row" },
                ]}
              >
                <View
                  style={[styles.composeIcon, { backgroundColor: "#ECEBFF" }]}
                >
                  <MaterialIcons
                    name="schedule-send"
                    size={20}
                    color={colors.primary}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.composeTitle,
                      {
                        color: colors.text,
                        textAlign: isRTL ? "right" : "left",
                      },
                    ]}
                  >
                    رسالة مجدولة
                  </Text>
                  <Text
                    style={[
                      styles.composeSub,
                      {
                        color: colors.muted,
                        textAlign: isRTL ? "right" : "left",
                      },
                    ]}
                  >
                    تُرسل عند فتح سراج ووصول الموعد
                  </Text>
                </View>
              </View>
              <View
                style={[
                  styles.chatChoices,
                  { flexDirection: isRTL ? "row-reverse" : "row" },
                ]}
              >
                {state.chats
                  .filter((chat) => !chat.hidden)
                  .slice(0, 4)
                  .map((chat) => (
                    <Pressable
                      key={chat.id}
                      onPress={() => setChatId(chat.id)}
                      style={[
                        styles.chatChoice,
                        {
                          backgroundColor:
                            chatId === chat.id ? "#ECEBFF" : colors.elevated,
                        },
                      ]}
                    >
                      <Avatar
                        name={chat.name}
                        color={chat.avatarColor}
                        size={26}
                      />
                      <Text
                        numberOfLines={1}
                        style={[
                          styles.choiceText,
                          {
                            color:
                              chatId === chat.id
                                ? colors.primary
                                : colors.muted,
                          },
                        ]}
                      >
                        {chat.name.split(" ")[0]}
                      </Text>
                    </Pressable>
                  ))}
              </View>
              <TextInput
                value={text}
                onChangeText={setText}
                placeholder="اكتب رسالة لتأجيلها"
                placeholderTextColor={colors.muted}
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.elevated,
                    color: colors.text,
                    textAlign: isRTL ? "right" : "left",
                  },
                ]}
              />
              <View
                style={[
                  styles.composeFoot,
                  { flexDirection: isRTL ? "row-reverse" : "row" },
                ]}
              >
                <Pressable
                  onPress={chooseTime}
                  style={[
                    styles.timeButton,
                    {
                      backgroundColor: colors.elevated,
                      flexDirection: isRTL ? "row-reverse" : "row",
                    },
                  ]}
                >
                  <MaterialIcons
                    name="schedule"
                    size={16}
                    color={colors.primary}
                  />
                  <Text style={[styles.timeText, { color: colors.text }]}>
                    {formatTime(scheduledAt)}
                  </Text>
                </Pressable>
                <Pressable
                  disabled={!text.trim() || !chatId}
                  onPress={schedule}
                  style={({ pressed }) => [
                    styles.scheduleButton,
                    {
                      backgroundColor: colors.primary,
                      opacity: !text.trim() || !chatId || pressed ? 0.55 : 1,
                    },
                  ]}
                >
                  <MaterialIcons name="send" size={17} color="#FFFFFF" />
                  <Text style={styles.scheduleButtonText}>جدولة</Text>
                </Pressable>
              </View>
            </View>
            <View
              style={[
                styles.queueTitle,
                { flexDirection: isRTL ? "row-reverse" : "row" },
              ]}
            >
              <Text style={[styles.queueText, { color: colors.text }]}>
                قائمة الانتظار
              </Text>
              <StatusPill text={`${items.length} عنصر`} tone="neutral" />
            </View>
          </>
        }
        ListEmptyComponent={
          <EmptyState
            icon="schedule"
            title="لا توجد عناصر مجدولة"
            description="أنشئ منشوراً مجدولاً من شاشة النشر أو أضف رسالة مؤجلة من الأعلى."
          />
        }
        renderItem={({ item }) => (
          <View
            style={[
              styles.item,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                flexDirection: isRTL ? "row-reverse" : "row",
              },
            ]}
          >
            <View
              style={[
                styles.itemIcon,
                {
                  backgroundColor: item.kind === "post" ? "#ECEBFF" : "#DDF8F1",
                },
              ]}
            >
              <MaterialIcons
                name={item.kind === "post" ? "edit" : "chat-bubble-outline"}
                size={19}
                color={item.kind === "post" ? colors.primary : "#16866C"}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                numberOfLines={1}
                style={[
                  styles.itemTitle,
                  { color: colors.text, textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {item.title}
              </Text>
              <Text
                style={[
                  styles.itemSub,
                  { color: colors.muted, textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {item.subtitle} · {formatTime(item.scheduledAt)}
              </Text>
            </View>
            <Pressable
              accessibilityLabel="إلغاء الجدولة"
              onPress={() => cancelScheduledItem(item.kind, item.id)}
              style={[styles.cancel, { backgroundColor: "#FFEDEE" }]}
            >
              <MaterialIcons name="close" size={18} color="#D85757" />
            </Pressable>
          </View>
        )}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  list: { paddingBottom: 28 },
  top: { alignItems: "flex-start", gap: 12, marginTop: 8 },
  compose: { borderWidth: 1, borderRadius: 21, padding: 13, marginBottom: 16 },
  composeHead: { alignItems: "center", gap: 9 },
  composeIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  composeTitle: { fontSize: 13, fontWeight: "900" },
  composeSub: { fontSize: 10, marginTop: 3 },
  chatChoices: { gap: 6, marginTop: 12 },
  chatChoice: {
    flex: 1,
    minWidth: 0,
    borderRadius: 12,
    paddingVertical: 7,
    alignItems: "center",
    gap: 3,
  },
  choiceText: { fontSize: 8, fontWeight: "900" },
  input: {
    minHeight: 48,
    borderRadius: 13,
    paddingHorizontal: 10,
    fontSize: 12,
    marginTop: 11,
  },
  composeFoot: {
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 10,
  },
  timeButton: {
    flex: 1,
    minHeight: 40,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingHorizontal: 7,
  },
  timeText: { fontSize: 9, fontWeight: "900" },
  scheduleButton: {
    minWidth: 83,
    minHeight: 40,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 4,
  },
  scheduleButtonText: { color: "#FFFFFF", fontSize: 10, fontWeight: "900" },
  queueTitle: {
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 9,
  },
  queueText: { fontSize: 14, fontWeight: "900" },
  item: {
    minHeight: 72,
    borderWidth: 1,
    borderRadius: 18,
    padding: 10,
    alignItems: "center",
    gap: 9,
    marginBottom: 9,
  },
  itemIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  itemTitle: { fontSize: 12, fontWeight: "900" },
  itemSub: { fontSize: 9, marginTop: 4 },
  cancel: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
});
