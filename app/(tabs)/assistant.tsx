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

import { AppScreen, BrandMark, IconTap, StatusPill } from "@/components/siraj";
import { useSiraj, useSirajColors } from "@/lib/siraj-store";
import { trpc } from "@/lib/trpc";

export default function AssistantScreen() {
  const router = useRouter();
  const { isRTL } = useSiraj();
  const colors = useSirajColors();
  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState("");
  const status = trpc.assistant.status.useQuery(undefined, {
    retry: false,
    staleTime: 30_000,
  });
  const askMutation = trpc.assistant.ask.useMutation({
    onSuccess: (data) => setReply(data.text),
    onError: () =>
      setReply(
        "تعذّر الوصول إلى Gemini الآن. تحقق من اتصال الخادم وإعدادات المفتاح ثم أعد المحاولة.",
      ),
  });
  const ask = () => {
    if (!prompt.trim() || askMutation.isPending) return;
    askMutation.mutate({ prompt: prompt.trim() });
    setPrompt("");
  };
  return (
    <AppScreen>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View
          style={[
            styles.header,
            { flexDirection: isRTL ? "row-reverse" : "row" },
          ]}
        >
          <View style={[styles.mark, { backgroundColor: "#ECEBFF" }]}>
            <BrandMark size={38} />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.title,
                { color: colors.text, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              مساعد سراج
            </Text>
            <View
              style={[
                styles.status,
                { flexDirection: isRTL ? "row-reverse" : "row" },
              ]}
            >
              <View
                style={[
                  styles.dot,
                  {
                    backgroundColor: status.data?.configured
                      ? colors.mint
                      : status.isError
                        ? "#D85757"
                        : colors.muted,
                  },
                ]}
              />
              <Text style={[styles.statusText, { color: colors.muted }]}>
                {status.isLoading
                  ? "يتحقق من الاتصال…"
                  : status.data?.configured
                    ? "Gemini متصل من الخادم"
                    : status.isError
                      ? "تعذّر التحقق من الخادم"
                      : "في انتظار إعداد Gemini"}
              </Text>
            </View>
          </View>
          <IconTap
            icon="tune"
            label="إعدادات الذكاء الاصطناعي"
            onPress={() => router.push("/ai-settings" as never)}
          />
        </View>
        <ScrollView
          contentContainerStyle={styles.body}
          showsVerticalScrollIndicator={false}
        >
          <View
            style={[
              styles.welcome,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <MaterialIcons
              name="auto-awesome"
              size={28}
              color={colors.primary}
            />
            <Text style={[styles.welcomeTitle, { color: colors.text }]}>
              كيف يمكنني مساعدتك؟
            </Text>
            <Text style={[styles.welcomeText, { color: colors.muted }]}>
              استخدم المساعد لصياغة رسالة، تلخيص نقاش، أو تجهيز فكرة لمجموعتك.
              لن يُرسل أي مفتاح API من جهازك.
            </Text>
            <View style={styles.chips}>
              <StatusPill text="صياغة رسالة" />
              <StatusPill text="تلخيص" tone="mint" />
              <StatusPill text="أفكار للمجموعة" tone="neutral" />
            </View>
          </View>
          {status.isError ? (
            <Pressable
              onPress={() => status.refetch()}
              style={[styles.errorCard, { backgroundColor: "#FFECEC" }]}
            >
              <MaterialIcons name="refresh" size={19} color="#D85757" />
              <View style={{ flex: 1 }}>
                <Text style={styles.errorTitle}>تعذر الاتصال بمساعد سراج</Text>
                <Text style={styles.errorText}>
                  اضغط لإعادة المحاولة. تبقى المحادثات وواجهة التطبيق متاحة بشكل
                  طبيعي.
                </Text>
              </View>
            </Pressable>
          ) : null}
          {askMutation.isPending ? (
            <View style={[styles.reply, { backgroundColor: colors.elevated }]}>
              <Text style={[styles.replyLabel, { color: colors.primary }]}>
                سراج AI
              </Text>
              <Text style={[styles.replyText, { color: colors.text }]}>
                أفكر في إجابة مناسبة…
              </Text>
            </View>
          ) : null}
          {reply ? (
            <View style={[styles.reply, { backgroundColor: colors.elevated }]}>
              <Text style={[styles.replyLabel, { color: colors.primary }]}>
                سراج AI
              </Text>
              <Text style={[styles.replyText, { color: colors.text }]}>
                {reply}
              </Text>
            </View>
          ) : null}
        </ScrollView>
        <View
          style={[
            styles.composer,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          <TextInput
            value={prompt}
            onChangeText={setPrompt}
            multiline
            placeholder="اكتب طلبك هنا"
            placeholderTextColor={colors.muted}
            style={[
              styles.input,
              { color: colors.text, textAlign: isRTL ? "right" : "left" },
            ]}
          />
          <Pressable
            disabled={askMutation.isPending || !prompt.trim()}
            onPress={ask}
            style={({ pressed }) => [
              styles.send,
              {
                backgroundColor: colors.primary,
                opacity:
                  pressed || askMutation.isPending || !prompt.trim() ? 0.55 : 1,
              },
            ]}
          >
            <MaterialIcons name="arrow-upward" size={19} color="#FFFFFF" />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: "center", gap: 11, paddingTop: 10, paddingBottom: 18 },
  mark: { padding: 3, borderRadius: 16 },
  title: { fontSize: 21, fontWeight: "900" },
  status: { alignItems: "center", gap: 5, marginTop: 4 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  statusText: { fontSize: 11, fontWeight: "700" },
  body: { flexGrow: 1, justifyContent: "center", paddingBottom: 16 },
  welcome: {
    borderRadius: 25,
    padding: 22,
    borderWidth: 1,
    alignItems: "center",
  },
  welcomeTitle: { fontSize: 20, fontWeight: "900", marginTop: 13 },
  welcomeText: {
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
    marginTop: 9,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 7,
    marginTop: 17,
  },
  reply: { borderRadius: 18, padding: 15, marginTop: 14 },
  replyLabel: { fontSize: 11, fontWeight: "900", marginBottom: 6 },
  replyText: { fontSize: 13, lineHeight: 20 },
  errorCard: {
    flexDirection: "row",
    gap: 9,
    alignItems: "center",
    borderRadius: 16,
    padding: 13,
    marginTop: 13,
  },
  errorTitle: { color: "#B74747", fontSize: 12, fontWeight: "900" },
  errorText: { color: "#B46A6A", fontSize: 10, lineHeight: 15, marginTop: 3 },
  composer: {
    minHeight: 58,
    borderWidth: 1,
    borderRadius: 18,
    alignItems: "center",
    padding: 7,
    gap: 7,
    marginBottom: 8,
  },
  input: {
    flex: 1,
    minHeight: 38,
    maxHeight: 90,
    paddingHorizontal: 8,
    fontSize: 14,
  },
  send: {
    width: 39,
    height: 39,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
});
