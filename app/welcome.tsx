import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";

import { BrandMark } from "@/components/siraj";
import { SirajIdField } from "@/components/siraj-id-field";
import {
  isLocalSirajIdAvailable,
  normalizeSirajId,
  validateSirajId,
} from "@/lib/siraj-id";
import { useSiraj, useSirajColors } from "@/lib/siraj-store";
import { saveEmailCredential, verifyEmailCredential } from "@/lib/secure-vault";

export default function WelcomeScreen() {
  const router = useRouter();
  const { setProfile, state } = useSiraj();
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
    try {
      if (mode === "login") {
        if (!(await verifyEmailCredential(normalizedEmail, password))) {
          setNotice(
            "لم تتطابق بيانات الدخول المحلية. أنشئ حساباً جديداً أو تحقق من البيانات.",
          );
          return;
        }
      } else await saveEmailCredential(normalizedEmail, password);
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
    } finally {
      setBusy(false);
    }
  };
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={[styles.screen, { backgroundColor: colors.background }]}
    >
      <View style={styles.hero}>
        <BrandMark size={62} />
        <Text style={[styles.heroTitle, { color: colors.text }]}>
          أهلاً بك في سراج
        </Text>
        <Text style={[styles.heroSub, { color: colors.muted }]}>
          مراسلة خاصة بهوية بسيطة يمكنك التحكم بها.
        </Text>
      </View>
      <View style={[styles.mode, { backgroundColor: colors.elevated }]}>
        {(["create", "login"] as const).map((item) => (
          <Pressable
            key={item}
            onPress={() => {
              setMode(item);
              setNotice("");
            }}
            style={[
              styles.modeButton,
              {
                backgroundColor: mode === item ? colors.surface : "transparent",
              },
            ]}
          >
            <Text
              style={{
                color: mode === item ? colors.primary : colors.muted,
                fontWeight: "900",
              }}
            >
              {item === "create" ? "إنشاء حساب" : "تسجيل الدخول"}
            </Text>
          </Pressable>
        ))}
      </View>
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        {mode === "create" ? (
          <>
            <Text style={[styles.label, { color: colors.text }]}>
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
                  borderColor: colors.border,
                  color: colors.text,
                  textAlign: "right",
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
        <Text style={[styles.label, { color: colors.text }]}>
          البريد الإلكتروني
        </Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="name@example.com"
          placeholderTextColor={colors.muted}
          keyboardType="email-address"
          autoCapitalize="none"
          style={[
            styles.input,
            {
              borderColor: colors.border,
              color: colors.text,
              textAlign: "left",
            },
          ]}
          returnKeyType="next"
        />
        <Text style={[styles.label, { color: colors.text }]}>كلمة المرور</Text>
        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="6 أحرف على الأقل"
          placeholderTextColor={colors.muted}
          secureTextEntry
          style={[
            styles.input,
            {
              borderColor: colors.border,
              color: colors.text,
              textAlign: "left",
            },
          ]}
          returnKeyType="done"
          onSubmitEditing={continueToApp}
        />
        {notice ? <Text style={styles.notice}>{notice}</Text> : null}
        <Pressable
          disabled={busy}
          onPress={continueToApp}
          style={({ pressed }) => [
            styles.cta,
            {
              backgroundColor: colors.primary,
              opacity: pressed || busy ? 0.72 : 1,
            },
          ]}
        >
          <Text style={styles.ctaText}>
            {busy
              ? "جارٍ التحقق…"
              : mode === "create"
                ? "إنشاء حساب سراج"
                : "دخول إلى سراج"}
          </Text>
        </Pressable>
      </View>
      <Text style={[styles.privacy, { color: colors.muted }]}>
        المعرّف إنجليزي فقط لسهولة الإضافة. تفحص هذه النسخة التعارض محلياً، أما
        التحقق الشامل بين الأجهزة فيحتاج المزامنة السحابية.
      </Text>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: "center", padding: 24 },
  hero: { alignItems: "center", marginBottom: 25 },
  heroTitle: { fontSize: 27, fontWeight: "900", marginTop: 15 },
  heroSub: { textAlign: "center", lineHeight: 21, marginTop: 8, fontSize: 14 },
  mode: {
    flexDirection: "row-reverse",
    padding: 4,
    borderRadius: 15,
    marginBottom: 12,
  },
  modeButton: {
    flex: 1,
    borderRadius: 11,
    alignItems: "center",
    paddingVertical: 11,
  },
  card: { borderRadius: 26, padding: 20, borderWidth: 1 },
  label: { fontWeight: "800", fontSize: 13, marginBottom: 8, marginTop: 4 },
  input: {
    height: 50,
    borderWidth: 1,
    borderRadius: 15,
    paddingHorizontal: 14,
    fontSize: 15,
    marginBottom: 14,
  },
  cta: {
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 7,
  },
  ctaText: { color: "#FFFFFF", fontSize: 15, fontWeight: "900" },
  privacy: { textAlign: "center", marginTop: 21, lineHeight: 19, fontSize: 11 },
  notice: {
    color: "#D85757",
    fontWeight: "700",
    fontSize: 12,
    textAlign: "right",
    marginTop: -4,
    marginBottom: 8,
  },
});
