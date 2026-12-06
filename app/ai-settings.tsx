import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";

import { AppScreen, IconTap, StatusPill } from "@/components/siraj";
import { useSiraj, useSirajColors } from "@/lib/siraj-store";

export default function AISettingsScreen() {
  const router = useRouter();
  const { isRTL } = useSiraj();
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
          مزود الذكاء الاصطناعي
        </Text>
        <View style={{ width: 42 }} />
      </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={[styles.hero, { backgroundColor: "#25265B" }]}>
          <View style={styles.heroIcon}>
            <MaterialIcons name="auto-awesome" size={28} color="#FFFFFF" />
          </View>
          <Text style={styles.heroTitle}>مساعد سراج الآمن</Text>
          <Text style={styles.heroText}>
            يُستدعى مزود الذكاء الاصطناعي من خادم التطبيق فقط. لا يوضع مفتاح API
            داخل تطبيق الجوال أو في الشاشة.
          </Text>
          <StatusPill text="جاهز للربط" tone="mint" />
        </View>
        <Text
          style={[
            styles.section,
            { color: colors.muted, textAlign: isRTL ? "right" : "left" },
          ]}
        >
          خيارات التشغيل
        </Text>
        <View
          style={[
            styles.option,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          <View
            style={[styles.optionIcon, { backgroundColor: colors.elevated }]}
          >
            <MaterialIcons name="cloud" size={21} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.optionTitle,
                { color: colors.text, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              مزود متوافق مع OpenAI
            </Text>
            <Text
              style={[
                styles.optionText,
                { color: colors.muted, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              يمكن ربط نقطة اتصال ومفتاح سري في الخادم عند توفر مزود لديك.
            </Text>
          </View>
        </View>
        <View
          style={[
            styles.option,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          <View
            style={[styles.optionIcon, { backgroundColor: colors.elevated }]}
          >
            <MaterialIcons name="memory" size={21} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.optionTitle,
                { color: colors.text, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              نموذج مفتوح المصدر مستضاف ذاتياً
            </Text>
            <Text
              style={[
                styles.optionText,
                { color: colors.muted, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              يصلح عند تشغيل خادم متوافق مع واجهة API. يحتاج موارد استضافة
              مستقلة ولا يمكن تشغيله داخل التطبيق نفسه.
            </Text>
          </View>
        </View>
        <View
          style={[
            styles.warning,
            {
              backgroundColor: colors.elevated,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          <MaterialIcons name="vpn-key" size={19} color={colors.primary} />
          <Text
            style={[
              styles.warningText,
              { color: colors.muted, textAlign: isRTL ? "right" : "left" },
            ]}
          >
            لربط مفتاحك لاحقاً استخدم إعدادات الأسرار في المشروع. لا تشاركه في
            الرسائل ولا تحفظه في الحقول المحلية.
          </Text>
        </View>
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [
            styles.done,
            { backgroundColor: colors.primary, opacity: pressed ? 0.82 : 1 },
          ]}
        >
          <Text style={styles.doneText}>فهمت، المتابعة إلى المساعد</Text>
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
  hero: { borderRadius: 24, alignItems: "center", padding: 24, marginTop: 25 },
  heroIcon: {
    backgroundColor: "#5B5CE2",
    width: 58,
    height: 58,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 13,
  },
  heroTitle: { color: "#FFFFFF", fontSize: 20, fontWeight: "900" },
  heroText: {
    color: "#C7CDFF",
    textAlign: "center",
    fontSize: 12,
    lineHeight: 19,
    marginTop: 8,
    marginBottom: 15,
  },
  section: {
    marginTop: 22,
    marginBottom: 8,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 0.4,
  },
  option: {
    borderWidth: 1,
    borderRadius: 19,
    padding: 14,
    alignItems: "center",
    gap: 10,
    marginBottom: 9,
  },
  optionIcon: {
    width: 41,
    height: 41,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  optionTitle: { fontSize: 13, fontWeight: "900" },
  optionText: { fontSize: 11, lineHeight: 17, marginTop: 4 },
  warning: {
    borderRadius: 16,
    padding: 13,
    alignItems: "flex-start",
    gap: 8,
    marginTop: 8,
  },
  warningText: { flex: 1, fontSize: 11, lineHeight: 17 },
  done: {
    height: 52,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 19,
  },
  doneText: { color: "#FFFFFF", fontWeight: "900", fontSize: 13 },
});
