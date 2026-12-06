import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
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

import { AppScreen, IconTap, StatusPill } from "@/components/siraj";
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
import { useSupabaseStatus } from "@/lib/supabase";
import {
  createSupabaseAccount,
  getCurrentCloudSession,
  resendSupabaseSignupOtp,
  sendSupabaseLoginOtp,
  signInSupabaseAccount,
  signOutSupabaseAccount,
  verifySupabaseEmailOtp,
} from "@/lib/supabase-auth";

export default function AccountScreen() {
  const router = useRouter();
  const { state, setProfile, isRTL } = useSiraj();
  const colors = useSirajColors();
  const { configured: cloudConfigured } = useSupabaseStatus();

  const [mode, setMode] = useState<"login" | "create">(
    state.profile.email ? "login" : "create",
  );
  const [loginMethod, setLoginMethod] = useState<"password" | "otp">("password");
  const [step, setStep] = useState<"form" | "verify">("form");
  const [otpType, setOtpType] = useState<"signup" | "email">("signup");
  const [otpCode, setOtpCode] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  const [name, setName] = useState(state.profile.name);
  const [handle, setHandle] = useState(state.profile.id.replace(/^@/, ""));
  const [email, setEmail] = useState(state.profile.email);
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState("");
  const [successNotice, setSuccessNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const [cloudSession, setCloudSession] = useState<{
    signedIn: boolean;
    email?: string;
    sirajId?: string;
  }>({ signedIn: false });

  const knownIds = state.chats.map((chat) => chat.handle);

  useEffect(() => {
    if (!cloudConfigured) return;
    void getCurrentCloudSession()
      .then((session) => {
        setCloudSession({
          signedIn: session.signedIn,
          email: session.email,
          sirajId: session.profile?.siraj_id,
        });
      })
      .catch(() => undefined);
  }, [cloudConfigured]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const finishSignedIn = (
    normalizedEmail: string,
    cloudProfile?: { siraj_id?: string; display_name?: string } | null,
  ) => {
    const label =
      cloudProfile?.display_name ||
      (mode === "create"
        ? name.trim()
        : state.profile.name || normalizedEmail.split("@")[0]);
    const finalId =
      cloudProfile?.siraj_id ||
      (mode === "create"
        ? handle.trim().replace(/^@+/, "")
        : state.profile.id || normalizeSirajId(label));

    setProfile({
      name: label,
      email: normalizedEmail,
      id: finalId,
      created: true,
    });
    router.replace("/(tabs)");
  };

  const submitForm = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      setNotice("أدخل بريداً إلكترونياً صحيحاً.");
      return;
    }

    const useOtpLogin = cloudConfigured && mode === "login" && loginMethod === "otp";

    if (!useOtpLogin && password.length < 6) {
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
    setSuccessNotice("");

    try {
      if (cloudConfigured) {
        if (useOtpLogin) {
          await sendSupabaseLoginOtp(normalizedEmail);
          setOtpType("email");
          setOtpCode("");
          setResendCooldown(60);
          setStep("verify");
          setSuccessNotice(`أرسلنا رمز الدخول إلى ${normalizedEmail}`);
          return;
        }

        const outcome =
          mode === "login"
            ? await signInSupabaseAccount(normalizedEmail, password)
            : await createSupabaseAccount(
                normalizedEmail,
                password,
                name.trim(),
                handle.trim(),
              );

        if (outcome.status === "needs_verification") {
          setOtpType(outcome.otpType);
          setOtpCode("");
          setResendCooldown(60);
          setStep("verify");
          setSuccessNotice(
            `أرسلنا رمز التأكيد إلى ${normalizedEmail}. تفحّص صندوق الوارد أو الرسائل غير المرغوب فيها.`,
          );
          return;
        }

        finishSignedIn(normalizedEmail, outcome.profile);
        return;
      }

      // Offline / local fallback
      if (mode === "login") {
        const valid = await verifyEmailCredential(normalizedEmail, password);
        if (!valid) {
          setNotice(
            "لم تتطابق بيانات الدخول المحلية. أنشئ حساباً جديداً أو تحقق من البريد وكلمة المرور.",
          );
          return;
        }
      } else {
        await saveEmailCredential(normalizedEmail, password);
      }

      finishSignedIn(normalizedEmail);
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

  const submitOtp = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    setBusy(true);
    setNotice("");
    try {
      const verified = await verifySupabaseEmailOtp({
        email: normalizedEmail,
        token: otpCode,
        otpType,
        displayName: mode === "create" ? name.trim() : undefined,
        sirajId: mode === "create" ? handle.trim() : undefined,
      });
      finishSignedIn(normalizedEmail, verified.profile);
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : "تعذر التحقق من الرمز. تأكد منه وحاول مجدداً.",
      );
    } finally {
      setBusy(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || busy) return;
    const normalizedEmail = email.trim().toLowerCase();
    setBusy(true);
    setNotice("");
    try {
      if (otpType === "signup") {
        await resendSupabaseSignupOtp(normalizedEmail);
      } else {
        await sendSupabaseLoginOtp(normalizedEmail);
      }
      setResendCooldown(60);
      setSuccessNotice(`أعدنا إرسال رمز التأكيد إلى ${normalizedEmail}`);
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : "تعذر إعادة إرسال الرمز حالياً.",
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    try {
      await signOutSupabaseAccount();
      setCloudSession({ signedIn: false });
      setSuccessNotice("تم تسجيل الخروج من الجلسة السحابية بنجاح.");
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
            onPress={() => {
              if (step === "verify") {
                setStep("form");
                setNotice("");
              } else {
                router.back();
              }
            }}
          />
          <Text style={[styles.title, { color: colors.text }]}>
            {step === "verify" ? "تأكيد البريد الإلكتروني" : "الحساب والبريد"}
          </Text>
          <View style={{ width: 42 }} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          <View
            style={[
              styles.hero,
              { backgroundColor: colors.nightCard, borderColor: colors.border },
            ]}
          >
            <View style={[styles.heroIcon, { backgroundColor: colors.primarySoft }]}>
              <MaterialIcons
                name={
                  step === "verify"
                    ? "mark-email-unread"
                    : cloudConfigured
                      ? "cloud-done"
                      : "mark-email-read"
                }
                size={28}
                color={colors.primary}
              />
            </View>
            <StatusPill
              text={
                cloudConfigured
                  ? "قاعدة بيانات سحابية + تأكيد بالبريد"
                  : "حفظ محلي على جهازك"
              }
              tone={cloudConfigured ? "mint" : "primary"}
            />
            <Text style={[styles.heroTitle, { color: colors.nightText }]}>
              {step === "verify"
                ? "أدخل رمز التأكيد"
                : "حسابك السحابي في سراج"}
            </Text>
            <Text style={[styles.heroSub, { color: colors.nightMuted }]}>
              {step === "verify"
                ? `أرسلنا رمز تحقق رقمي إلى ${email.trim().toLowerCase()} لتأكيد ملكية بريدك وتفعيل المراسلة الفورية.`
                : cloudConfigured
                  ? "أنشئ حسابك بالبريد الإلكتروني وأكّده برمز التحقق لتتواصل فوراً عبر الإنترنت من أي جهاز."
                  : "بيانات الدخول تُحفظ محلياً وبأمان على هذا الجهاز إلى أن تُضبط المزامنة السحابية."}
            </Text>
          </View>

          {cloudSession.signedIn && step === "form" ? (
            <View
              style={[
                styles.sessionBanner,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.mint,
                  flexDirection: isRTL ? "row-reverse" : "row",
                },
              ]}
            >
              <View style={[styles.sessionIcon, { backgroundColor: colors.mintSoft }]}>
                <MaterialIcons name="verified-user" size={20} color={colors.mint} />
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.sessionTitle,
                    { color: colors.text, textAlign: isRTL ? "right" : "left" },
                  ]}
                >
                  حسابك السحابي نشط الآن
                </Text>
                <Text
                  style={[
                    styles.sessionSub,
                    { color: colors.muted, textAlign: isRTL ? "right" : "left" },
                  ]}
                >
                  {cloudSession.email}
                  {cloudSession.sirajId ? ` · @${cloudSession.sirajId}` : ""}
                </Text>
              </View>
              <SpringPressable
                onPress={() => void handleSignOut()}
                style={[
                  styles.signOutBtn,
                  { backgroundColor: colors.dangerSoft, borderColor: colors.danger },
                ]}
              >
                <Text style={[styles.signOutText, { color: colors.danger }]}>
                  خروج
                </Text>
              </SpringPressable>
            </View>
          ) : null}

          {step === "verify" ? (
            <View
              style={[
                styles.form,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text
                style={[
                  styles.label,
                  { color: colors.text, textAlign: isRTL ? "right" : "left" },
                ]}
              >
                رمز التأكيد المرسل إلى بريدك (6 – 8 أرقام)
              </Text>
              <TextInput
                autoFocus
                value={otpCode}
                onChangeText={(value) => {
                  setOtpCode(value.replace(/[^0-9]/g, ""));
                  setNotice("");
                }}
                placeholder="000000"
                placeholderTextColor={colors.muted}
                keyboardType="number-pad"
                maxLength={8}
                style={[
                  styles.otpInput,
                  {
                    backgroundColor: colors.elevated,
                    borderColor: colors.border,
                    color: colors.text,
                  },
                ]}
                onSubmitEditing={() => void submitOtp()}
              />

              {successNotice ? (
                <Text
                  style={[
                    styles.successNote,
                    { color: colors.mint, textAlign: isRTL ? "right" : "left" },
                  ]}
                >
                  {successNotice}
                </Text>
              ) : null}

              {notice ? (
                <Text
                  style={[
                    styles.notice,
                    { color: colors.danger, textAlign: isRTL ? "right" : "left" },
                  ]}
                >
                  {notice}
                </Text>
              ) : null}

              <SpringPressable
                disabled={busy || otpCode.length < 6}
                onPress={() => void submitOtp()}
                haptic="medium"
                style={[
                  styles.cta,
                  {
                    backgroundColor: colors.primary,
                    opacity: busy || otpCode.length < 6 ? 0.55 : 1,
                  },
                ]}
              >
                <Text style={[styles.ctaText, { color: colors.primaryInk }]}>
                  {busy ? "جارٍ تأكيد الرمز…" : "تأكيد الرمز وتفعيل الحساب"}
                </Text>
              </SpringPressable>

              <Pressable
                disabled={resendCooldown > 0 || busy}
                onPress={() => void handleResend()}
                style={styles.resendBtn}
              >
                <Text
                  style={[
                    styles.resendText,
                    {
                      color:
                        resendCooldown > 0 ? colors.muted : colors.primary,
                    },
                  ]}
                >
                  {resendCooldown > 0
                    ? `إعادة إرسال الرمز بعد ${resendCooldown} ثانية`
                    : "إعادة إرسال رمز التأكيد عبر البريد"}
                </Text>
              </Pressable>
            </View>
          ) : (
            <>
              <View
                style={[
                  styles.tabs,
                  {
                    backgroundColor: colors.elevated,
                    flexDirection: isRTL ? "row-reverse" : "row",
                  },
                ]}
              >
                {(["create", "login"] as const).map((item) => (
                  <Pressable
                    key={item}
                    onPress={() => {
                      setMode(item);
                      setNotice("");
                      setSuccessNotice("");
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
                      style={[
                        styles.tabText,
                        {
                          color: mode === item ? colors.primary : colors.muted,
                        },
                      ]}
                    >
                      {item === "login" ? "تسجيل الدخول" : "إنشاء حساب"}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <View
                style={[
                  styles.form,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                {mode === "create" ? (
                  <>
                    <Text
                      style={[
                        styles.label,
                        {
                          color: colors.text,
                          textAlign: isRTL ? "right" : "left",
                        },
                      ]}
                    >
                      الاسم الظاهر
                    </Text>
                    <TextInput
                      value={name}
                      onChangeText={setName}
                      placeholder="مثال: عبدالعظيم الشريقي"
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
                ) : cloudConfigured ? (
                  <View
                    style={[
                      styles.methodRow,
                      { flexDirection: isRTL ? "row-reverse" : "row" },
                    ]}
                  >
                    {(["password", "otp"] as const).map((method) => {
                      const active = loginMethod === method;
                      return (
                        <Pressable
                          key={method}
                          onPress={() => {
                            setLoginMethod(method);
                            setNotice("");
                          }}
                          style={[
                            styles.methodChip,
                            {
                              backgroundColor: active
                                ? colors.primarySoft
                                : colors.elevated,
                              borderColor: active
                                ? colors.primary
                                : colors.border,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.methodText,
                              {
                                color: active ? colors.primary : colors.muted,
                              },
                            ]}
                          >
                            {method === "password"
                              ? "بكلمة المرور"
                              : "برمز عبر البريد (OTP)"}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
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

                {!(cloudConfigured && mode === "login" && loginMethod === "otp") ? (
                  <>
                    <Text
                      style={[
                        styles.label,
                        {
                          color: colors.text,
                          textAlign: isRTL ? "right" : "left",
                        },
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
                      onSubmitEditing={() => void submitForm()}
                    />
                  </>
                ) : null}

                {successNotice ? (
                  <Text
                    style={[
                      styles.successNote,
                      { color: colors.mint, textAlign: isRTL ? "right" : "left" },
                    ]}
                  >
                    {successNotice}
                  </Text>
                ) : null}

                {notice ? (
                  <Text
                    style={[
                      styles.notice,
                      {
                        color: colors.danger,
                        textAlign: isRTL ? "right" : "left",
                      },
                    ]}
                  >
                    {notice}
                  </Text>
                ) : null}

                <SpringPressable
                  disabled={busy}
                  onPress={() => void submitForm()}
                  haptic="medium"
                  style={[
                    styles.cta,
                    {
                      backgroundColor: colors.primary,
                      opacity: busy ? 0.65 : 1,
                    },
                  ]}
                >
                  <Text style={[styles.ctaText, { color: colors.primaryInk }]}>
                    {busy
                      ? "جارٍ المعالجة…"
                      : mode === "login"
                        ? loginMethod === "otp" && cloudConfigured
                          ? "إرسال رمز الدخول إلى بريدي"
                          : "دخول إلى سراج"
                        : "إنشاء الحساب وإرسال رمز التأكيد"}
                  </Text>
                </SpringPressable>
              </View>
            </>
          )}

          <Text
            style={[
              styles.footnote,
              { color: colors.muted, textAlign: isRTL ? "right" : "left" },
            ]}
          >
            يُخزّن معرّف سراج والرسائل في قاعدة بيانات PostgreSQL محمية بسياسات
            عزل صارمة (Row-Level Security) ولا يُشارك بريدك الإلكتروني مع الآخرين.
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
  title: { fontFamily: SIRAJ_FONTS.displaySemi, fontSize: 18 },
  content: { paddingTop: 18, paddingBottom: 40 },
  hero: {
    alignItems: "center",
    padding: 22,
    borderRadius: SIRAJ_RADII.card,
    borderWidth: 1,
  },
  heroIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  heroTitle: {
    fontFamily: SIRAJ_FONTS.display,
    fontSize: 19,
    marginTop: 10,
    textAlign: "center",
  },
  heroSub: {
    fontFamily: SIRAJ_FONTS.body,
    textAlign: "center",
    fontSize: 12,
    lineHeight: 19,
    marginTop: 6,
  },
  sessionBanner: {
    marginTop: 14,
    borderWidth: 1,
    borderRadius: 18,
    padding: 13,
    alignItems: "center",
    gap: 10,
  },
  sessionIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  sessionTitle: { fontFamily: SIRAJ_FONTS.displaySemi, fontSize: 13 },
  sessionSub: { fontFamily: SIRAJ_FONTS.body, fontSize: 11, marginTop: 2 },
  signOutBtn: {
    borderWidth: 1,
    borderRadius: 11,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  signOutText: { fontFamily: SIRAJ_FONTS.bodyBold, fontSize: 11.5 },
  tabs: { padding: 4, borderRadius: 15, marginTop: 16 },
  tab: { flex: 1, borderRadius: 11, paddingVertical: 11, alignItems: "center" },
  tabText: { fontFamily: SIRAJ_FONTS.displaySemi, fontSize: 13 },
  form: { marginTop: 13, borderWidth: 1, borderRadius: 20, padding: 16 },
  methodRow: { gap: 8, marginBottom: 12 },
  methodChip: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 9,
    alignItems: "center",
  },
  methodText: { fontFamily: SIRAJ_FONTS.bodyBold, fontSize: 11.5 },
  label: {
    fontFamily: SIRAJ_FONTS.bodyBold,
    fontSize: 12.5,
    marginBottom: 7,
    marginTop: 5,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 13,
    marginBottom: 13,
    fontFamily: SIRAJ_FONTS.body,
    fontSize: 14,
  },
  otpInput: {
    height: 58,
    borderWidth: 1,
    borderRadius: 16,
    textAlign: "center",
    fontFamily: SIRAJ_FONTS.display,
    fontSize: 24,
    letterSpacing: 10,
    marginBottom: 14,
  },
  notice: {
    fontFamily: SIRAJ_FONTS.bodySemi,
    fontSize: 11.5,
    lineHeight: 18,
    marginTop: -2,
    marginBottom: 10,
  },
  successNote: {
    fontFamily: SIRAJ_FONTS.bodySemi,
    fontSize: 11.5,
    lineHeight: 18,
    marginBottom: 10,
  },
  cta: {
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 15,
    marginTop: 4,
  },
  ctaText: { fontFamily: SIRAJ_FONTS.displaySemi, fontSize: 14 },
  resendBtn: {
    alignItems: "center",
    paddingVertical: 14,
    marginTop: 4,
  },
  resendText: { fontFamily: SIRAJ_FONTS.bodyBold, fontSize: 12.5 },
  footnote: {
    fontFamily: SIRAJ_FONTS.body,
    fontSize: 11,
    lineHeight: 18,
    marginTop: 16,
    paddingHorizontal: 4,
  },
});
