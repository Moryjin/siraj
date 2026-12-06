import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { AppScreen, IconTap, SectionTitle } from "@/components/siraj";
import { AppTheme, useSiraj, useSirajColors } from "@/lib/siraj-store";

const themes: {
  id: AppTheme;
  title: string;
  description: string;
  colors: [string, string, string];
}[] = [
  {
    id: "light",
    title: "فاتح",
    description: "ألوان هادئة للاستخدام اليومي",
    colors: ["#F7F8FC", "#FFFFFF", "#5B5CE2"],
  },
  {
    id: "dark",
    title: "داكن",
    description: "تباين مريح في الإضاءة المنخفضة",
    colors: ["#111827", "#1B2433", "#8586FF"],
  },
  {
    id: "amoled",
    title: "أسود عميق AMOLED",
    description: "خلفيات سوداء خالصة لشاشات AMOLED وOLED",
    colors: ["#000000", "#121212", "#A5A6FF"],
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
      <SectionTitle eyebrow="DISPLAY" title="اختيار المظهر" />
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
            <Pressable
              key={option.id}
              onPress={() => setTheme(option.id)}
              style={({ pressed }) => [
                styles.option,
                {
                  backgroundColor: colors.surface,
                  borderColor: selected ? colors.primary : colors.border,
                  opacity: pressed ? 0.76 : 1,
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
            </Pressable>
          );
        })}
      </View>
      <View
        style={[
          styles.tip,
          {
            backgroundColor:
              state.theme === "amoled" ? "#121212" : colors.elevated,
            borderColor: state.theme === "amoled" ? "#252525" : colors.border,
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
          الوضع الأسود العميق يُظهر الخلفيات بالأسود الخالص، لكنه لا يغيّر سطوع
          الشاشة الذي تضبطه من جهازك.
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
  title: { fontSize: 18, fontWeight: "900" },
  intro: { fontSize: 11, lineHeight: 18, marginTop: -9, marginBottom: 18 },
  list: { gap: 11 },
  option: {
    minHeight: 86,
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderWidth: 1.5,
    borderRadius: 19,
  },
  preview: { width: 52, height: 60, borderRadius: 13, padding: 6 },
  previewTop: { height: 10, borderRadius: 5, opacity: 0.92 },
  previewLine: { height: 7, borderRadius: 4, marginTop: 12, width: "100%" },
  previewLineShort: { height: 7, borderRadius: 4, marginTop: 5, width: "62%" },
  optionTitle: { fontSize: 13, fontWeight: "900" },
  optionDescription: { fontSize: 10, lineHeight: 15, marginTop: 3 },
  tip: {
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
    marginTop: 20,
  },
  tipText: { flex: 1, fontSize: 10, lineHeight: 16 },
});
