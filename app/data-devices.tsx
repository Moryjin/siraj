import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { AppScreen, IconTap, StatusPill } from "@/components/siraj";
import { SpringPressable } from "@/components/ui/spring-pressable";
import { SIRAJ_FONTS, SIRAJ_RADII } from "@/lib/design-tokens";
import { computeStateStats } from "@/lib/local-backup";
import {
  exportSirajBackupToDevice,
  importSirajBackupFromDevice,
} from "@/lib/local-backup-io";
import { useSiraj, useSirajColors } from "@/lib/siraj-store";
import {
  clearRuntimeSupabaseConfig,
  saveRuntimeSupabaseConfig,
  useSupabaseStatus,
} from "@/lib/supabase";

export default function DataDevicesScreen() {
  const router = useRouter();
  const { state, isRTL, wipeLocalData, restoreStateSnapshot } = useSiraj();
  const colors = useSirajColors();
  const cloud = useSupabaseStatus();

  const [busy, setBusy] = useState(false);
  const [cloudUrl, setCloudUrl] = useState(cloud.url || "");
  const [cloudKey, setCloudKey] = useState("");
  const [showCloudForm, setShowCloudForm] = useState(false);

  const stats = computeStateStats(state);

  const handleExportBackup = async () => {
    setBusy(true);
    try {
      const result = await exportSirajBackupToDevice(state);
      if (result.ok) {
        Alert.alert(
          "تم إنشاء النسخة الاحتياطية",
          `الملف: ${result.fileName}\nالمحادثات: ${result.stats.chats} · الرسائل: ${result.stats.messages} · المجتمعات: ${result.stats.groups}`,
        );
      } else {
        Alert.alert("تعذر التصدير", result.error);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleImportBackup = async () => {
    setBusy(true);
    try {
      const result = await importSirajBackupFromDevice();
      if (!result.ok) {
        if ("cancelled" in result && result.cancelled) return;
        Alert.alert("تعذرت الاستعادة", result.error);
        return;
      }

      Alert.alert(
        "استعادة نسخة سراج",
        `تم التحقق من سلامة النسخة بنجاح:\n• المحادثات: ${result.stats.chats}\n• الرسائل: ${result.stats.messages}\n• المجتمعات: ${result.stats.groups}\n\nسيتم استبدال البيانات الحالية بهذه النسخة.`,
        [
          { text: "إلغاء", style: "cancel" },
          {
            text: "استعادة الآن",
            onPress: () => {
              restoreStateSnapshot(result.state);
              Alert.alert("تمت الاستعادة", "أصبحت بياناتك جاهزة على هذا الجهاز.");
            },
          },
        ],
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSaveCloud = async () => {
    const res = await saveRuntimeSupabaseConfig(cloudUrl, cloudKey);
    if (!res.ok) {
      Alert.alert("بيانات غير صالحة", res.error);
      return;
    }
    setCloudKey("");
    setShowCloudForm(false);
    Alert.alert(
      "تم تفعيل المزامنة السحابية",
      "تم حفظ إعدادات Supabase بأمان على جهازك وتفعيل المراسلة الفورية عبر الإنترنت.",
    );
  };

  const handleClearCloud = () => {
    Alert.alert(
      "فصل المزامنة السحابية",
      "سيعود سراج للعمل بشكل مستقل بالكامل على جهازك وشبكة LAN والبلوتوث.",
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "فصل",
          style: "destructive",
          onPress: () => {
            void clearRuntimeSupabaseConfig().then(() => {
              setCloudUrl("");
              setCloudKey("");
            });
          },
        },
      ],
    );
  };

  const confirmWipe = () => {
    Alert.alert(
      "حذف البيانات المحلية",
      "سيُمسح سجل المحادثات والإعدادات ورمز المساحة الخاصة وملفات الغرفة المحلية من هذا الجهاز فقط. لا يمكن التراجع عن هذا الإجراء.",
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "حذف نهائي",
          style: "destructive",
          onPress: () => {
            void wipeLocalData().then(() => {
              Alert.alert(
                "تم المسح",
                "تمت إزالة بيانات سراج المحلية من هذا الجهاز.",
              );
              router.replace("/welcome" as never);
            });
          },
        },
      ],
    );
  };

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
          الأجهزة والبيانات
        </Text>
        <View style={{ width: 42 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View
          style={[
            styles.statusCard,
            { backgroundColor: colors.nightCard, borderColor: colors.border },
          ]}
        >
          <View
            style={[
              styles.statusHead,
              { flexDirection: isRTL ? "row-reverse" : "row" },
            ]}
          >
            <View
              style={[styles.statusIcon, { backgroundColor: colors.primarySoft }]}
            >
              <MaterialIcons
                name="phonelink-lock"
                size={22}
                color={colors.primary}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={[
                  styles.statusTitle,
                  { color: colors.nightText, textAlign: isRTL ? "right" : "left" },
                ]}
              >
                بياناتك محفوظة على جهازك
              </Text>
              <Text
                style={[
                  styles.statusSub,
                  { color: colors.nightMuted, textAlign: isRTL ? "right" : "left" },
                ]}
              >
                تخزين مستقل بالكامل مع نسخة احتياطية قابلة للنقل في أي وقت.
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.statsRow,
              { flexDirection: isRTL ? "row-reverse" : "row" },
            ]}
          >
            {[
              { label: "محادثات", value: stats.chats },
              { label: "رسائل", value: stats.messages },
              { label: "مجتمعات", value: stats.groups },
              { label: "منشورات", value: stats.posts },
            ].map((item) => (
              <View
                key={item.label}
                style={[
                  styles.statBox,
                  { backgroundColor: "rgba(255,255,255,0.06)" },
                ]}
              >
                <Text style={[styles.statNum, { color: colors.primary }]}>
                  {item.value}
                </Text>
                <Text style={[styles.statLbl, { color: colors.nightMuted }]}>
                  {item.label}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <Text
          style={[
            styles.label,
            { color: colors.muted, textAlign: isRTL ? "right" : "left" },
          ]}
        >
          النسخ الاحتياطي والنقل بين الأجهزة
        </Text>

        <SpringPressable
          disabled={busy}
          onPress={() => void handleExportBackup()}
          style={[
            styles.row,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              opacity: busy ? 0.6 : 1,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          <View style={[styles.rowIcon, { backgroundColor: colors.primarySoft }]}>
            <MaterialIcons name="file-download" size={20} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.rowTitle,
                { color: colors.text, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              تصدير نسخة احتياطية كاملة
            </Text>
            <Text
              style={[
                styles.rowSub,
                { color: colors.muted, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              يحفظ ملف JSON موثقاً ببصمة تحقق لمحادثاتك ومجتمعاتك وإعداداتك.
            </Text>
          </View>
          <MaterialIcons
            name={isRTL ? "chevron-left" : "chevron-right"}
            size={21}
            color={colors.muted}
          />
        </SpringPressable>

        <SpringPressable
          disabled={busy}
          onPress={() => void handleImportBackup()}
          style={[
            styles.row,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              opacity: busy ? 0.6 : 1,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          <View style={[styles.rowIcon, { backgroundColor: colors.mintSoft }]}>
            <MaterialIcons name="file-upload" size={20} color={colors.mint} />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.rowTitle,
                { color: colors.text, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              استعادة من ملف نسخة احتياطية
            </Text>
            <Text
              style={[
                styles.rowSub,
                { color: colors.muted, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              اختر ملف backup سابقاً من جهازك مع فحص تلقائي لسلامة البيانات.
            </Text>
          </View>
          <MaterialIcons
            name={isRTL ? "chevron-left" : "chevron-right"}
            size={21}
            color={colors.muted}
          />
        </SpringPressable>

        <Text
          style={[
            styles.label,
            { color: colors.muted, textAlign: isRTL ? "right" : "left" },
          ]}
        >
          المزامنة السحابية الاختيارية (Supabase)
        </Text>

        <View
          style={[
            styles.cloudCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View
            style={[
              styles.cloudHead,
              { flexDirection: isRTL ? "row-reverse" : "row" },
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text
                style={[
                  styles.rowTitle,
                  { color: colors.text, textAlign: isRTL ? "right" : "left" },
                ]}
              >
                خادمك السحابي الخاص
              </Text>
              <Text
                style={[
                  styles.rowSub,
                  { color: colors.muted, textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {cloud.configured
                  ? `متصل الآن (${cloud.source === "runtime" ? "إعداد محلي" : "إعداد البناء"})`
                  : "يعمل سراج حالياً بشكل مستقل (LAN + بلوتوث + تخزين محلي). اربط Supabase اختيارياً للمراسلة عبر الإنترنت."}
              </Text>
            </View>
            <StatusPill
              text={cloud.configured ? "متصل" : "مستقل"}
              tone={cloud.configured ? "mint" : "primary"}
            />
          </View>

          {showCloudForm ? (
            <View style={styles.cloudForm}>
              <TextInput
                value={cloudUrl}
                onChangeText={setCloudUrl}
                placeholder="https://your-project.supabase.co"
                placeholderTextColor={colors.muted}
                autoCapitalize="none"
                keyboardType="url"
                style={[
                  styles.cloudInput,
                  {
                    backgroundColor: colors.elevated,
                    borderColor: colors.border,
                    color: colors.text,
                  },
                ]}
              />
              <TextInput
                value={cloudKey}
                onChangeText={setCloudKey}
                placeholder="Supabase Anon Public Key"
                placeholderTextColor={colors.muted}
                autoCapitalize="none"
                secureTextEntry
                style={[
                  styles.cloudInput,
                  {
                    backgroundColor: colors.elevated,
                    borderColor: colors.border,
                    color: colors.text,
                  },
                ]}
              />
              <View
                style={[
                  styles.cloudBtns,
                  { flexDirection: isRTL ? "row-reverse" : "row" },
                ]}
              >
                <SpringPressable
                  containerStyle={{ flex: 1 }}
                  onPress={() => void handleSaveCloud()}
                  style={[
                    styles.cloudSaveBtn,
                    { backgroundColor: colors.primary },
                  ]}
                >
                  <Text
                    style={[
                      styles.cloudSaveText,
                      { color: colors.primaryInk },
                    ]}
                  >
                    حفظ وتفعيل
                  </Text>
                </SpringPressable>
                <SpringPressable
                  onPress={() => setShowCloudForm(false)}
                  style={[
                    styles.cloudCancelBtn,
                    {
                      backgroundColor: colors.elevated,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.cloudCancelText, { color: colors.text }]}>
                    إلغاء
                  </Text>
                </SpringPressable>
              </View>
            </View>
          ) : (
            <View
              style={[
                styles.cloudBtns,
                { flexDirection: isRTL ? "row-reverse" : "row", marginTop: 12 },
              ]}
            >
              <SpringPressable
                containerStyle={{ flex: 1 }}
                onPress={() => setShowCloudForm(true)}
                style={[
                  styles.cloudActionBtn,
                  {
                    backgroundColor: colors.elevated,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text style={[styles.cloudActionText, { color: colors.primary }]}>
                  {cloud.configured ? "تعديل بيانات الخادم" : "ربط خادم Supabase"}
                </Text>
              </SpringPressable>
              {cloud.source === "runtime" ? (
                <SpringPressable
                  onPress={handleClearCloud}
                  style={[
                    styles.cloudCancelBtn,
                    {
                      backgroundColor: colors.dangerSoft,
                      borderColor: colors.danger,
                    },
                  ]}
                >
                  <Text
                    style={[styles.cloudCancelText, { color: colors.danger }]}
                  >
                    فصل
                  </Text>
                </SpringPressable>
              ) : null}
            </View>
          )}
        </View>

        <Text
          style={[
            styles.label,
            { color: colors.muted, textAlign: isRTL ? "right" : "left" },
          ]}
        >
          منطقة المسح الآمن
        </Text>

        <SpringPressable
          onPress={confirmWipe}
          style={[
            styles.row,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          <View style={[styles.rowIcon, { backgroundColor: colors.dangerSoft }]}>
            <MaterialIcons name="delete-outline" size={20} color={colors.danger} />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.rowTitle,
                { color: colors.danger, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              حذف جميع البيانات المحلية
            </Text>
            <Text
              style={[
                styles.rowSub,
                { color: colors.muted, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              يمسح المحادثات والرموز وملفات الغرفة المحلية وإعدادات المزامنة.
            </Text>
          </View>
        </SpringPressable>
      </ScrollView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  top: {
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 10,
  },
  title: { fontFamily: SIRAJ_FONTS.displaySemi, fontSize: 18 },
  content: { paddingTop: 18, paddingBottom: 42 },
  statusCard: {
    padding: 18,
    borderRadius: SIRAJ_RADII.card,
    borderWidth: 1,
  },
  statusHead: {
    alignItems: "center",
    gap: 12,
  },
  statusIcon: {
    width: 44,
    height: 44,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  statusTitle: { fontFamily: SIRAJ_FONTS.displaySemi, fontSize: 15 },
  statusSub: {
    fontFamily: SIRAJ_FONTS.body,
    fontSize: 11.5,
    marginTop: 4,
    lineHeight: 17,
  },
  statsRow: {
    marginTop: 16,
    gap: 8,
  },
  statBox: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 10,
    alignItems: "center",
  },
  statNum: {
    fontFamily: SIRAJ_FONTS.display,
    fontSize: 17,
  },
  statLbl: {
    fontFamily: SIRAJ_FONTS.bodyMedium,
    fontSize: 10,
    marginTop: 2,
  },
  label: {
    fontFamily: SIRAJ_FONTS.bodyBold,
    fontSize: 12,
    marginTop: 22,
    marginBottom: 10,
  },
  row: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
    gap: 12,
    alignItems: "center",
    marginBottom: 10,
  },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  rowTitle: { fontFamily: SIRAJ_FONTS.displaySemi, fontSize: 13.5 },
  rowSub: {
    fontFamily: SIRAJ_FONTS.body,
    fontSize: 11,
    marginTop: 3,
    lineHeight: 17,
  },
  cloudCard: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 15,
  },
  cloudHead: {
    alignItems: "center",
    gap: 10,
  },
  cloudForm: {
    marginTop: 14,
    gap: 10,
  },
  cloudInput: {
    height: 46,
    borderRadius: 13,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontFamily: SIRAJ_FONTS.body,
    fontSize: 12.5,
    textAlign: "left",
  },
  cloudBtns: {
    gap: 8,
  },
  cloudSaveBtn: {
    width: "100%",
    height: 44,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  cloudSaveText: {
    fontFamily: SIRAJ_FONTS.displaySemi,
    fontSize: 13,
  },
  cloudActionBtn: {
    width: "100%",
    height: 42,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  cloudActionText: {
    fontFamily: SIRAJ_FONTS.bodyBold,
    fontSize: 12.5,
  },
  cloudCancelBtn: {
    height: 42,
    borderRadius: 13,
    borderWidth: 1,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  cloudCancelText: {
    fontFamily: SIRAJ_FONTS.bodyBold,
    fontSize: 12.5,
  },
});
