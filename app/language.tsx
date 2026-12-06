import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";

import { AppScreen, IconTap } from "@/components/siraj";
import { languageOptions, useSiraj, useSirajColors } from "@/lib/siraj-store";

export default function LanguageScreen() {
  const router = useRouter();
  const { state, setLanguage, isRTL } = useSiraj();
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
        <Text style={[styles.title, { color: colors.text }]}>لغة التطبيق</Text>
        <View style={{ width: 42 }} />
      </View>
      <ScrollView
        style={{ direction: isRTL ? "rtl" : "ltr" }}
        contentContainerStyle={styles.content}
      >
        {languageOptions.map((language) => {
          const selected = state.language === language.id;
          return (
            <Pressable
              key={language.id}
              onPress={() => setLanguage(language.id)}
              style={({ pressed }) => [
                styles.row,
                {
                  backgroundColor: selected ? "#ECEBFF" : colors.surface,
                  borderColor: selected ? colors.primary : colors.border,
                  opacity: pressed ? 0.75 : 1,
                  flexDirection: language.rtl ? "row-reverse" : "row",
                },
              ]}
            >
              <View
                style={[
                  styles.symbol,
                  {
                    backgroundColor: selected
                      ? colors.primary
                      : colors.elevated,
                  },
                ]}
              >
                <Text
                  style={{
                    color: selected ? "#FFFFFF" : colors.text,
                    fontWeight: "900",
                  }}
                >
                  {language.id.toUpperCase()}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.name,
                    {
                      color: colors.text,
                      textAlign: language.rtl ? "right" : "left",
                    },
                  ]}
                >
                  {language.nativeLabel}
                </Text>
                <Text
                  style={[
                    styles.sub,
                    {
                      color: colors.muted,
                      textAlign: language.rtl ? "right" : "left",
                    },
                  ]}
                >
                  {language.rtl
                    ? "واجهة من اليمين إلى اليسار"
                    : "Left-to-right interface"}
                </Text>
              </View>
              {selected ? (
                <MaterialIcons
                  name="check-circle"
                  size={22}
                  color={colors.primary}
                />
              ) : null}
            </Pressable>
          );
        })}
        <Text
          style={[
            styles.note,
            { color: colors.muted, textAlign: isRTL ? "right" : "left" },
          ]}
        >
          تتبدل لغة الواجهة فوراً. العربية تضبط المحاذاة واتجاه العناصر من
          اليمين إلى اليسار.
        </Text>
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
  content: { paddingTop: 20, paddingBottom: 30, gap: 10 },
  row: {
    minHeight: 68,
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderRadius: 18,
    padding: 12,
  },
  symbol: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  name: { fontSize: 14, fontWeight: "900" },
  sub: { fontSize: 11, marginTop: 3 },
  note: { fontSize: 11, lineHeight: 17, marginTop: 14, paddingHorizontal: 4 },
});
