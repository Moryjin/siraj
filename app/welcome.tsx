import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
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
import { SafeAreaView } from "react-native-safe-area-context";

import { BrandMark, StatusPill } from "@/components/siraj";
import { SirajIdField } from "@/components/siraj-id-field";
import { SpringPressable } from "@/components/ui/spring-pressable";
import { SIRAJ_FONTS, SIRAJ_RADII } from "@/lib/design-tokens";
import { saveEmailCredential, verifyEmailCredential } from "@/lib/secure-vault";
import {
  isLocalSirajIdAvailable,
  normalizeSirajId,
  validateSirajId,
} from "@/lib/siraj-id";
import { useSiraj, useSirajColors } from "@/lib/siraj-store";
import { isSupabaseConfigured } from "@/lib/supabase";
import { createSupabaseAccount, signInSupabaseAccount } from "@/lib/supabase-auth";

export default function WelcomeScreen() {
  const router = useRouter();
  const { setProfile, state, isRTL } = useSiraj();
  const colors = useSirajColors();
  const [mode, setMode] = useState<"create" | "login">("create");
  const [name, setName] = useState("");
  const [handle, setHandle] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const knownIds = state.chats.map((chat) => chat.handle);

  const continueToApp = async () => {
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
      setNotice("أدخل اسماً لا يقل عن حرفين للمتابعة.");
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
        if (mode === "login") {
          await signInSupabaseAccount(normalizedEmail, password);
        } else {
          await createSupabaseAccount(normalizedEmail, password, name.trim());
        }
      } else if (mode === "login") {
        if (!(await verifyEmailCredential(normalizedEmail, password))) {
          setNotice(
            "لم تتطابق بيانات الدخول المحلية. أنشئ حساباً جديداً أو تحقق من البيانات.",
          );
          return;
        }
      } else {
        await saveEmailCredential(normalizedEmail, password);
      }

      const label =
        mode === "create"
          ? name.trim()
          : state.profile.name || normalizedEmail.split("@")[0];
      const id =
        mode === "create"
          ? handle
          : state.profile.id || normalizeSirajId(label);
      setProfile({ name: label, email: normalizedEmail, id, created: true });
      router.replace("/(tabs)");
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : "تعذر إتمام الدخول. حاول مجدداً.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={["top", "bottom", "left", "right"]}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.hero}>
            <BrandMark size={64} />
            <View style={styles.pillWrap}>
              <StatusPill
                text={isSupabaseConfigured ? "سراج v2.0 · مزامنة فورية" : "سراج v2.0 · عربي أولاً"}
                tone={isSupabaseConfigured ? "mint" : "primary"}
              />
            </View>
            <Text style={[styles.heroTitle, { color: colors.text }]}>
              مساحة أهدأ لحديثك
            </Text>
            <Text style={[styles.heroSub, { color: colors.muted }]}>
              مراسلة عربية خاصة، غرف محلية دون إنترنت، وهوية تتحكم بها بالكامل.
            </Text>
          </View>

          <View
            style={[
              styles.mode,
              {
                backgroundColor: colors.elevated,
                borderColor: colors.border,
                flexDirection: isRTL ? "row-reverse" : "row",
              },
            ]}
          >
            {(["create", "login"] as const).map((item) => {
              const active = mode === item;
              return (
                <Pressable
                  key={item}
                  onPress={() => {
                    setMode(item);
                    setNotice("");
                  }}
                  style={[
                    styles.modeButton,
                    {
                      backgroundColor: active ? colors.surface : "transparent",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.modeText,
                      { color: active ? colors.primary : colors.muted },
                    ]}
                  >
                    {item === "create" ? "إنشاء حساب" : "تسجيل الدخول"}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View
            style={[
              styles.card,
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
                  onChangeText={(value) => {
                    setName(value);
                    setNotice("");
                  }}
                  placeholder="مثال: سارة أحمد"
                  placeholderTextColor={colors.muted}
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.border,
                      color: colors.text,
                      textAlign: isRTL ? "right" : "left",
                    },
                  ]}
                  returnKeyType="next"
                />
                <SirajIdField
                  value={handle}
                  onChange={(value) => {
                    setHandle(value);
                    setNotice("");
                  }}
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
              onChangeText={(value) => {
                setEmail(value);
                setNotice("");
              }}
              placeholder="name@example.com"
              placeholderTextColor={colors.muted}
              autoCapitalize="none"
              keyboardType="email-address"
              style={[
                styles.input,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  color: colors.text,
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
              onChangeText={(value) => {
                setPassword(value);
                setNotice("");
              }}
              placeholder="6 أحرف على الأقل"
              placeholderTextColor={colors.muted}
              secureTextEntry
              style={[
                styles.input,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  color: colors.text,
                  textAlign: "left",
                },
              ]}
              onSubmitEditing={continueToApp}
            />

            {notice ? (
              <View
                style={[
                  styles.noticeBox,
                  {
                    backgroundColor: colors.dangerSoft,
                    flexDirection: isRTL ? "row-reverse" : "row",
                  },
                ]}
              >
                <MaterialIcons
                  name="error-outline"
                  size={16}
                  color={colors.danger}
                />
                <Text
                  style={[
                    styles.notice,
                    { color: colors.danger, textAlign: isRTL ? "right" : "left" },
                  ]}
                >
                  {notice}
                </Text>
              </View>
            ) : null}

            <SpringPressable
              disabled={busy}
              onPress={continueToApp}
              haptic="medium"
              style={[
                styles.cta,
                {
                  backgroundColor: colors.primary,
                  opacity: busy ? 0.7 : 1,
                },
              ]}
            >
              <Text style={[styles.ctaText, { color: colors.primaryInk }]}>
                {busy
                  ? "جارٍ التجهيز…"
                  : mode === "create"
                    ? "ابدأ الآن مع سراج"
                    : "دخول إلى حسابي"}
              </Text>
            </SpringPressable>
          </View>

          <Text style={[styles.foot, { color: colors.muted }]}>
            {isSupabaseConfigured
              ? "حسابك متصل بالمزامنة السحابية عبر Supabase مع احترام حدود الخصوصية."
              : "يعمل سراج محلياً فوراً وتُحفظ بيانات الدخول مجزّأة بأمان على جهازك."}
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  hero: {
    alignItems: "center",
    marginBottom: 20,
  },
  pillWrap: {
    marginTop: 14,
  },
  heroTitle: {
    fontFamily: SIRAJ_FONTS.display,
    fontSize: 28,
    marginTop: 12,
    textAlign: "center",
  },
  heroSub: {
    fontFamily: SIRAJ_FONTS.body,
    fontSize: 13.5,
    lineHeight: 21,
    marginTop: 6,
    textAlign: "center",
    maxWidth: 320,
  },
  mode: {
    borderRadius: 16,
    padding: 4,
    borderWidth: 1,
    marginBottom: 14,
  },
  modeButton: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 11,
    borderRadius: 12,
  },
  modeText: {
    fontFamily: SIRAJ_FONTS.bodyBold,
    fontSize: 13,
  },
  card: {
    borderWidth: 1,
    borderRadius: SIRAJ_RADII.card,
    padding: 18,
  },
  label: {
    fontFamily: SIRAJ_FONTS.bodyBold,
    fontSize: 12.5,
    marginBottom: 6,
    marginTop: 4,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    marginBottom: 12,
    fontFamily: SIRAJ_FONTS.body,
    fontSize: 14,
  },
  noticeBox: {
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    marginBottom: 10,
  },
  notice: {
    flex: 1,
    fontFamily: SIRAJ_FONTS.bodyMedium,
    fontSize: 12,
    lineHeight: 18,
  },
  cta: {
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
  },
  ctaText: {
    fontFamily: SIRAJ_FONTS.displaySemi,
    fontSize: 15,
  },
  foot: {
    fontFamily: SIRAJ_FONTS.body,
    fontSize: 11.5,
    lineHeight: 18,
    textAlign: "center",
    marginTop: 16,
    paddingHorizontal: 12,
  },
});
