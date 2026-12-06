import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";

import { AppScreen, IconTap, StatusPill } from "@/components/siraj";
import { hasVaultPin, saveVaultPin } from "@/lib/secure-vault";
import { postVisibilityLabels } from "@/lib/social";
import { useSiraj, useSirajColors } from "@/lib/siraj-store";

export default function PrivacyScreen() {
  const router = useRouter();
  const { isRTL, state } = useSiraj();
  const colors = useSirajColors();
  const [pin, setPin] = useState("");
  const [configured, setConfigured] = useState(false);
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
    Alert.alert("تم الحفظ", "أصبحت المساحة الخاصة محمية برمز محلي.");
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
        <View style={[styles.hero, { backgroundColor: "#25265B" }]}>
          <View style={styles.heroIcon}>
            <MaterialIcons name="lock" size={31} color="#FFFFFF" />
          </View>
          <Text style={styles.heroTitle}>مساحتك الخاصة</Text>
          <Text style={styles.heroText}>
            أخفِ المحادثات الخاصة عن القائمة الرئيسية واقفلها برمز محلي محفوظ
            بأمان على جهازك.
          </Text>
          <StatusPill
            text={configured ? "القفل مفعّل" : "غير مفعّل"}
            tone="mint"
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
              style={[styles.panelIcon, { backgroundColor: colors.elevated }]}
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
                يُخزن الرمز في التخزين الآمن على iOS وAndroid.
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
          <Pressable
            onPress={savePin}
            style={({ pressed }) => [
              styles.primary,
              { backgroundColor: colors.primary, opacity: pressed ? 0.82 : 1 },
            ]}
          >
            <Text style={styles.primaryText}>
              {configured ? "تحديث الرمز" : "تفعيل القفل"}
            </Text>
          </Pressable>
        </View>
        <Pressable
          onPress={() => router.push("/hidden-chats" as never)}
          style={({ pressed }) => [
            styles.hiddenLink,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              opacity: pressed ? 0.72 : 1,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          <View
            style={[styles.panelIcon, { backgroundColor: colors.elevated }]}
          >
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
              تظهر فقط بعد إدخال رمز القفل.
            </Text>
          </View>
          <MaterialIcons
            name={isRTL ? "chevron-left" : "chevron-right"}
            size={22}
            color={colors.muted}
          />
        </Pressable>
        <Pressable
          onPress={() => router.push("/social-preferences" as never)}
          style={({ pressed }) => [
            styles.hiddenLink,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              opacity: pressed ? 0.72 : 1,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          <View
            style={[styles.panelIcon, { backgroundColor: colors.elevated }]}
          >
            <MaterialIcons
              name={postVisibilityLabels[state.defaultPostVisibility].icon}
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
        </Pressable>
        <View
          style={[
            styles.safetyActions,
            { flexDirection: isRTL ? "row-reverse" : "row" },
          ]}
        >
          <Pressable
            onPress={() =>
              Alert.alert(
                "إبلاغ",
                "تم تجهيز مسار الإبلاغ. في الإنتاج يُرسل البلاغ إلى فريق المراجعة عبر الخادم.",
              )
            }
            style={[
              styles.safetyAction,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <MaterialIcons name="flag" size={19} color="#D88A36" />
            <Text style={[styles.safetyActionText, { color: colors.text }]}>
              إبلاغ
            </Text>
          </Pressable>
          <Pressable
            onPress={() =>
              Alert.alert(
                "حظر الحساب",
                "سيُضاف الحظر إلى قواعد المزامنة عند تشغيل الحسابات الخادمية.",
              )
            }
            style={[
              styles.safetyAction,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <MaterialIcons name="block" size={19} color="#D85757" />
            <Text style={[styles.safetyActionText, { color: colors.text }]}>
              حظر حساب
            </Text>
          </Pressable>
        </View>
        <View
          style={[
            styles.info,
            {
              backgroundColor: colors.elevated,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          <MaterialIcons name="security" size={18} color={colors.primary} />
          <Text
            style={[
              styles.infoText,
              { color: colors.muted, textAlign: isRTL ? "right" : "left" },
            ]}
          >
            هذه ميزة إخفاء وقفل محلي. يلزم بروتوكول مدقق وإدارة مفاتيح لكل جهاز
            قبل وصف المراسلة بأنها مشفرة طرفياً بالكامل.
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
  title: { fontSize: 18, fontWeight: "900" },
  content: { paddingBottom: 35 },
  hero: { borderRadius: 24, alignItems: "center", padding: 24, marginTop: 25 },
  heroIcon: {
    width: 60,
    height: 60,
    borderRadius: 21,
    backgroundColor: "#5B5CE2",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 13,
  },
  heroTitle: { color: "#FFFFFF", fontSize: 20, fontWeight: "900" },
  heroText: {
    color: "#C7CDFF",
    fontSize: 12,
    lineHeight: 19,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 15,
  },
  panel: { borderWidth: 1, borderRadius: 20, padding: 14, marginTop: 16 },
  panelHead: { alignItems: "center", gap: 10 },
  panelIcon: {
    width: 39,
    height: 39,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  panelTitle: { fontSize: 13, fontWeight: "900" },
  panelSub: { fontSize: 11, marginTop: 4, lineHeight: 16 },
  pinInput: {
    height: 49,
    borderRadius: 14,
    fontSize: 18,
    letterSpacing: 7,
    fontWeight: "900",
    marginTop: 15,
  },
  primary: {
    height: 48,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },
  primaryText: { color: "#FFFFFF", fontWeight: "900", fontSize: 13 },
  hiddenLink: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 14,
    alignItems: "center",
    gap: 10,
    marginTop: 14,
  },
  info: {
    borderRadius: 15,
    padding: 13,
    gap: 8,
    alignItems: "flex-start",
    marginTop: 18,
  },
  infoText: { flex: 1, fontSize: 10, lineHeight: 16 },
  safetyActions: { gap: 9, marginTop: 14 },
  safetyAction: {
    flex: 1,
    minHeight: 48,
    borderWidth: 1,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    flexDirection: "row",
  },
  safetyActionText: { fontSize: 12, fontWeight: "900" },
});
