import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";

import { AppScreen, IconTap } from "@/components/siraj";
import { useSiraj, useSirajColors } from "@/lib/siraj-store";

export default function AddFriendScreen() {
  const router = useRouter();
  const { addFriend, isRTL } = useSiraj();
  const colors = useSirajColors();
  const [handle, setHandle] = useState("");
  const [error, setError] = useState("");
  const connect = () => {
    const chat = addFriend(handle);
    if (!chat) {
      setError("اكتب معرّفاً صالحاً، مثل @sara أو @sara.ali");
      return;
    }
    router.replace({
      pathname: "/chat/[id]",
      params: { id: chat.id },
    } as never);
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
        <Text style={[styles.pageTitle, { color: colors.text }]}>
          إضافة صديق
        </Text>
        <View style={{ width: 42 }} />
      </View>
      <View style={[styles.hero, { backgroundColor: colors.elevated }]}>
        <View style={[styles.iconWrap, { backgroundColor: colors.primary }]}>
          <MaterialIcons name="person-add-alt-1" size={31} color="#FFFFFF" />
        </View>
        <Text style={[styles.heroTitle, { color: colors.text }]}>
          التواصل يبدأ بمعرّف سراج
        </Text>
        <Text style={[styles.heroText, { color: colors.muted }]}>
          اكتب المعرّف الذي شاركه صديقك معك. لا تحتاج إلى رقم هاتف لبدء
          المحادثة.
        </Text>
      </View>
      <Text
        style={[
          styles.label,
          { color: colors.text, textAlign: isRTL ? "right" : "left" },
        ]}
      >
        معرّف سراج
      </Text>
      <View
        style={[
          styles.inputWrap,
          {
            borderColor: colors.border,
            backgroundColor: colors.surface,
            flexDirection: isRTL ? "row-reverse" : "row",
          },
        ]}
      >
        <MaterialIcons
          name="alternate-email"
          size={21}
          color={colors.primary}
        />
        <TextInput
          autoCapitalize="none"
          value={handle}
          onChangeText={(value) => {
            setHandle(value);
            setError("");
          }}
          placeholder="@sara.ali"
          placeholderTextColor={colors.muted}
          style={[
            styles.input,
            { color: colors.text, textAlign: isRTL ? "right" : "left" },
          ]}
          returnKeyType="done"
          onSubmitEditing={connect}
        />
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Pressable
        onPress={connect}
        style={({ pressed }) => [
          styles.cta,
          { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 },
        ]}
      >
        <Text style={styles.ctaText}>إضافة وفتح محادثة</Text>
        <MaterialIcons
          name={isRTL ? "arrow-back" : "arrow-forward"}
          size={20}
          color="#FFFFFF"
        />
      </Pressable>
      <View
        style={[
          styles.note,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            flexDirection: isRTL ? "row-reverse" : "row",
          },
        ]}
      >
        <MaterialIcons name="verified-user" size={19} color={colors.mint} />
        <Text
          style={[
            styles.noteText,
            { color: colors.muted, textAlign: isRTL ? "right" : "left" },
          ]}
        >
          يمكنك حظر أي حساب أو الإبلاغ عنه من ملفه في أي وقت.
        </Text>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  top: {
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 10,
  },
  pageTitle: { fontSize: 18, fontWeight: "900" },
  hero: {
    borderRadius: 26,
    padding: 24,
    alignItems: "center",
    marginTop: 30,
    marginBottom: 27,
  },
  iconWrap: {
    width: 66,
    height: 66,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
  },
  heroTitle: { fontSize: 20, fontWeight: "900" },
  heroText: { textAlign: "center", lineHeight: 21, marginTop: 9, fontSize: 13 },
  label: { fontSize: 13, fontWeight: "900", marginBottom: 9 },
  inputWrap: {
    height: 54,
    borderWidth: 1,
    borderRadius: 16,
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 14,
  },
  input: { fontSize: 15, height: "100%", flex: 1 },
  error: {
    color: "#D85757",
    fontSize: 12,
    marginTop: 8,
    fontWeight: "700",
    textAlign: "right",
  },
  cta: {
    height: 53,
    borderRadius: 17,
    marginTop: 17,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row-reverse",
    gap: 9,
  },
  ctaText: { color: "#FFFFFF", fontWeight: "900", fontSize: 14 },
  note: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 13,
    gap: 9,
    marginTop: 18,
    alignItems: "center",
  },
  noteText: { flex: 1, fontSize: 11, lineHeight: 17 },
});
