import { type ReactNode } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

import {
  AppScreen,
  Avatar,
  SectionTitle,
  StatusPill,
} from "@/components/siraj";
import { SIRAJ_FONTS } from "@/lib/design-tokens";
import { languageOptions, useSiraj, useSirajColors } from "@/lib/siraj-store";
import { showSirajTestNotification } from "@/lib/local-notifications";

type SettingRowProps = {
  icon: keyof typeof MaterialIcons.glyphMap;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  right?: ReactNode;
  danger?: boolean;
};
function SettingRow({
  icon,
  title,
  subtitle,
  onPress,
  right,
  danger = false,
}: SettingRowProps) {
  const colors = useSirajColors();
  const { isRTL } = useSiraj();
  const iconColor = danger ? "#D85757" : colors.primary;
  return (
    <Pressable
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          opacity: pressed && onPress ? 0.68 : 1,
          flexDirection: isRTL ? "row-reverse" : "row",
        },
      ]}
    >
      <View
        style={[
          styles.rowIcon,
          { backgroundColor: danger ? colors.dangerSoft : colors.elevated },
        ]}
      >
        <MaterialIcons name={icon} size={20} color={iconColor} />
      </View>
      <View style={{ flex: 1 }}>
        <Text
          style={[
            styles.rowTitle,
            {
              color: danger ? "#D85757" : colors.text,
              textAlign: isRTL ? "right" : "left",
            },
          ]}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text
            style={[
              styles.rowSub,
              { color: colors.muted, textAlign: isRTL ? "right" : "left" },
            ]}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right ??
        (onPress ? (
          <MaterialIcons
            name={isRTL ? "chevron-left" : "chevron-right"}
            size={22}
            color={colors.muted}
          />
        ) : null)}
    </Pressable>
  );
}
function Divider() {
  const colors = useSirajColors();
  const { isRTL } = useSiraj();
  return (
    <View
      style={[
        styles.line,
        {
          backgroundColor: colors.border,
          marginLeft: isRTL ? 0 : 63,
          marginRight: isRTL ? 63 : 0,
        },
      ]}
    />
  );
}
function GroupLabel({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  const colors = useSirajColors();
  const { isRTL } = useSiraj();
  return (
    <View style={styles.labelWrap}>
      <Text
        style={[
          styles.groupLabel,
          { color: colors.muted, textAlign: isRTL ? "right" : "left" },
        ]}
      >
        {title}
      </Text>
      {description ? (
        <Text
          style={[
            styles.groupDescription,
            { color: colors.muted, textAlign: isRTL ? "right" : "left" },
          ]}
        >
          {description}
        </Text>
      ) : null}
    </View>
  );
}

export default function SettingsScreen() {
  const router = useRouter();
  const { state, isDark, setTheme, setPreference, t, isRTL } = useSiraj();
  const colors = useSirajColors();
  const activeLanguage =
    languageOptions.find((language) => language.id === state.language)
      ?.nativeLabel ?? "العربية";
  const scheduledCount =
    state.scheduledPosts.length + state.scheduledMessages.length;
  const savedCount = state.chats.reduce(
    (total, chat) =>
      total + chat.messages.filter((message) => message.saved).length,
    0,
  );
  const labels = isRTL
    ? {
        account: "الحساب والبيانات",
        profile: "الملف الشخصي",
        profileSub: "الاسم والصورة ومعرّف سراج",
        login: "تسجيل الدخول والحساب",
        loginSub: state.profile.email || "أضف بريدك لتأمين حسابك",
        devices: "الأجهزة والبيانات",
        devicesSub: "النسخ المحلي والمساحة والجلسات",
        admin: "لوحة المالك",
        adminSub: "إدارة المنشورات والمحتوى",
        messages: "المحادثات والمحتوى",
        messagesDescription: "تنظيم ما ترسله وتحفظه وتراه",
        organize: "تنظيم المحادثات",
        organizeSub: "الكل وغير المقروءة والمكتومة",
        saved: "الرسائل المحفوظة",
        savedSub: savedCount
          ? `${savedCount} رسالة للرجوع إليها`
          : "احفظ أي رسالة من المحادثة",
        schedule: "المحتوى المجدول",
        scheduleSub: scheduledCount
          ? `${scheduledCount} عنصر في الانتظار`
          : "رسائل ومنشورات مؤجلة",
        social: "تفضيلات من أجلك",
        socialSub: "الاهتمامات وخصوصية المنشور الافتراضية",
        privacy: "الخصوصية والأمان",
        privateSpace: "المساحة الخاصة",
        privateSub: "قفل محادثاتك المخفية برمز",
        receipts: "إيصالات القراءة",
        receiptsSub: "إظهار حالة قراءة الرسائل",
        terms: "اتفاقية الاستخدام",
        termsSub: "حقوقك وخصوصيتك والاستخدام العادل",
        appearance: "المظهر والتخصيص",
        darkSub: isDark ? "مفعل الآن" : "غير مفعل",
        compact: "واجهة مضغوطة",
        compactSub: "تقليل المسافات داخل القوائم",
        motion: "تقليل الحركة",
        motionSub: "انتقالات أقل وواجهة أهدأ",
        mediaNetwork: "الوسائط والشبكة",
        compress: "ضغط الصور تلقائياً",
        compressSub: "تقليل الحجم قبل النقل المحلي",
        local: "الغرفة المحلية",
        localSub: "رسائل وملفات على نفس الشبكة",
        services: "الخدمات والمساعدة",
        ai: "مساعد سراج",
        aiSub: "حالة Gemini وإعدادات الذكاء الاصطناعي",
        notifications: "الإشعارات",
        notificationSub: state.notificationsEnabled ? "مفعلة" : "صامتة",
        test: "اختبار الإشعار",
        testSub: "إشعار محلي على جهازك",
        safety:
          "الجدولة المحلية تُطلق المحتوى عند فتح سراج ووصول الموعد. لا يدّعي سراج تشفيراً طرفياً كاملاً قبل اعتماد بروتوكول مدقق ومراجعته أمنياً.",
      }
    : {
        account: "Account & data",
        profile: "Profile",
        profileSub: "Name, photo and Siraj ID",
        login: "Sign in & account",
        loginSub: state.profile.email || "Add an email to secure your account",
        devices: "Devices & data",
        devicesSub: "Local copy, storage and sessions",
        admin: "Owner panel",
        adminSub: "Manage posts and content",
        messages: "Chats & content",
        messagesDescription: "Organize what you send, save and see",
        organize: "Chat organization",
        organizeSub: "All, unread and muted",
        saved: "Saved messages",
        savedSub: savedCount
          ? `${savedCount} messages to revisit`
          : "Save any message from a chat",
        schedule: "Scheduled content",
        scheduleSub: scheduledCount
          ? `${scheduledCount} pending items`
          : "Delayed messages and posts",
        social: "For You preferences",
        socialSub: "Interests and default post privacy",
        privacy: "Privacy & security",
        privateSpace: "Private space",
        privateSub: "Lock hidden chats with a passcode",
        receipts: "Read receipts",
        receiptsSub: "Show read status",
        terms: "User agreement",
        termsSub: "Rights, privacy and fair use",
        appearance: "Appearance & personalization",
        darkSub: isDark ? "Enabled" : "Disabled",
        compact: "Compact layout",
        compactSub: "Reduce list spacing",
        motion: "Reduce motion",
        motionSub: "Use calmer transitions",
        mediaNetwork: "Media & network",
        compress: "Auto-compress images",
        compressSub: "Reduce size before local transfer",
        local: "Local room",
        localSub: "Messages and files on the same network",
        services: "Services & help",
        ai: "Siraj assistant",
        aiSub: "Gemini status and AI settings",
        notifications: "Notifications",
        notificationSub: state.notificationsEnabled ? "Enabled" : "Muted",
        test: "Test notification",
        testSub: "A local notification on this device",
        safety:
          "Local scheduling releases content when Siraj is open and the chosen time arrives. Siraj does not claim end-to-end encryption before an audited protocol is adopted and security-reviewed.",
      };
  return (
    <AppScreen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          state.compactLayout && styles.compactContent,
        ]}
      >
        <SectionTitle
          eyebrow={isRTL ? "مركز التحكم" : "CONTROL CENTER"}
          title={t("settings")}
        />
        <Pressable
          onPress={() => router.push("/profile" as never)}
          style={({ pressed }) => [
            styles.profileCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              opacity: pressed ? 0.75 : 1,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          <Avatar
            name={state.profile.name || "سراج"}
            uri={state.profile.avatarUri}
            size={56}
          />
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.profileName,
                { color: colors.text, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              {state.profile.name || (isRTL ? "حساب سراج" : "Siraj account")}
            </Text>
            <Text
              style={[
                styles.profileId,
                { color: colors.muted, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              {state.profile.email ||
                state.profile.id ||
                (isRTL ? "أكمل بيانات حسابك" : "Complete your account details")}
            </Text>
          </View>
          <StatusPill
            text={
              isRTL
                ? `المستوى ${state.profile.level}`
                : `Level ${state.profile.level}`
            }
            tone="mint"
          />
        </Pressable>
        <GroupLabel title={labels.account} />
        <View
          style={[
            styles.group,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <SettingRow
            icon="person-outline"
            title={labels.profile}
            subtitle={labels.profileSub}
            onPress={() => router.push("/profile" as never)}
          />
          <Divider />
          <SettingRow
            icon="mail-outline"
            title={labels.login}
            subtitle={labels.loginSub}
            onPress={() => router.push("/account" as never)}
          />
          <Divider />
          <SettingRow
            icon="devices"
            title={labels.devices}
            subtitle={labels.devicesSub}
            onPress={() => router.push("/data-devices" as never)}
          />
          {state.profile.role === "owner" ? (
            <>
              <Divider />
              <SettingRow
                icon="admin-panel-settings"
                title={labels.admin}
                subtitle={labels.adminSub}
                onPress={() => router.push("/admin" as never)}
              />
            </>
          ) : null}
        </View>
        <GroupLabel
          title={labels.messages}
          description={labels.messagesDescription}
        />
        <View
          style={[
            styles.group,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <SettingRow
            icon="folder-open"
            title={labels.organize}
            subtitle={labels.organizeSub}
            onPress={() => router.push("/chat-folders" as never)}
          />
          <Divider />
          <SettingRow
            icon="bookmark-outline"
            title={labels.saved}
            subtitle={labels.savedSub}
            onPress={() => router.push("/saved-messages" as never)}
          />
          <Divider />
          <SettingRow
            icon="schedule"
            title={labels.schedule}
            subtitle={labels.scheduleSub}
            onPress={() => router.push("/scheduled-items" as never)}
          />
          <Divider />
          <SettingRow
            icon="tune"
            title={labels.social}
            subtitle={labels.socialSub}
            onPress={() => router.push("/social-preferences" as never)}
          />
        </View>
        <GroupLabel title={labels.privacy} />
        <View
          style={[
            styles.group,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <SettingRow
            icon="lock-outline"
            title={labels.privateSpace}
            subtitle={labels.privateSub}
            onPress={() => router.push("/privacy" as never)}
          />
          <Divider />
          <SettingRow
            icon="visibility"
            title={labels.receipts}
            subtitle={labels.receiptsSub}
            right={
              <Switch
                value={state.readReceipts}
                onValueChange={(value) => setPreference("readReceipts", value)}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFFFFF"
              />
            }
          />
          <Divider />
          <SettingRow
            icon="gavel"
            title={labels.terms}
            subtitle={labels.termsSub}
            onPress={() => router.push("/terms" as never)}
          />
        </View>
        <GroupLabel title={labels.appearance} />
        <View
          style={[
            styles.group,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <SettingRow
            icon="dark-mode"
            title={t("dark")}
            subtitle={labels.darkSub}
            right={
              <Switch
                value={isDark}
                onValueChange={(value) => setTheme(value ? "dark" : "light")}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFFFFF"
              />
            }
          />
          <Divider />
          <SettingRow
            icon="palette"
            title={isRTL ? "المظهر والشاشة" : "Appearance & display"}
            subtitle={
              isRTL
                ? "فاتح وداكن وأسود عميق AMOLED"
                : "Light, Dark and pure black AMOLED"
            }
            onPress={() => router.push("/appearance" as never)}
          />
          <Divider />
          <SettingRow
            icon="language"
            title={t("language")}
            subtitle={activeLanguage}
            onPress={() => router.push("/language" as never)}
          />
          <Divider />
          <SettingRow
            icon="format-line-spacing"
            title={labels.compact}
            subtitle={labels.compactSub}
            right={
              <Switch
                value={state.compactLayout}
                onValueChange={(value) => setPreference("compactLayout", value)}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFFFFF"
              />
            }
          />
          <Divider />
          <SettingRow
            icon="animation"
            title={labels.motion}
            subtitle={labels.motionSub}
            right={
              <Switch
                value={state.reduceMotion}
                onValueChange={(value) => setPreference("reduceMotion", value)}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFFFFF"
              />
            }
          />
        </View>
        <GroupLabel title={labels.mediaNetwork} />
        <View
          style={[
            styles.group,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <SettingRow
            icon="photo-size-select-large"
            title={labels.compress}
            subtitle={labels.compressSub}
            right={
              <Switch
                value={state.autoCompressImages}
                onValueChange={(value) =>
                  setPreference("autoCompressImages", value)
                }
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFFFFF"
              />
            }
          />
          <Divider />
          <SettingRow
            icon="wifi-tethering"
            title={labels.local}
            subtitle={labels.localSub}
            onPress={() => router.push("/local-network" as never)}
          />
          <Divider />
          <SettingRow
            icon="bluetooth"
            title={isRTL ? "مراسلة البلوتوث" : "Bluetooth messaging"}
            subtitle={
              isRTL
                ? "تواصل قريب دون إنترنت على Android"
                : "Nearby offline messaging on Android"
            }
            onPress={() => router.push("/bluetooth-chat" as never)}
          />
        </View>
        <GroupLabel title={labels.services} />
        <View
          style={[
            styles.group,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <SettingRow
            icon="auto-awesome"
            title={labels.ai}
            subtitle={labels.aiSub}
            onPress={() => router.push("/ai-settings" as never)}
          />
          <Divider />
          <SettingRow
            icon="notifications"
            title={labels.notifications}
            subtitle={labels.notificationSub}
            right={
              <Switch
                value={state.notificationsEnabled}
                onValueChange={(value) =>
                  setPreference("notificationsEnabled", value)
                }
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFFFFF"
              />
            }
          />
          <Divider />
          <SettingRow
            icon="notifications-active"
            title={labels.test}
            subtitle={labels.testSub}
            onPress={() => {
              if (state.notificationsEnabled) showSirajTestNotification();
            }}
          />
        </View>
        <Text
          style={[
            styles.safety,
            { color: colors.muted, textAlign: isRTL ? "right" : "left" },
          ]}
        >
          {labels.safety}
        </Text>
      </ScrollView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 112 },
  compactContent: { paddingBottom: 96 },
  profileCard: {
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderWidth: 1,
    borderRadius: 20,
    marginBottom: 7,
  },
  profileName: { fontFamily: SIRAJ_FONTS.displaySemi, fontSize: 15 },
  profileId: { fontFamily: SIRAJ_FONTS.body, fontSize: 12, marginTop: 4 },
  labelWrap: { marginTop: 20, marginBottom: 8 },
  groupLabel: { fontFamily: SIRAJ_FONTS.bodyBold, fontSize: 12 },
  groupDescription: { fontFamily: SIRAJ_FONTS.body, fontSize: 10.5, marginTop: 3 },
  group: { borderWidth: 1, borderRadius: 19, overflow: "hidden" },
  row: {
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 13,
    paddingVertical: 14,
  },
  rowIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  rowTitle: { fontFamily: SIRAJ_FONTS.displaySemi, fontSize: 14 },
  rowSub: { fontFamily: SIRAJ_FONTS.body, fontSize: 11, marginTop: 3, lineHeight: 16 },
  line: { height: StyleSheet.hairlineWidth },
  safety: {
    fontFamily: SIRAJ_FONTS.body,
    fontSize: 11,
    lineHeight: 18,
    marginTop: 23,
    paddingHorizontal: 12,
  },
});
