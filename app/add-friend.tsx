import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

import { AppScreen, IconTap, StatusPill } from "@/components/siraj";
import { SirajQrCard } from "@/components/ui/qr-card";
import { SpringPressable } from "@/components/ui/spring-pressable";
import { SIRAJ_FONTS, SIRAJ_RADII } from "@/lib/design-tokens";
import { buildSirajInviteUri, parseSirajInvite } from "@/lib/qr-code";
import { createRealtimeMessagingService } from "@/lib/realtime-sync";
import { useSiraj, useSirajColors } from "@/lib/siraj-store";
import { useSupabaseStatus } from "@/lib/supabase";

export default function AddFriendScreen() {
  const router = useRouter();
  const { state, addFriend, upsertCloudChat, isRTL } = useSiraj();
  const colors = useSirajColors();
  const { configured: cloudConfigured, client } = useSupabaseStatus();
  const realtime = useMemo(
    () => createRealtimeMessagingService(client),
    [client],
  );
  const [handle, setHandle] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showMyQr, setShowMyQr] = useState(false);

  const myHandle = state.profile.id
    ? `@${state.profile.id.replace(/^@/, "")}`
    : "@siraj";
  const myInviteUri = buildSirajInviteUri(myHandle);

  const connect = async () => {
    const parsed = parseSirajInvite(handle);
    if (parsed?.kind === "lan") {
      router.replace("/local-network" as never);
      return;
    }

    const resolvedHandle =
      parsed?.kind === "handle" ? parsed.handle : handle.trim();

    if (resolvedHandle.replace(/^@+/, "").length < 2) {
      setError("اكتب معرّفاً صالحاً مثل @sara أو الصق رابط دعوة siraj://add/...");
      return;
    }

    setBusy(true);
    setError("");
    try {
      if (realtime.mode === "realtime") {
        const remote = await realtime.findOrStartDirectChat(resolvedHandle);
        if (remote.synced) {
          upsertCloudChat({
            id: remote.data.conversationId,
            name: remote.data.peerDisplayName,
            handle: `@${remote.data.peerSirajId}`,
            verified: remote.data.peerVerified,
            lastMessage: "متصل عبر سحابة سراج",
            updatedAt: "الآن",
          });
          router.replace({
            pathname: "/chat/[id]",
            params: { id: remote.data.conversationId },
          } as never);
          return;
        }
        if (remote.reason === "error" && remote.error) {
          const msg = remote.error.toLowerCase();
          if (msg.includes("user not found")) {
            setError(
              `لم يُعثر على حساب مسجل بالمعرّف ${resolvedHandle}. تأكد أن صديقك أنشأ حسابه بالبريد على سراج، أو اضغط مجدداً لبدء محادثة محلية.`,
            );
          } else if (msg.includes("yourself")) {
            setError("لا يمكنك بدء محادثة مباشرة مع نفسك — استخدم «ملاحظاتي الخاصة» من الشاشة الرئيسية.");
            return;
          }
        }
      }

      const chat = addFriend(resolvedHandle);
      if (!chat) {
        setError("اكتب معرّفاً صالحاً مثل @sara أو @sara.ali");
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

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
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
            text={cloudConfigured ? "بحث فوري عبر Supabase" : "إضافة محلية فورية"}
            tone={cloudConfigured ? "mint" : "primary"}
          />
          <Text style={[styles.heroTitle, { color: colors.text }]}>
            التواصل يبدأ بمعرّف سراج
          </Text>
          <Text style={[styles.heroText, { color: colors.muted }]}>
            اكتب المعرّف أو الصق رابط دعوة سراج لبدء المحادثة فوراً دون رقم هاتف.
          </Text>
        </View>

        <Text
          style={[
            styles.label,
            { color: colors.text, textAlign: isRTL ? "right" : "left" },
          ]}
        >
          معرّف سراج أو رابط الدعوة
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
            placeholder="@sara.ali أو siraj://add/sara"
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

        <SpringPressable
          onPress={() => setShowMyQr((prev) => !prev)}
          style={[
            styles.qrToggle,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          <MaterialIcons name="qr-code-2" size={20} color={colors.primary} />
          <Text style={[styles.qrToggleText, { color: colors.text }]}>
            {showMyQr ? "إخفاء بطاقة QR الخاصة بي" : "عرض بطاقة QR الخاصة بي للمشاركة"}
          </Text>
        </SpringPressable>

        {showMyQr ? (
          <SirajQrCard
            value={myInviteUri}
            title={state.profile.name || "حساب سراج"}
            subtitle={myHandle}
            shareMessage={`أضفني على سراج عبر المعرّف ${myHandle}\n${myInviteUri}`}
          />
        ) : null}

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
            يمكنك حظر أي حساب أو الإبلاغ عنه في أي وقت من إعدادات الخصوصية والأمان.
          </Text>
        </View>
      </ScrollView>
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
  content: { paddingBottom: 40 },
  hero: {
    borderRadius: SIRAJ_RADII.card,
    borderWidth: 1,
    padding: 22,
    alignItems: "center",
    marginTop: 22,
    marginBottom: 22,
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
    fontSize: 14.5,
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
  qrToggle: {
    minHeight: 48,
    borderRadius: 15,
    borderWidth: 1,
    marginTop: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 14,
  },
  qrToggleText: {
    fontFamily: SIRAJ_FONTS.bodyBold,
    fontSize: 12.5,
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
