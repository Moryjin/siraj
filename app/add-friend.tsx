import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";

import { AppScreen, IconTap, StatusPill } from "@/components/siraj";
import { SpringPressable } from "@/components/ui/spring-pressable";
import { SIRAJ_FONTS, SIRAJ_RADII } from "@/lib/design-tokens";
import { createRealtimeMessagingService } from "@/lib/realtime-sync";
import { useSiraj, useSirajColors } from "@/lib/siraj-store";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

export default function AddFriendScreen() {
  const router = useRouter();
  const { addFriend, isRTL } = useSiraj();
  const colors = useSirajColors();
  const realtime = useMemo(() => createRealtimeMessagingService(supabase), []);
  const [handle, setHandle] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const connect = async () => {
    const trimmed = handle.trim();
    if (trimmed.replace(/^@+/, "").length < 2) {
      setError("اكتب معرّفاً صالحاً، مثل @sara أو @sara.ali");
      return;
    }

    setBusy(true);
    setError("");
    try {
      if (realtime.mode === "realtime") {
        const remote = await realtime.findOrStartDirectChat(trimmed);
        if (remote.synced) {
          router.replace({
            pathname: "/chat/[id]",
            params: { id: remote.data.conversationId },
          } as never);
          return;
        }
      }

      const chat = addFriend(trimmed);
      if (!chat) {
        setError("اكتب معرّفاً صالحاً، مثل @sara أو @sara.ali");
        return;
      }
      router.replace({
        pathname: "/chat/[id]",
        params: { id: chat.id },
      } as never);
    } finally {
      setBusy(false);
    }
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

      <View
        style={[
          styles.hero,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={[styles.iconWrap, { backgroundColor: colors.primarySoft }]}>
          <MaterialIcons name="person-add-alt-1" size={30} color={colors.primary} />
        </View>
        <StatusPill
          text={isSupabaseConfigured ? "بحث فوري عبر Supabase" : "إضافة محلية فورية"}
          tone={isSupabaseConfigured ? "mint" : "primary"}
        />
        <Text style={[styles.heroTitle, { color: colors.text }]}>
          التواصل يبدأ بمعرّف سراج
        </Text>
        <Text style={[styles.heroText, { color: colors.muted }]}>
          اكتب المعرّف الذي شاركه صديقك معك. لا تحتاج إلى رقم هاتف لبدء المحادثة.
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
        <MaterialIcons name="alternate-email" size={21} color={colors.primary} />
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
          onSubmitEditing={() => void connect()}
        />
      </View>

      {error ? (
        <Text style={[styles.error, { color: colors.danger }]}>{error}</Text>
      ) : null}

      <SpringPressable
        disabled={busy}
        onPress={() => void connect()}
        haptic="medium"
        style={[
          styles.cta,
          {
            backgroundColor: colors.primary,
            opacity: busy ? 0.7 : 1,
            flexDirection: isRTL ? "row-reverse" : "row",
          },
        ]}
      >
        <Text style={[styles.ctaText, { color: colors.primaryInk }]}>
          {busy ? "جارٍ البحث…" : "إضافة وفتح محادثة"}
        </Text>
        <MaterialIcons
          name={isRTL ? "arrow-back" : "arrow-forward"}
          size={20}
          color={colors.primaryInk}
        />
      </SpringPressable>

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
          يمكنك حظر أي حساب أو الإبلاغ عنه من ملفه في أي وقت دون مشاركة بريدك.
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
  pageTitle: { fontFamily: SIRAJ_FONTS.displaySemi, fontSize: 18 },
  hero: {
    borderRadius: SIRAJ_RADII.card,
    borderWidth: 1,
    padding: 22,
    alignItems: "center",
    marginTop: 26,
    marginBottom: 24,
  },
  iconWrap: {
    width: 62,
    height: 62,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  heroTitle: {
    fontFamily: SIRAJ_FONTS.display,
    fontSize: 20,
    marginTop: 10,
    textAlign: "center",
  },
  heroText: {
    fontFamily: SIRAJ_FONTS.body,
    textAlign: "center",
    lineHeight: 21,
    marginTop: 7,
    fontSize: 13,
  },
  label: {
    fontFamily: SIRAJ_FONTS.bodyBold,
    fontSize: 13,
    marginBottom: 8,
  },
  inputWrap: {
    height: 54,
    borderWidth: 1,
    borderRadius: 16,
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 14,
  },
  input: {
    fontFamily: SIRAJ_FONTS.body,
    fontSize: 15,
    height: "100%",
    flex: 1,
  },
  error: {
    fontFamily: SIRAJ_FONTS.bodyBold,
    fontSize: 12,
    marginTop: 8,
    textAlign: "right",
  },
  cta: {
    height: 53,
    borderRadius: 17,
    marginTop: 18,
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  ctaText: {
    fontFamily: SIRAJ_FONTS.displaySemi,
    fontSize: 14.5,
  },
  note: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 13,
    gap: 9,
    marginTop: 18,
    alignItems: "center",
  },
  noteText: {
    flex: 1,
    fontFamily: SIRAJ_FONTS.body,
    fontSize: 12,
    lineHeight: 18,
  },
});
