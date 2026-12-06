import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { AppScreen, IconTap, SectionTitle } from "@/components/siraj";
import { SpringPressable } from "@/components/ui/spring-pressable";
import { SIRAJ_FONTS } from "@/lib/design-tokens";
import { AppTheme, useSiraj, useSirajColors } from "@/lib/siraj-store";

const themes: {
  id: AppTheme;
  title: string;
  description: string;
  colors: [string, string, string];
}[] = [
  {
    id: "light",
    title: "الورق الدافئ · فاتح",
    description: "خلفية ورقية هادئة مع توهج سراج العنبري للاستخدام اليومي",
    colors: ["#F8F5EE", "#FFFFFF", "#D97706"],
  },
  {
    id: "dark",
    title: "سماء منتصف الليل · داكن",
    description: "تباين عميق ومريح للعين في الإضاءة المنخفضة",
    colors: ["#0C1020", "#141A30", "#F59E0B"],
  },
  {
    id: "amoled",
    title: "أسود عميق AMOLED",
    description: "خلفيات سوداء خالصة لشاشات OLED وAMOLED",
    colors: ["#000000", "#0F1322", "#F59E0B"],
  },
];

export default function AppearanceScreen() {
  const router = useRouter();
  const { state, setTheme, isRTL } = useSiraj();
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
          المظهر والشاشة
        </Text>
        <View style={{ width: 42 }} />
      </View>
      <SectionTitle eyebrow="هوية سراج" title="اختيار المظهر" />
      <Text
        style={[
          styles.intro,
          { color: colors.muted, textAlign: isRTL ? "right" : "left" },
        ]}
      >
        اختر الوضع الأنسب لبيئة الإضاءة وشاشة جهازك. يستخدم وضع AMOLED الأسود
        الخالص للخلفيات الرئيسية.
      </Text>
      <View style={styles.list}>
        {themes.map((option) => {
          const selected = state.theme === option.id;
          return (
            <SpringPressable
              key={option.id}
              onPress={() => setTheme(option.id)}
              style={[
                styles.option,
                {
                  backgroundColor: colors.surface,
                  borderColor: selected ? colors.primary : colors.border,
                  flexDirection: isRTL ? "row-reverse" : "row",
                },
              ]}
            >
              <View
                style={[styles.preview, { backgroundColor: option.colors[0] }]}
              >
                <View
                  style={[
                    styles.previewTop,
                    { backgroundColor: option.colors[1] },
                  ]}
                />
                <View
                  style={[
                    styles.previewLine,
                    { backgroundColor: option.colors[2] },
                  ]}
                />
                <View
                  style={[
                    styles.previewLineShort,
                    { backgroundColor: option.colors[2] },
                  ]}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.optionTitle,
                    { color: colors.text, textAlign: isRTL ? "right" : "left" },
                  ]}
                >
                  {option.title}
                </Text>
                <Text
                  style={[
                    styles.optionDescription,
                    {
                      color: colors.muted,
                      textAlign: isRTL ? "right" : "left",
                    },
                  ]}
                >
                  {option.description}
                </Text>
              </View>
              <MaterialIcons
                name={selected ? "check-circle" : "radio-button-unchecked"}
                size={23}
                color={selected ? colors.primary : colors.muted}
              />
            </SpringPressable>
          );
        })}
      </View>
      <View
        style={[
          styles.tip,
          {
            backgroundColor: colors.elevated,
            borderColor: colors.border,
            flexDirection: isRTL ? "row-reverse" : "row",
          },
        ]}
      >
        <MaterialIcons
          name="tips-and-updates"
          size={20}
          color={colors.primary}
        />
        <Text
          style={[
            styles.tipText,
            { color: colors.muted, textAlign: isRTL ? "right" : "left" },
          ]}
        >
          الوضع الأسود العميق يُظهر الخلفيات بالأسود الخالص ويحافظ على سطوع نص
          سراج وتوهجه العنبري المريح.
        </Text>
      </View>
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
  intro: {
    fontFamily: SIRAJ_FONTS.body,
    fontSize: 12,
    lineHeight: 19,
    marginTop: -9,
    marginBottom: 18,
  },
  list: { gap: 11 },
  option: {
    minHeight: 86,
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderWidth: 1.5,
    borderRadius: 19,
  },
  preview: {
    width: 52,
    height: 60,
    borderRadius: 13,
    padding: 6,
    borderWidth: 1,
    borderColor: "rgba(128,128,128,0.18)",
  },
  previewTop: { height: 10, borderRadius: 5, opacity: 0.92 },
  previewLine: { height: 7, borderRadius: 4, marginTop: 12, width: "100%" },
  previewLineShort: { height: 7, borderRadius: 4, marginTop: 5, width: "62%" },
  optionTitle: { fontFamily: SIRAJ_FONTS.displaySemi, fontSize: 13.5 },
  optionDescription: {
    fontFamily: SIRAJ_FONTS.body,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 3,
  },
  tip: {
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 16,
    padding: 13,
    marginTop: 20,
  },
  tipText: {
    flex: 1,
    fontFamily: SIRAJ_FONTS.body,
    fontSize: 11,
    lineHeight: 17,
  },
});
