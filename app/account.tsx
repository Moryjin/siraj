import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";

import { AppScreen, IconTap } from "@/components/siraj";
import { SirajIdField } from "@/components/siraj-id-field";
import {
  isLocalSirajIdAvailable,
  normalizeSirajId,
  validateSirajId,
} from "@/lib/siraj-id";
import { useSiraj, useSirajColors } from "@/lib/siraj-store";
import { saveEmailCredential, verifyEmailCredential } from "@/lib/secure-vault";
import { isSupabaseConfigured } from "@/lib/supabase";
import {
  createSupabaseAccount,
  signInSupabaseAccount,
} from "@/lib/supabase-auth";

export default function AccountScreen() {
  const router = useRouter();
  const { state, setProfile, isRTL } = useSiraj();
  const colors = useSirajColors();
  const [mode, setMode] = useState<"login" | "create">(
    state.profile.email ? "login" : "create",
  );
  const [name, setName] = useState(state.profile.name);
  const [handle, setHandle] = useState(state.profile.id);
  const [email, setEmail] = useState(state.profile.email);
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const knownIds = state.chats.map((chat) => chat.handle);
  const submit = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      setNotice("أدخل بريداً إلكترونياً صحيحاً.");
      return;
    }
    if (password.length < 6) {
      setNotice("كلمة المرور يجب أن تكون 6 أحرف على الأقل.");
      return;
    }
    if (mode === "create" && name.trim().length < 2) {
      setNotice("أدخل اسماً ظاهراً لا يقل عن حرفين.");
      return;
    }
    if (mode === "create" && validateSirajId(handle)) {
      setNotice("أكمل اختيار معرّف إنجليزي صالح قبل المتابعة.");
      return;
    }
    if (mode === "create" && !isLocalSirajIdAvailable(handle, knownIds)) {
      setNotice("هذا المعرّف مستخدم محلياً. اختر اقتراحاً آخر.");
      return;
    }
    setBusy(true);
    setNotice("");
    try {
      if (isSupabaseConfigured) {
        if (mode === "login")
          await signInSupabaseAccount(normalizedEmail, password);
        else
          await createSupabaseAccount(normalizedEmail, password, name.trim());
      } else if (mode === "login") {
        const valid = await verifyEmailCredential(normalizedEmail, password);
        if (!valid) {
          setNotice(
            "لم تتطابق بيانات الدخول المحلية. أنشئ حساباً جديداً أو تحقق من البريد وكلمة المرور.",
          );
          return;
        }
      } else await saveEmailCredential(normalizedEmail, password);
      const label =
        mode === "create"
          ? name.trim()
          : state.profile.name || normalizedEmail.split("@")[0];
      setProfile({
        name: label,
        email: normalizedEmail,
        id:
          mode === "create"
            ? handle
            : state.profile.id || normalizeSirajId(label),
        created: true,
      });
      router.replace("/(tabs)");
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : "تعذر إتمام الحساب. حاول مجدداً.",
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <AppScreen>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View
          style={[styles.top, { flexDirection: isRTL ? "row-reverse" : "row" }]}
        >
          <IconTap
            icon={isRTL ? "arrow-forward" : "arrow-back"}
            label="رجوع"
            onPress={() => router.back()}
          />
          <Text style={[styles.title, { color: colors.text }]}>
            الحساب والبريد
          </Text>
          <View style={{ width: 42 }} />
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={[styles.hero, { backgroundColor: colors.elevated }]}>
            <MaterialIcons
              name={isSupabaseConfigured ? "cloud-done" : "mark-email-read"}
              size={29}
              color={colors.primary}
            />
            <Text style={[styles.heroTitle, { color: colors.text }]}>
              حسابك في سراج
            </Text>
            <Text style={[styles.heroSub, { color: colors.muted }]}>
              {isSupabaseConfigured
                ? "المزامنة السحابية جاهزة عبر حساب البريد الإلكتروني."
                : "بيانات الدخول تحفظ محلياً وبأمان على هذا الجهاز إلى أن تُضبط المزامنة السحابية."}
            </Text>
          </View>
          <View
            style={[
              styles.tabs,
              {
                backgroundColor: colors.elevated,
                flexDirection: isRTL ? "row-reverse" : "row",
              },
            ]}
          >
            {(["login", "create"] as const).map((item) => (
              <Pressable
                key={item}
                onPress={() => {
                  setMode(item);
                  setNotice("");
                }}
                style={[
                  styles.tab,
                  {
                    backgroundColor:
                      mode === item ? colors.surface : "transparent",
                  },
                ]}
              >
                <Text
                  style={{
                    color: mode === item ? colors.primary : colors.muted,
                    fontWeight: "900",
                  }}
                >
                  {item === "login" ? "تسجيل الدخول" : "إنشاء حساب"}
                </Text>
              </Pressable>
            ))}
          </View>
          <View
            style={[
              styles.form,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            {mode === "create" ? (
              <>
                <Text
                  style={[
                    styles.label,
                    { color: colors.text, textAlign: isRTL ? "right" : "left" },
                  ]}
                >
                  الاسم الظاهر
                </Text>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="مثال: سارة أحمد"
                  placeholderTextColor={colors.muted}
                  style={[
                    styles.input,
                    {
                      color: colors.text,
                      borderColor: colors.border,
                      textAlign: isRTL ? "right" : "left",
                    },
                  ]}
                />
                <SirajIdField
                  value={handle}
                  onChange={setHandle}
                  seed={name || email.split("@")[0]}
                  knownIds={knownIds}
                />
              </>
            ) : null}
            <Text
              style={[
                styles.label,
                { color: colors.text, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              البريد الإلكتروني
            </Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="name@example.com"
              placeholderTextColor={colors.muted}
              autoCapitalize="none"
              keyboardType="email-address"
              style={[
                styles.input,
                {
                  color: colors.text,
                  borderColor: colors.border,
                  textAlign: "left",
                },
              ]}
            />
            <Text
              style={[
                styles.label,
                { color: colors.text, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              كلمة المرور
            </Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="6 أحرف على الأقل"
              placeholderTextColor={colors.muted}
              secureTextEntry
              style={[
                styles.input,
                {
                  color: colors.text,
                  borderColor: colors.border,
                  textAlign: "left",
                },
              ]}
              onSubmitEditing={submit}
            />
            {notice ? (
              <Text
                style={[styles.notice, { textAlign: isRTL ? "right" : "left" }]}
              >
                {notice}
              </Text>
            ) : null}
            <Pressable
              disabled={busy}
              onPress={submit}
              style={({ pressed }) => [
                styles.cta,
                {
                  backgroundColor: colors.primary,
                  opacity: pressed || busy ? 0.7 : 1,
                },
              ]}
            >
              <Text style={styles.ctaText}>
                {busy
                  ? "جارٍ التحقق…"
                  : mode === "login"
                    ? "دخول إلى سراج"
                    : "إنشاء حساب سراج"}
              </Text>
            </Pressable>
          </View>
          <Text
            style={[
              styles.footnote,
              { color: colors.muted, textAlign: isRTL ? "right" : "left" },
            ]}
          >
            المعرّف إنجليزي فقط لسهولة الإضافة. التحقق من التوفر محلي في هذه
            النسخة، ويتوسع تلقائياً إلى تحقق خادمي عند تفعيل المزامنة.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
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
  content: { paddingTop: 20, paddingBottom: 35 },
  hero: { alignItems: "center", padding: 21, borderRadius: 21 },
  heroTitle: { fontSize: 17, fontWeight: "900", marginTop: 9 },
  heroSub: { textAlign: "center", fontSize: 11, lineHeight: 17, marginTop: 6 },
  tabs: { padding: 4, borderRadius: 15, marginTop: 17 },
  tab: { flex: 1, borderRadius: 11, paddingVertical: 11, alignItems: "center" },
  form: { marginTop: 13, borderWidth: 1, borderRadius: 20, padding: 16 },
  label: { fontSize: 12, fontWeight: "900", marginBottom: 7, marginTop: 5 },
  input: {
    height: 50,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 13,
    marginBottom: 13,
    fontSize: 14,
  },
  notice: {
    color: "#C24D4D",
    fontSize: 11,
    lineHeight: 16,
    marginTop: -4,
    marginBottom: 9,
  },
  cta: {
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 15,
    marginTop: 4,
  },
  ctaText: { color: "#FFFFFF", fontSize: 14, fontWeight: "900" },
  footnote: {
    fontSize: 10,
    lineHeight: 16,
    marginTop: 15,
    paddingHorizontal: 5,
  },
});
