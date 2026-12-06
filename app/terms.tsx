import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";

import { AppScreen, IconTap } from "@/components/siraj";
import { useSiraj, useSirajColors } from "@/lib/siraj-store";

const sections = [
  [
    "ملخص عادل",
    "سراج مساحة للمراسلة والتواصل. لك الحق في معرفة ما نحفظه، تعديل بياناتك المحلية، وإيقاف استخدام التطبيق متى شئت.",
  ],
  [
    "خصوصيتك",
    "لا نبيع محتوى رسائلك. المحادثات في هذه النسخة تحفظ محلياً ما لم تفعل خدمة مزامنة صريحة. المحادثات المخفية وقفلها حماية محلية وليسا بديلاً عن تشفير طرفي مدقق.",
  ],
  [
    "استخدام مقبول",
    "لا تستخدم سراج للإيذاء أو الاحتيال أو انتحال الآخرين أو نشر محتوى غير قانوني. نوفر الإبلاغ والحظر لتقليل الضرر، ونراجع البلاغات فقط عند تشغيل خدمة خادمة مناسبة.",
  ],
  [
    "الذكاء الاصطناعي",
    "عند استخدام مساعد سراج، يرسل طلبك إلى مزود الذكاء الاصطناعي عبر خادم التطبيق. لا تضع معلومات شديدة الحساسية في أي طلب للذكاء الاصطناعي.",
  ],
  [
    "المراسلة المحلية",
    "وضع الشبكة المحلية يرسل رسائل بين أجهزة متصلة بالشبكة نفسها. لا يعد هذا الوضع بوصول عالمي أو نسخ احتياطي خارج الراوتر.",
  ],
  [
    "التغييرات والحقوق",
    "سنشرح التغييرات الجوهرية بوضوح داخل التطبيق. لك حق الوصول إلى بياناتك المحلية وتصديرها أو حذفها عندما تتوفر الأدوات المقابلة. هذه اتفاقية مبسطة وليست بديلاً عن استشارة قانونية محلية.",
  ],
];
export default function TermsScreen() {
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
          اتفاقية الاستخدام
        </Text>
        <View style={{ width: 42 }} />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.hero, { backgroundColor: colors.elevated }]}>
          <MaterialIcons name="balance" size={28} color={colors.primary} />
          <Text style={[styles.heroTitle, { color: colors.text }]}>
            اتفاقية واضحة وعادلة
          </Text>
          <Text style={[styles.heroSub, { color: colors.muted }]}>
            آخر تحديث: أغسطس 2026
          </Text>
        </View>
        {sections.map(([title, text]) => (
          <View
            key={title}
            style={[
              styles.section,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text
              style={[
                styles.sectionTitle,
                { color: colors.text, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              {title}
            </Text>
            <Text
              style={[
                styles.sectionText,
                { color: colors.muted, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              {text}
            </Text>
          </View>
        ))}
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
  title: { fontSize: 18, fontWeight: "900" },
  content: { paddingTop: 20, paddingBottom: 36, gap: 11 },
  hero: { alignItems: "center", padding: 20, borderRadius: 20 },
  heroTitle: { fontSize: 17, fontWeight: "900", marginTop: 8 },
  heroSub: { fontSize: 11, marginTop: 4 },
  section: { borderWidth: 1, borderRadius: 18, padding: 15 },
  sectionTitle: { fontSize: 14, fontWeight: "900", marginBottom: 7 },
  sectionText: { fontSize: 12, lineHeight: 20 },
});
