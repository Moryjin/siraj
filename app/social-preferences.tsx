import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";

import { AppScreen, IconTap } from "@/components/siraj";
import { feedInterestOptions, postVisibilityLabels } from "@/lib/social";
import { PostVisibility, useSiraj, useSirajColors } from "@/lib/siraj-store";

const visibilityOptions: PostVisibility[] = ["public", "friends", "only_me"];

export default function SocialPreferencesScreen() {
  const router = useRouter();
  const { state, setDefaultPostVisibility, setFeedInterests, isRTL } =
    useSiraj();
  const colors = useSirajColors();
  const toggleInterest = (interest: string) =>
    setFeedInterests(
      state.feedInterests.includes(interest)
        ? state.feedInterests.filter((item) => item !== interest)
        : [...state.feedInterests, interest],
    );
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
          المنشورات ومن أجلك
        </Text>
        <View style={{ width: 42 }} />
      </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={[styles.hero, { backgroundColor: "#25265B" }]}>
          <MaterialIcons name="tune" size={28} color="#FFFFFF" />
          <Text style={styles.heroTitle}>تخصيص هادئ وواضح</Text>
          <Text style={styles.heroText}>
            تتحكم هنا بجمهور منشوراتك الافتراضي وبالموضوعات التي تفضّل ظهورها
            أولاً في صفحة من أجلك.
          </Text>
        </View>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text
            style={[
              styles.sectionTitle,
              { color: colors.text, textAlign: isRTL ? "right" : "left" },
            ]}
          >
            خصوصية المنشور الافتراضية
          </Text>
          <Text
            style={[
              styles.sectionSub,
              { color: colors.muted, textAlign: isRTL ? "right" : "left" },
            ]}
          >
            يمكنك تغيير هذا الاختيار لكل منشور قبل النشر.
          </Text>
          <View style={styles.visibilityList}>
            {visibilityOptions.map((visibility) => {
              const item = postVisibilityLabels[visibility];
              const selected = state.defaultPostVisibility === visibility;
              return (
                <Pressable
                  key={visibility}
                  onPress={() => setDefaultPostVisibility(visibility)}
                  style={[
                    styles.visibility,
                    {
                      borderColor: selected ? colors.primary : colors.border,
                      backgroundColor: selected ? "#ECEBFF" : colors.elevated,
                      flexDirection: isRTL ? "row-reverse" : "row",
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.radio,
                      { borderColor: selected ? colors.primary : colors.muted },
                    ]}
                  >
                    {selected ? (
                      <View
                        style={[
                          styles.radioValue,
                          { backgroundColor: colors.primary },
                        ]}
                      />
                    ) : null}
                  </View>
                  <MaterialIcons
                    name={item.icon}
                    size={19}
                    color={selected ? colors.primary : colors.muted}
                  />
                  <Text
                    style={[
                      styles.visibilityText,
                      {
                        color: selected ? colors.primary : colors.text,
                        textAlign: isRTL ? "right" : "left",
                      },
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text
            style={[
              styles.sectionTitle,
              { color: colors.text, textAlign: isRTL ? "right" : "left" },
            ]}
          >
            اهتمامات صفحة من أجلك
          </Text>
          <Text
            style={[
              styles.sectionSub,
              { color: colors.muted, textAlign: isRTL ? "right" : "left" },
            ]}
          >
            تُعطى المنشورات المطابقة لهذه الموضوعات أولوية أكبر. تتعلم الصفحة
            أيضاً من إعجاباتك وحفظك للمنشورات.
          </Text>
          <View
            style={[
              styles.chips,
              { flexDirection: isRTL ? "row-reverse" : "row" },
            ]}
          >
            {feedInterestOptions.map((interest) => {
              const selected = state.feedInterests.includes(interest.id);
              return (
                <Pressable
                  key={interest.id}
                  onPress={() => toggleInterest(interest.id)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: selected
                        ? colors.primary
                        : colors.elevated,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: selected ? "#FFFFFF" : colors.text },
                    ]}
                  >
                    {interest.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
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
  content: { paddingVertical: 20, paddingBottom: 36 },
  hero: { borderRadius: 22, padding: 19, alignItems: "center" },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "900",
    marginTop: 9,
  },
  heroText: {
    color: "#C9D0FF",
    fontSize: 11,
    lineHeight: 17,
    textAlign: "center",
    marginTop: 6,
  },
  card: { borderWidth: 1, borderRadius: 20, padding: 15, marginTop: 14 },
  sectionTitle: { fontSize: 14, fontWeight: "900" },
  sectionSub: { fontSize: 11, lineHeight: 17, marginTop: 5 },
  visibilityList: { gap: 8, marginTop: 14 },
  visibility: {
    minHeight: 50,
    borderWidth: 1,
    borderRadius: 15,
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 12,
  },
  radio: {
    width: 19,
    height: 19,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  radioValue: { width: 9, height: 9, borderRadius: 5 },
  visibilityText: { flex: 1, fontSize: 12, fontWeight: "800" },
  chips: { flexWrap: "wrap", gap: 8, marginTop: 14 },
  chip: { borderRadius: 99, paddingHorizontal: 12, paddingVertical: 8 },
  chipText: { fontSize: 11, fontWeight: "900" },
});
