import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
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
import { hasVaultPin, saveVaultPin } from "@/lib/secure-vault";
import { useSiraj, useSirajColors } from "@/lib/siraj-store";
import { postVisibilityLabels } from "@/lib/social";

export default function PrivacyScreen() {
  const router = useRouter();
  const {
    isRTL,
    state,
    blockHandle,
    unblockHandle,
    submitSafetyReport,
  } = useSiraj();
  const colors = useSirajColors();

  const [pin, setPin] = useState("");
  const [configured, setConfigured] = useState(false);
  const [activeTool, setActiveTool] = useState<"none" | "block" | "report">("none");
  const [targetHandle, setTargetHandle] = useState("");
  const [reportReason, setReportReason] = useState("");

  useEffect(() => {
    hasVaultPin()
      .then(setConfigured)
      .catch(() => setConfigured(false));
  }, []);

  const savePin = async () => {
    if (!/^\d{4,8}$/.test(pin)) {
      Alert.alert("رمز القفل", "اختر رمزاً رقمياً بين ٤ و٨ أرقام.");
      return;
    }
    await saveVaultPin(pin);
    setConfigured(true);
    setPin("");
    Alert.alert("تم الحفظ", "أصبحت المساحة الخاصة محمية برمز محلي مشفر.");
  };

  const handleBlockSubmit = () => {
    if (!blockHandle(targetHandle)) {
      Alert.alert("معرّف غير صالح", "اكتب معرّف الحساب مثل @username.");
      return;
    }
    setTargetHandle("");
    Alert.alert("تم الحظر", "تم إخفاء محادثات ومنشورات هذا الحساب فوراً من جهازك.");
  };

  const handleReportSubmit = () => {
    if (!submitSafetyReport(targetHandle, reportReason)) {
      Alert.alert("أكمل البيانات", "اكتب معرّف الحساب وسبب البلاغ بشكل واضح.");
      return;
    }
    setTargetHandle("");
    setReportReason("");
    setActiveTool("none");
    Alert.alert(
      "تم توثيق البلاغ",
      "تم حفظ البلاغ في سجل الأمان المحلي على جهازك مع الطابع الزمني.",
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
          الخصوصية والأمان
        </Text>
        <View style={{ width: 42 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View
          style={[
            styles.hero,
            { backgroundColor: colors.nightCard, borderColor: colors.border },
          ]}
        >
          <View style={[styles.heroIcon, { backgroundColor: colors.primary }]}>
            <MaterialIcons name="lock" size={30} color={colors.primaryInk} />
          </View>
          <Text style={[styles.heroTitle, { color: colors.nightText }]}>
            مساحتك الخاصة
          </Text>
          <Text style={[styles.heroText, { color: colors.nightMuted }]}>
            أخفِ أي محادثة عن القائمة الرئيسية واقفلها برمز محلي محمي ببصمة SHA-256
            ومنع التخمين على جهازك.
          </Text>
          <StatusPill
            text={configured ? "القفل مفعّل" : "غير مفعّل"}
            tone={configured ? "mint" : "primary"}
          />
        </View>

        <View
          style={[
            styles.panel,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View
            style={[
              styles.panelHead,
              { flexDirection: isRTL ? "row-reverse" : "row" },
            ]}
          >
            <View
              style={[styles.panelIcon, { backgroundColor: colors.primarySoft }]}
            >
              <MaterialIcons name="pin" size={20} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={[
                  styles.panelTitle,
                  { color: colors.text, textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {configured ? "تغيير رمز القفل" : "تعيين رمز القفل"}
              </Text>
              <Text
                style={[
                  styles.panelSub,
                  { color: colors.muted, textAlign: isRTL ? "right" : "left" },
                ]}
              >
                يُخزن الرمز بصيغة مجزأة مملّحة في التخزين الآمن على iOS وAndroid.
              </Text>
            </View>
          </View>
          <TextInput
            value={pin}
            onChangeText={setPin}
            keyboardType="number-pad"
            secureTextEntry
            maxLength={8}
            placeholder="٤ إلى ٨ أرقام"
            placeholderTextColor={colors.muted}
            style={[
              styles.pinInput,
              {
                backgroundColor: colors.elevated,
                color: colors.text,
                textAlign: "center",
              },
            ]}
          />
          <SpringPressable
            onPress={() => void savePin()}
            haptic="medium"
            style={[styles.primary, { backgroundColor: colors.primary }]}
          >
            <Text style={[styles.primaryText, { color: colors.primaryInk }]}>
              {configured ? "تحديث الرمز" : "تفعيل القفل"}
            </Text>
          </SpringPressable>
        </View>

        <SpringPressable
          onPress={() => router.push("/hidden-chats" as never)}
          style={[
            styles.hiddenLink,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          <View style={[styles.panelIcon, { backgroundColor: colors.primarySoft }]}>
            <MaterialIcons
              name="visibility-off"
              size={20}
              color={colors.primary}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.panelTitle,
                { color: colors.text, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              فتح المحادثات المخفية
            </Text>
            <Text
              style={[
                styles.panelSub,
                { color: colors.muted, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              اضغط مطولاً على أي محادثة لنقلها هنا خلف رمز القفل.
            </Text>
          </View>
          <MaterialIcons
            name={isRTL ? "chevron-left" : "chevron-right"}
            size={22}
            color={colors.muted}
          />
        </SpringPressable>

        <SpringPressable
          onPress={() => router.push("/social-preferences" as never)}
          style={[
            styles.hiddenLink,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          <View style={[styles.panelIcon, { backgroundColor: colors.mintSoft }]}>
            <MaterialIcons
              name={postVisibilityLabels[state.defaultPostVisibility].icon}
              size={20}
              color={colors.mint}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.panelTitle,
                { color: colors.text, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              خصوصية المنشورات ومن أجلك
            </Text>
            <Text
              style={[
                styles.panelSub,
                { color: colors.muted, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              الافتراضي الآن:{" "}
              {postVisibilityLabels[state.defaultPostVisibility].label}
            </Text>
          </View>
          <MaterialIcons
            name={isRTL ? "chevron-left" : "chevron-right"}
            size={22}
            color={colors.muted}
          />
        </SpringPressable>

        <View
          style={[
            styles.safetyActions,
            { flexDirection: isRTL ? "row-reverse" : "row" },
          ]}
        >
          <SpringPressable
            containerStyle={{ flex: 1 }}
            onPress={() =>
              setActiveTool((prev) => (prev === "block" ? "none" : "block"))
            }
            style={[
              styles.safetyAction,
              {
                backgroundColor:
                  activeTool === "block" ? colors.dangerSoft : colors.surface,
                borderColor:
                  activeTool === "block" ? colors.danger : colors.border,
                flexDirection: isRTL ? "row-reverse" : "row",
              },
            ]}
          >
            <MaterialIcons name="block" size={19} color={colors.danger} />
            <Text style={[styles.safetyActionText, { color: colors.text }]}>
              الحظر ({state.blockedHandles.length})
            </Text>
          </SpringPressable>

          <SpringPressable
            containerStyle={{ flex: 1 }}
            onPress={() =>
              setActiveTool((prev) => (prev === "report" ? "none" : "report"))
            }
            style={[
              styles.safetyAction,
              {
                backgroundColor:
                  activeTool === "report" ? colors.primarySoft : colors.surface,
                borderColor:
                  activeTool === "report" ? colors.primary : colors.border,
                flexDirection: isRTL ? "row-reverse" : "row",
              },
            ]}
          >
            <MaterialIcons name="flag" size={19} color={colors.primary} />
            <Text style={[styles.safetyActionText, { color: colors.text }]}>
              توثيق بلاغ ({state.reports.length})
            </Text>
          </SpringPressable>
        </View>

        {activeTool === "block" ? (
          <View
            style={[
              styles.panel,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text
              style={[
                styles.panelTitle,
                { color: colors.text, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              إدارة الحسابات المحظورة
            </Text>
            <TextInput
              value={targetHandle}
              onChangeText={setTargetHandle}
              placeholder="@username"
              placeholderTextColor={colors.muted}
              autoCapitalize="none"
              style={[
                styles.textInput,
                {
                  backgroundColor: colors.elevated,
                  color: colors.text,
                  textAlign: isRTL ? "right" : "left",
                },
              ]}
            />
            <SpringPressable
              onPress={handleBlockSubmit}
              style={[styles.primary, { backgroundColor: colors.danger }]}
            >
              <Text style={[styles.primaryText, { color: "#FFFFFF" }]}>
                حظر المعرّف وإخفاء محتواه
              </Text>
            </SpringPressable>

            {state.blockedHandles.length > 0 ? (
              <View style={styles.blockedList}>
                {state.blockedHandles.map((blocked) => (
                  <View
                    key={blocked}
                    style={[
                      styles.blockedRow,
                      {
                        backgroundColor: colors.elevated,
                        flexDirection: isRTL ? "row-reverse" : "row",
                      },
                    ]}
                  >
                    <Text style={[styles.blockedHandle, { color: colors.text }]}>
                      {blocked}
                    </Text>
                    <SpringPressable
                      onPress={() => unblockHandle(blocked)}
                      style={[
                        styles.unblockBtn,
                        { backgroundColor: colors.surface, borderColor: colors.border },
                      ]}
                    >
                      <Text style={[styles.unblockText, { color: colors.primary }]}>
                        إلغاء الحظر
                      </Text>
                    </SpringPressable>
                  </View>
                ))}
              </View>
            ) : null}
          </View>
        ) : null}

        {activeTool === "report" ? (
          <View
            style={[
              styles.panel,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text
              style={[
                styles.panelTitle,
                { color: colors.text, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              توثيق بلاغ سلامة
            </Text>
            <TextInput
              value={targetHandle}
              onChangeText={setTargetHandle}
              placeholder="معرّف الحساب مثل @username"
              placeholderTextColor={colors.muted}
              autoCapitalize="none"
              style={[
                styles.textInput,
                {
                  backgroundColor: colors.elevated,
                  color: colors.text,
                  textAlign: isRTL ? "right" : "left",
                },
              ]}
            />
            <TextInput
              value={reportReason}
              onChangeText={setReportReason}
              placeholder="سبب البلاغ أو تفاصيل الواقعة"
              placeholderTextColor={colors.muted}
              multiline
              style={[
                styles.textArea,
                {
                  backgroundColor: colors.elevated,
                  color: colors.text,
                  textAlign: isRTL ? "right" : "left",
                },
              ]}
            />
            <SpringPressable
              onPress={handleReportSubmit}
              style={[styles.primary, { backgroundColor: colors.primary }]}
            >
              <Text style={[styles.primaryText, { color: colors.primaryInk }]}>
                حفظ البلاغ في سجل الأمان
              </Text>
            </SpringPressable>
          </View>
        ) : null}

        <View
          style={[
            styles.info,
            {
              backgroundColor: colors.elevated,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          <MaterialIcons name="security" size={18} color={colors.mint} />
          <Text
            style={[
              styles.infoText,
              { color: colors.muted, textAlign: isRTL ? "right" : "left" },
            ]}
          >
            تعمل الحماية المحلية وقفل المساحة الخاصة والحظر بالكامل على جهازك دون
            الحاجة لأي خادم خارجي.
          </Text>
        </View>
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
  title: { fontFamily: SIRAJ_FONTS.displaySemi, fontSize: 18 },
  content: { paddingBottom: 40 },
  hero: {
    borderRadius: SIRAJ_RADII.card,
    borderWidth: 1,
    alignItems: "center",
    padding: 24,
    marginTop: 20,
  },
  heroIcon: {
    width: 60,
    height: 60,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 13,
  },
  heroTitle: { fontFamily: SIRAJ_FONTS.display, fontSize: 20 },
  heroText: {
    fontFamily: SIRAJ_FONTS.body,
    fontSize: 12.5,
    lineHeight: 20,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 15,
  },
  panel: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 15,
    marginTop: 14,
  },
  panelHead: { alignItems: "center", gap: 10 },
  panelIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  panelTitle: { fontFamily: SIRAJ_FONTS.displaySemi, fontSize: 14 },
  panelSub: {
    fontFamily: SIRAJ_FONTS.body,
    fontSize: 11.5,
    marginTop: 3,
    lineHeight: 17,
  },
  pinInput: {
    height: 50,
    borderRadius: 14,
    fontSize: 19,
    letterSpacing: 7,
    fontFamily: SIRAJ_FONTS.display,
    marginTop: 15,
  },
  textInput: {
    height: 46,
    borderRadius: 13,
    paddingHorizontal: 13,
    fontFamily: SIRAJ_FONTS.body,
    fontSize: 13.5,
    marginTop: 12,
  },
  textArea: {
    minHeight: 82,
    borderRadius: 13,
    padding: 13,
    fontFamily: SIRAJ_FONTS.body,
    fontSize: 13,
    marginTop: 10,
    textAlignVertical: "top",
  },
  primary: {
    height: 48,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },
  primaryText: { fontFamily: SIRAJ_FONTS.displaySemi, fontSize: 13.5 },
  hiddenLink: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 14,
    alignItems: "center",
    gap: 10,
    marginTop: 12,
  },
  safetyActions: { gap: 10, marginTop: 14 },
  safetyAction: {
    width: "100%",
    minHeight: 48,
    borderWidth: 1,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 10,
  },
  safetyActionText: { fontFamily: SIRAJ_FONTS.bodyBold, fontSize: 12.5 },
  blockedList: {
    marginTop: 14,
    gap: 8,
  },
  blockedRow: {
    borderRadius: 13,
    paddingHorizontal: 12,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "space-between",
  },
  blockedHandle: {
    fontFamily: SIRAJ_FONTS.bodyBold,
    fontSize: 13,
  },
  unblockBtn: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  unblockText: {
    fontFamily: SIRAJ_FONTS.bodyBold,
    fontSize: 11,
  },
  info: {
    borderRadius: 15,
    padding: 13,
    gap: 8,
    alignItems: "flex-start",
    marginTop: 18,
  },
  infoText: {
    flex: 1,
    fontFamily: SIRAJ_FONTS.body,
    fontSize: 11.5,
    lineHeight: 18,
  },
});
