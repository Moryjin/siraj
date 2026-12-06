import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

import { BrandMark } from "@/components/siraj";

const features = [
  {
    icon: "lock-outline" as const,
    title: "خصوصية أولاً",
    description: "محادثات خاصة ومساحة خفية وإعدادات مفهومة.",
  },
  {
    icon: "groups" as const,
    title: "مساحة اجتماعية",
    description: "موجز ومجتمعات وحالات قصيرة تركز على ما يهمك.",
  },
  {
    icon: "auto-awesome" as const,
    title: "مساعد ذكي",
    description: "صياغة وتلخيص وأفكار سريعة داخل تجربتك اليومية.",
  },
  {
    icon: "devices" as const,
    title: "متصل أو محلي",
    description: "غرف محلية وبلوتوث وخيارات اتصال متدرجة.",
  },
];

export default function SirajWebsite() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const wide = width >= 740;
  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingHorizontal: wide ? 42 : 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.nav, { maxWidth: wide ? 1040 : 620 }]}>
          <View style={styles.brandLine}>
            <BrandMark size={38} />
            <Text style={styles.brand}>سراج</Text>
          </View>
          <Pressable
            onPress={() => router.push("/welcome" as never)}
            style={({ pressed }) => [
              styles.navButton,
              { opacity: pressed ? 0.78 : 1 },
            ]}
          >
            <Text style={styles.navButtonText}>ابدأ الآن</Text>
            <MaterialIcons name="arrow-back" size={17} color="#FFFFFF" />
          </Pressable>
        </View>

        <View
          style={[
            styles.hero,
            {
              maxWidth: wide ? 1040 : 620,
              flexDirection: wide ? "row-reverse" : "column",
            },
          ]}
        >
          <View
            style={[
              styles.heroCopy,
              { alignItems: wide ? "flex-end" : "center" },
            ]}
          >
            <View style={styles.eyebrow}>
              <View style={styles.liveDot} />
              <Text style={styles.eyebrowText}>مراسلة عربية على طريقتك</Text>
            </View>
            <Text
              style={[
                styles.heroTitle,
                { textAlign: wide ? "right" : "center" },
              ]}
            >
              مساحة أهدأ{"\n"}لحديثك ومجتمعك
            </Text>
            <Text
              style={[
                styles.heroText,
                { textAlign: wide ? "right" : "center" },
              ]}
            >
              سراج يجمع المحادثات الخاصة والمجتمعات والمساعد الذكي في تجربة
              عربية واضحة، بلا تعقيد وبمساحة تمنحك التركيز.
            </Text>
            <View
              style={[
                styles.heroActions,
                { flexDirection: wide ? "row-reverse" : "row" },
              ]}
            >
              <Pressable
                onPress={() => router.push("/welcome" as never)}
                style={({ pressed }) => [
                  styles.primaryButton,
                  { opacity: pressed ? 0.82 : 1 },
                ]}
              >
                <Text style={styles.primaryButtonText}>أنشئ حسابك</Text>
                <MaterialIcons name="arrow-back" size={18} color="#25265B" />
              </Pressable>
              <Pressable
                onPress={() => router.push("/(tabs)" as never)}
                style={({ pressed }) => [
                  styles.secondaryButton,
                  { opacity: pressed ? 0.68 : 1 },
                ]}
              >
                <Text style={styles.secondaryButtonText}>استكشف سراج</Text>
              </Pressable>
            </View>
          </View>
          <View style={styles.preview}>
            <View style={styles.previewTop}>
              <View style={styles.previewAvatar}>
                <Text style={styles.previewAvatarText}>س</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.previewName}>مساعد سراج</Text>
                <Text style={styles.previewMeta}>جاهز لمساعدتك الآن</Text>
              </View>
              <MaterialIcons name="more-horiz" size={22} color="#9FA7C8" />
            </View>
            <View style={styles.previewBubble}>
              <Text style={styles.previewBubbleText}>
                كيف أرتب أفكاري قبل نشرها في المجتمع؟
              </Text>
            </View>
            <View style={styles.previewReply}>
              <Text style={styles.previewReplyText}>
                ابدأ بعنوان واضح، ثم أضف فكرة واحدة ومثالاً صغيراً. سأساعدك في
                الصياغة.
              </Text>
            </View>
            <View style={styles.previewComposer}>
              <MaterialIcons name="add" size={19} color="#D97706" />
              <Text style={styles.previewPlaceholder}>اكتب طلبك هنا</Text>
              <View style={styles.previewSend}>
                <MaterialIcons name="arrow-upward" size={16} color="#FFFFFF" />
              </View>
            </View>
          </View>
        </View>

        <View
          style={[
            styles.stats,
            {
              maxWidth: wide ? 1040 : 620,
              flexDirection: wide ? "row-reverse" : "row",
            },
          ]}
        >
          <View style={styles.stat}>
            <Text style={styles.statValue}>عربية أولاً</Text>
            <Text style={styles.statLabel}>واجهة RTL متسقة</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>خاصة ومحلية</Text>
            <Text style={styles.statLabel}>خيارات اتصال مرنة</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>على وتيرتك</Text>
            <Text style={styles.statLabel}>مظهر هادئ وAMOLED</Text>
          </View>
        </View>

        <View style={[styles.featuresSection, { maxWidth: wide ? 1040 : 620 }]}>
          <Text style={styles.sectionEyebrow}>لماذا سراج</Text>
          <Text style={styles.sectionTitle}>
            مصمم ليبقى قريباً منك، لا فوقك
          </Text>
          <View
            style={[
              styles.featureGrid,
              { flexDirection: wide ? "row-reverse" : "column" },
            ]}
          >
            {features.map((feature) => (
              <View
                key={feature.title}
                style={[styles.featureCard, { width: wide ? "24%" : "100%" }]}
              >
                <View style={styles.featureIcon}>
                  <MaterialIcons
                    name={feature.icon}
                    size={23}
                    color="#D97706"
                  />
                </View>
                <Text style={styles.featureTitle}>{feature.title}</Text>
                <Text style={styles.featureText}>{feature.description}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={[styles.finalCta, { maxWidth: wide ? 1040 : 620 }]}>
          <View>
            <Text style={styles.finalTitle}>ابدأ مساحة سراج الخاصة بك</Text>
            <Text style={styles.finalText}>
              أنشئ حساباً، اختر معرّفك، وابدأ حديثك بهدوء.
            </Text>
          </View>
          <Pressable
            onPress={() => router.push("/welcome" as never)}
            style={({ pressed }) => [
              styles.finalButton,
              { opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <Text style={styles.finalButtonText}>البدء</Text>
            <MaterialIcons name="arrow-back" size={17} color="#25265B" />
          </Pressable>
        </View>
        <Text style={styles.footer}>سراج · مراسلة خاصة، على طريقتك</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#F7F8FC" },
  content: { alignItems: "center", paddingBottom: 42 },
  nav: {
    width: "100%",
    minHeight: 76,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brandLine: { flexDirection: "row-reverse", alignItems: "center", gap: 9 },
  brand: { color: "#20214E", fontSize: 21, fontWeight: "900" },
  navButton: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#D97706",
    borderRadius: 13,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  navButtonText: { color: "#FFFFFF", fontSize: 12, fontWeight: "900" },
  hero: {
    width: "100%",
    backgroundColor: "#23245C",
    borderRadius: 30,
    padding: 24,
    gap: 22,
    overflow: "hidden",
    shadowColor: "#25265B",
    shadowOpacity: 0.18,
    shadowRadius: 18,
    elevation: 4,
  },
  heroCopy: { flex: 1, justifyContent: "center" },
  eyebrow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#BDEFE1" },
  eyebrowText: { color: "#DDE2FF", fontSize: 10, fontWeight: "900" },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 34,
    lineHeight: 43,
    fontWeight: "900",
    marginTop: 15,
  },
  heroText: {
    color: "#C8D0FC",
    fontSize: 13,
    lineHeight: 21,
    marginTop: 12,
    maxWidth: 460,
  },
  heroActions: { gap: 9, marginTop: 19, flexWrap: "wrap" },
  primaryButton: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#BDEFE1",
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: 13,
  },
  primaryButtonText: { color: "#25265B", fontSize: 12, fontWeight: "900" },
  secondaryButton: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.22)",
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: 13,
  },
  secondaryButtonText: { color: "#FFFFFF", fontSize: 12, fontWeight: "900" },
  preview: {
    flex: 1,
    width: "100%",
    maxWidth: 410,
    alignSelf: "center",
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 22,
    shadowColor: "#13144A",
    shadowOpacity: 0.3,
    shadowRadius: 14,
    elevation: 3,
  },
  previewTop: { flexDirection: "row-reverse", alignItems: "center", gap: 9 },
  previewAvatar: {
    width: 36,
    height: 36,
    borderRadius: 13,
    backgroundColor: "#D97706",
    alignItems: "center",
    justifyContent: "center",
  },
  previewAvatarText: { color: "#FFFFFF", fontWeight: "900", fontSize: 18 },
  previewName: {
    color: "#242553",
    fontSize: 13,
    fontWeight: "900",
    textAlign: "right",
  },
  previewMeta: {
    color: "#7C83A4",
    fontSize: 9,
    marginTop: 2,
    textAlign: "right",
  },
  previewBubble: {
    alignSelf: "flex-end",
    backgroundColor: "#F0F1FF",
    borderRadius: 14,
    borderTopRightRadius: 4,
    padding: 10,
    marginTop: 16,
    maxWidth: "88%",
  },
  previewBubbleText: {
    color: "#37386E",
    fontSize: 11,
    lineHeight: 17,
    textAlign: "right",
  },
  previewReply: {
    alignSelf: "flex-start",
    backgroundColor: "#F6F7FA",
    borderRadius: 14,
    borderTopLeftRadius: 4,
    padding: 10,
    marginTop: 8,
    maxWidth: "90%",
  },
  previewReplyText: {
    color: "#5F6683",
    fontSize: 11,
    lineHeight: 17,
    textAlign: "right",
  },
  previewComposer: {
    minHeight: 42,
    marginTop: 15,
    borderWidth: 1,
    borderColor: "#E2E5F0",
    borderRadius: 13,
    paddingHorizontal: 9,
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
  },
  previewPlaceholder: {
    flex: 1,
    color: "#9AA1B8",
    fontSize: 10,
    textAlign: "right",
  },
  previewSend: {
    width: 27,
    height: 27,
    borderRadius: 9,
    backgroundColor: "#D97706",
    alignItems: "center",
    justifyContent: "center",
  },
  stats: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    paddingVertical: 18,
    paddingHorizontal: 8,
    marginTop: 14,
    alignItems: "center",
    justifyContent: "space-around",
  },
  stat: { flex: 1, alignItems: "center", paddingHorizontal: 5 },
  statValue: {
    color: "#27285A",
    fontSize: 12,
    fontWeight: "900",
    textAlign: "center",
  },
  statLabel: {
    color: "#858DA9",
    fontSize: 9,
    marginTop: 4,
    textAlign: "center",
  },
  statDivider: { height: 26, width: 1, backgroundColor: "#E8EAF2" },
  featuresSection: { width: "100%", marginTop: 42 },
  sectionEyebrow: {
    color: "#D97706",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1,
    textAlign: "center",
  },
  sectionTitle: {
    color: "#27285A",
    fontSize: 24,
    lineHeight: 33,
    fontWeight: "900",
    textAlign: "center",
    marginTop: 7,
  },
  featureGrid: {
    gap: 10,
    marginTop: 20,
    width: "100%",
    justifyContent: "space-between",
  },
  featureCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E8EAF2",
    borderRadius: 20,
    padding: 15,
    minHeight: 160,
  },
  featureIcon: {
    width: 42,
    height: 42,
    borderRadius: 15,
    backgroundColor: "#F0F1FF",
    alignItems: "center",
    justifyContent: "center",
  },
  featureTitle: {
    color: "#292A5C",
    fontSize: 13,
    fontWeight: "900",
    textAlign: "right",
    marginTop: 14,
  },
  featureText: {
    color: "#7B839F",
    fontSize: 10,
    lineHeight: 16,
    textAlign: "right",
    marginTop: 6,
  },
  finalCta: {
    width: "100%",
    backgroundColor: "#E7F7F1",
    borderRadius: 24,
    padding: 20,
    marginTop: 42,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 15,
  },
  finalTitle: {
    color: "#1D554B",
    fontSize: 17,
    fontWeight: "900",
    textAlign: "right",
  },
  finalText: {
    color: "#527C73",
    fontSize: 11,
    marginTop: 5,
    textAlign: "right",
  },
  finalButton: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#BDEFE1",
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 12,
  },
  finalButtonText: { color: "#25265B", fontSize: 11, fontWeight: "900" },
  footer: {
    color: "#8C94B0",
    fontSize: 10,
    fontWeight: "700",
    marginTop: 30,
    textAlign: "center",
  },
});
