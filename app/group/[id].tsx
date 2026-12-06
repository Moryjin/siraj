import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

import { AppScreen, Avatar, IconTap, StatusPill } from "@/components/siraj";
import { useSiraj, useSirajColors } from "@/lib/siraj-store";

export default function GroupDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { state, isRTL } = useSiraj();
  const colors = useSirajColors();
  const group = state.groups.find((item) => item.id === id);
  if (!group) return null;
  const role =
    group.role === "owner" ? "المالك" : group.role === "admin" ? "مدير" : "عضو";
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
          معلومات المجتمع
        </Text>
        <IconTap
          icon="more-horiz"
          label="خيارات المجموعة"
          onPress={() => undefined}
          muted
        />
      </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={[styles.hero, { backgroundColor: group.color }]}>
          <Avatar name={group.name} color="rgba(255,255,255,0.22)" size={78} />
          <Text style={styles.groupName}>{group.name}</Text>
          <Text style={styles.description}>{group.description}</Text>
          <View style={styles.tags}>
            <StatusPill text={role} tone="mint" />
            <StatusPill
              text={`${group.memberCount.toLocaleString("ar-EG")} عضو`}
              tone="neutral"
            />
          </View>
        </View>
        <View
          style={[
            styles.capacity,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          <View
            style={[styles.capacityIcon, { backgroundColor: colors.elevated }]}
          >
            <MaterialIcons name="groups" size={22} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.capacityTitle,
                { color: colors.text, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              سعة المجموعة
            </Text>
            <Text
              style={[
                styles.capacityText,
                { color: colors.muted, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              {group.memberCount.toLocaleString("ar-EG")} عضو من حد أقصى ١٬٠٠٠
              عضو
            </Text>
            <View style={[styles.track, { backgroundColor: colors.border }]}>
              <View
                style={[
                  styles.value,
                  {
                    backgroundColor: colors.primary,
                    width: `${(group.memberCount / group.memberLimit) * 100}%`,
                  },
                ]}
              />
            </View>
          </View>
        </View>
        <Text
          style={[
            styles.sectionLabel,
            { color: colors.muted, textAlign: isRTL ? "right" : "left" },
          ]}
        >
          الأعضاء والصلاحيات
        </Text>
        <View
          style={[
            styles.permissions,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View
            style={[
              styles.permission,
              { flexDirection: isRTL ? "row-reverse" : "row" },
            ]}
          >
            <Avatar
              name={state.profile.name || "سراج"}
              uri={state.profile.avatarUri}
              size={38}
              color={colors.primary}
            />
            <View style={{ flex: 1 }}>
              <Text
                style={[
                  styles.personName,
                  { color: colors.text, textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {state.profile.name || "أنت"}
              </Text>
              <Text
                style={[
                  styles.personRole,
                  { color: colors.muted, textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {role} المجموعة
              </Text>
            </View>
            <StatusPill text={role} />
          </View>
          <View style={[styles.line, { backgroundColor: colors.border }]} />
          <View
            style={[
              styles.rule,
              { flexDirection: isRTL ? "row-reverse" : "row" },
            ]}
          >
            <MaterialIcons
              name={group.joinPolicy === "approval" ? "how-to-reg" : "public"}
              size={19}
              color={colors.primary}
            />
            <Text
              style={[
                styles.ruleText,
                { color: colors.text, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              {group.joinPolicy === "approval"
                ? "طلبات الانضمام تحتاج موافقة المديرين"
                : "المجتمع مفتوح عبر رابط الانضمام"}
            </Text>
          </View>
        </View>
        <Pressable
          onPress={() =>
            router.push({
              pathname: "/chat/[id]",
              params: { id: group.id },
            } as never)
          }
          style={({ pressed }) => [
            styles.openChat,
            { backgroundColor: colors.primary, opacity: pressed ? 0.82 : 1 },
          ]}
        >
          <MaterialIcons name="forum" size={20} color="#FFFFFF" />
          <Text style={styles.openChatText}>فتح محادثة المجتمع</Text>
        </Pressable>
      </ScrollView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  top: {
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 10,
  },
  title: { fontSize: 18, fontWeight: "900" },
  content: { paddingBottom: 35 },
  hero: { alignItems: "center", borderRadius: 26, padding: 24, marginTop: 22 },
  groupName: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "900",
    marginTop: 12,
  },
  description: {
    color: "#E8E8FF",
    fontSize: 12,
    lineHeight: 19,
    textAlign: "center",
    marginTop: 8,
  },
  tags: { flexDirection: "row", gap: 7, marginTop: 15 },
  capacity: {
    borderWidth: 1,
    borderRadius: 19,
    padding: 14,
    alignItems: "center",
    gap: 10,
    marginTop: 15,
  },
  capacityIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  capacityTitle: { fontSize: 13, fontWeight: "900" },
  capacityText: { fontSize: 11, marginTop: 4 },
  track: { height: 7, borderRadius: 5, overflow: "hidden", marginTop: 11 },
  value: { height: "100%", borderRadius: 5 },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 0.4,
    marginTop: 21,
    marginBottom: 8,
  },
  permissions: { borderWidth: 1, borderRadius: 19, overflow: "hidden" },
  permission: { alignItems: "center", gap: 10, padding: 13 },
  personName: { fontSize: 13, fontWeight: "900" },
  personRole: { fontSize: 11, marginTop: 3 },
  line: { height: StyleSheet.hairlineWidth, marginStart: 62 },
  rule: { alignItems: "center", padding: 14, gap: 10 },
  ruleText: { flex: 1, fontSize: 12, lineHeight: 18 },
  openChat: {
    height: 52,
    borderRadius: 16,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 20,
  },
  openChatText: { color: "#FFFFFF", fontSize: 14, fontWeight: "900" },
});
