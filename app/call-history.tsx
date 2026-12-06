import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { FlatList, StyleSheet, Text, View } from "react-native";

import {
  AppScreen,
  Avatar,
  IconTap,
  SectionTitle,
  StatusPill,
} from "@/components/siraj";
import { CallLog, useSiraj, useSirajColors } from "@/lib/siraj-store";

function durationLabel(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${minutes}:${rest.toString().padStart(2, "0")}`;
}

function CallRow({ entry }: { entry: CallLog }) {
  const { state, isRTL } = useSiraj();
  const colors = useSirajColors();
  const chat = state.chats.find((item) => item.id === entry.chatId);
  const date = new Intl.DateTimeFormat(isRTL ? "ar" : "en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(entry.startedAtMs));
  const kindLabel = entry.kind === "video" ? "مكالمة فيديو" : "مكالمة صوتية";
  const completed = entry.outcome === "completed";
  return (
    <View
      style={[
        styles.row,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          flexDirection: isRTL ? "row-reverse" : "row",
        },
      ]}
    >
      <Avatar
        name={chat?.name || "مستخدم سراج"}
        color={chat?.avatarColor || colors.primary}
        size={45}
      />
      <View style={{ flex: 1 }}>
        <View
          style={[
            styles.nameLine,
            { flexDirection: isRTL ? "row-reverse" : "row" },
          ]}
        >
          <Text
            style={[
              styles.name,
              { color: colors.text, textAlign: isRTL ? "right" : "left" },
            ]}
          >
            {chat?.name || "مستخدم سراج"}
          </Text>
          <StatusPill
            text={completed ? "مكتملة" : "أُلغيت"}
            tone={completed ? "mint" : "neutral"}
          />
        </View>
        <View
          style={[
            styles.meta,
            { flexDirection: isRTL ? "row-reverse" : "row" },
          ]}
        >
          <MaterialIcons
            name={entry.kind === "video" ? "videocam" : "phone"}
            size={15}
            color={colors.primary}
          />
          <Text style={[styles.metaText, { color: colors.muted }]}>
            {kindLabel}
          </Text>
          <Text style={[styles.metaText, { color: colors.muted }]}>
            · {date}
          </Text>
        </View>
      </View>
      <View style={[styles.duration, { backgroundColor: colors.elevated }]}>
        <MaterialIcons name="schedule" size={14} color={colors.primary} />
        <Text style={[styles.durationText, { color: colors.text }]}>
          {durationLabel(entry.durationSeconds)}
        </Text>
      </View>
    </View>
  );
}

export default function CallHistoryScreen() {
  const router = useRouter();
  const { state, isRTL } = useSiraj();
  const colors = useSirajColors();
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
          سجل المكالمات
        </Text>
        <View style={{ width: 42 }} />
      </View>
      <FlatList
        data={state.callLogs}
        keyExtractor={(entry) => entry.id}
        renderItem={({ item }) => <CallRow entry={item} />}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View>
            <SectionTitle eyebrow="CALL HISTORY" title="المكالمات السابقة" />
            <View
              style={[
                styles.summary,
                {
                  backgroundColor: colors.elevated,
                  flexDirection: isRTL ? "row-reverse" : "row",
                },
              ]}
            >
              <MaterialIcons name="call" size={19} color={colors.primary} />
              <Text style={[styles.summaryText, { color: colors.muted }]}>
                يعرض هذا السجل المكالمات التي أنهيتها من سراج على هذا الجهاز.
              </Text>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View
            style={[
              styles.empty,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View
              style={[styles.emptyIcon, { backgroundColor: colors.elevated }]}
            >
              <MaterialIcons name="call" size={28} color={colors.primary} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              لا توجد مكالمات بعد
            </Text>
            <Text style={[styles.emptyText, { color: colors.muted }]}>
              ابدأ مكالمة صوتية أو مرئية من رأس أي محادثة، وستظهر تفاصيلها هنا
              بعد انتهائها.
            </Text>
          </View>
        }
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
  list: { paddingTop: 20, paddingBottom: 35 },
  summary: {
    borderRadius: 15,
    padding: 11,
    gap: 8,
    alignItems: "center",
    marginBottom: 14,
  },
  summaryText: { flex: 1, fontSize: 10, lineHeight: 15 },
  row: {
    alignItems: "center",
    gap: 10,
    padding: 13,
    borderWidth: 1,
    borderRadius: 19,
    marginBottom: 10,
  },
  nameLine: { alignItems: "center", gap: 6 },
  name: { fontSize: 13, fontWeight: "900" },
  meta: { alignItems: "center", gap: 4, marginTop: 5, flexWrap: "wrap" },
  metaText: { fontSize: 9, fontWeight: "700" },
  duration: {
    minWidth: 49,
    alignItems: "center",
    gap: 3,
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 6,
  },
  durationText: { fontSize: 10, fontWeight: "900" },
  empty: {
    alignItems: "center",
    padding: 27,
    borderWidth: 1,
    borderRadius: 23,
    marginTop: 24,
  },
  emptyIcon: {
    width: 53,
    height: 53,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  emptyTitle: { fontSize: 15, fontWeight: "900" },
  emptyText: {
    textAlign: "center",
    fontSize: 11,
    lineHeight: 17,
    marginTop: 6,
  },
});
