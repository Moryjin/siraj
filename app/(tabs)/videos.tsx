import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { WebView } from "react-native-webview";

import { AppScreen, IconTap } from "@/components/siraj";
import {
  VideoQualityPreference,
  useSiraj,
  useSirajColors,
} from "@/lib/siraj-store";

const YOUTUBE_HOME = "https://m.youtube.com";
const qualityOptions: {
  id: VideoQualityPreference;
  label: string;
  hint: string;
}[] = [
  { id: "auto", label: "تلقائي", hint: "يختار YouTube الأنسب للشبكة" },
  {
    id: "data-saver",
    label: "موفر البيانات",
    hint: "يمنع التشغيل التلقائي لتقليل البيانات",
  },
  { id: "high", label: "جودة أعلى", hint: "يفضل الوضوح عند توفر شبكة مناسبة" },
];

function YoutubeSkeleton({
  background,
  muted,
  accent,
}: {
  background: string;
  muted: string;
  accent: string;
}) {
  const pulse = useRef(new Animated.Value(0.42)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 0.9,
          duration: 620,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.42,
          duration: 620,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);
  return (
    <View
      pointerEvents="none"
      style={[styles.skeleton, { backgroundColor: background }]}
    >
      <Animated.View style={{ opacity: pulse }}>
        <View style={[styles.skeletonHero, { backgroundColor: muted }]}>
          <View style={[styles.skeletonPlay, { borderColor: accent }]}>
            <MaterialIcons name="play-arrow" size={30} color={accent} />
          </View>
        </View>
        <View
          style={[
            styles.skeletonLine,
            styles.skeletonWide,
            { backgroundColor: muted },
          ]}
        />
        <View
          style={[
            styles.skeletonLine,
            styles.skeletonMedium,
            { backgroundColor: muted },
          ]}
        />
        <View style={styles.skeletonRows}>
          {[1, 2, 3].map((item) => (
            <View key={item} style={styles.skeletonRow}>
              <View
                style={[styles.skeletonAvatar, { backgroundColor: muted }]}
              />
              <View style={{ flex: 1, gap: 7 }}>
                <View
                  style={[
                    styles.skeletonLine,
                    { width: "78%", backgroundColor: muted },
                  ]}
                />
                <View
                  style={[
                    styles.skeletonLine,
                    { width: "48%", backgroundColor: muted },
                  ]}
                />
              </View>
            </View>
          ))}
        </View>
      </Animated.View>
      <Text style={[styles.skeletonLabel, { color: accent }]}>
        نجهّز صفحة الفيديو
      </Text>
    </View>
  );
}

export default function VideosScreen() {
  const router = useRouter();
  const { isRTL, state, setVideoQuality } = useSiraj();
  const colors = useSirajColors();
  const entrance = useRef(new Animated.Value(0)).current;
  const [query, setQuery] = useState("");
  const [uri, setUri] = useState(YOUTUBE_HOME);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [qualityOpen, setQualityOpen] = useState(false);
  const source = useMemo(() => ({ uri }), [uri]);
  const selectedQuality =
    qualityOptions.find((item) => item.id === state.videoQuality) ??
    qualityOptions[0];
  useEffect(() => {
    Animated.timing(entrance, {
      toValue: 1,
      duration: 240,
      useNativeDriver: true,
    }).start();
  }, [entrance]);
  const search = () => {
    const clean = query.trim();
    if (!clean) return;
    setError("");
    setLoading(true);
    setUri(
      `https://m.youtube.com/results?search_query=${encodeURIComponent(clean)}`,
    );
  };
  const allowed = (url: string) =>
    /^https:\/\/(m\.)?(youtube\.com|youtu\.be|google\.com|accounts\.google\.com)/.test(
      url,
    );
  const entryStyle = {
    opacity: entrance,
    transform: [
      {
        translateY: entrance.interpolate({
          inputRange: [0, 1],
          outputRange: [16, 0],
        }),
      },
    ],
  };
  const resetHome = () => {
    setQuery("");
    setError("");
    setLoading(true);
    setUri(YOUTUBE_HOME);
  };
  return (
    <AppScreen padded={false}>
      <Animated.View style={[styles.fullscreenEntry, entryStyle]}>
        <View
          style={[
            styles.toolbar,
            {
              backgroundColor: colors.background,
              borderBottomColor: colors.border,
            },
          ]}
        >
          <View
            style={[
              styles.top,
              { flexDirection: isRTL ? "row-reverse" : "row" },
            ]}
          >
            <IconTap
              icon={isRTL ? "arrow-forward" : "arrow-back"}
              label="العودة إلى سراج"
              onPress={() => router.replace("/" as never)}
            />
            <View style={{ flex: 1 }}>
              <Text
                style={[
                  styles.title,
                  { color: colors.text, textAlign: isRTL ? "right" : "left" },
                ]}
              >
                YouTube داخل سراج
              </Text>
              <Text
                style={[
                  styles.subtitle,
                  { color: colors.muted, textAlign: isRTL ? "right" : "left" },
                ]}
              >
                مشاهدة بملء الشاشة
              </Text>
            </View>
            <Pressable
              accessibilityLabel="الصفحة الرئيسية في يوتيوب"
              onPress={resetHome}
              style={({ pressed }) => [
                styles.home,
                {
                  backgroundColor: colors.elevated,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <MaterialIcons name="home" size={20} color={colors.primary} />
            </Pressable>
          </View>
          <View
            style={[
              styles.search,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                flexDirection: isRTL ? "row-reverse" : "row",
              },
            ]}
          >
            <MaterialIcons name="search" size={20} color={colors.muted} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="ابحث في YouTube"
              placeholderTextColor={colors.muted}
              returnKeyType="search"
              onSubmitEditing={search}
              style={[
                styles.input,
                { color: colors.text, textAlign: isRTL ? "right" : "left" },
              ]}
            />
            <Pressable
              accessibilityLabel="بحث في YouTube"
              onPress={search}
              style={({ pressed }) => [
                styles.searchButton,
                {
                  backgroundColor: colors.primary,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <MaterialIcons
                name={isRTL ? "arrow-back" : "arrow-forward"}
                size={18}
                color="#FFFFFF"
              />
            </Pressable>
          </View>
          <Pressable
            onPress={() => setQualityOpen((open) => !open)}
            style={[
              styles.qualityTrigger,
              {
                backgroundColor: colors.elevated,
                flexDirection: isRTL ? "row-reverse" : "row",
              },
            ]}
          >
            <MaterialIcons
              name="high-quality"
              size={16}
              color={colors.primary}
            />
            <Text style={[styles.qualityTriggerText, { color: colors.text }]}>
              {selectedQuality.label}
            </Text>
            <MaterialIcons
              name={qualityOpen ? "expand-less" : "expand-more"}
              size={17}
              color={colors.muted}
            />
          </Pressable>
          {qualityOpen ? (
            <View
              style={[
                styles.qualityPanel,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text
                style={[
                  styles.qualityTitle,
                  { color: colors.text, textAlign: isRTL ? "right" : "left" },
                ]}
              >
                تفضيل جودة الفيديو
              </Text>
              <Text
                style={[
                  styles.qualityNote,
                  { color: colors.muted, textAlign: isRTL ? "right" : "left" },
                ]}
              >
                يتحكم YouTube بالجودة الفعلية وفق الشبكة. موفر البيانات يمنع
                التشغيل التلقائي.
              </Text>
              <View
                style={[
                  styles.qualityOptions,
                  { flexDirection: isRTL ? "row-reverse" : "row" },
                ]}
              >
                {qualityOptions.map((option) => (
                  <Pressable
                    key={option.id}
                    onPress={() => {
                      setVideoQuality(option.id);
                      setQualityOpen(false);
                    }}
                    style={[
                      styles.qualityOption,
                      {
                        backgroundColor:
                          state.videoQuality === option.id
                            ? colors.primary
                            : colors.elevated,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.qualityOptionLabel,
                        {
                          color:
                            state.videoQuality === option.id
                              ? "#FFFFFF"
                              : colors.text,
                        },
                      ]}
                    >
                      {option.label}
                    </Text>
                    <Text
                      style={[
                        styles.qualityOptionHint,
                        {
                          color:
                            state.videoQuality === option.id
                              ? "#E5E5FF"
                              : colors.muted,
                        },
                      ]}
                    >
                      {option.hint}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}
        </View>
        {Platform.OS === "web" ? (
          <View
            style={[styles.webFallback, { backgroundColor: colors.elevated }]}
          >
            <MaterialIcons
              name="open-in-new"
              size={28}
              color={colors.primary}
            />
            <Text style={[styles.webTitle, { color: colors.text }]}>
              افتح YouTube الكامل من تطبيق سراج على الهاتف
            </Text>
            <Text style={[styles.webText, { color: colors.muted }]}>
              تتوفر المشاهدة المدمجة بملء الشاشة في تطبيق Android.
            </Text>
          </View>
        ) : (
          <View style={[styles.browser, { borderColor: colors.border }]}>
            {error ? (
              <View
                style={[styles.error, { backgroundColor: colors.elevated }]}
              >
                <MaterialIcons
                  name="wifi-off"
                  size={27}
                  color={colors.primary}
                />
                <Text style={[styles.errorTitle, { color: colors.text }]}>
                  تعذر فتح YouTube
                </Text>
                <Text style={[styles.errorText, { color: colors.muted }]}>
                  {error}
                </Text>
                <Pressable
                  onPress={resetHome}
                  style={[styles.retry, { backgroundColor: colors.primary }]}
                >
                  <Text style={styles.retryText}>إعادة المحاولة</Text>
                </Pressable>
              </View>
            ) : (
              <>
                <WebView
                  source={source}
                  cacheEnabled
                  cacheMode="LOAD_CACHE_ELSE_NETWORK"
                  androidLayerType="hardware"
                  onLoadStart={() => {
                    setLoading(true);
                    setError("");
                  }}
                  onLoadEnd={() => setLoading(false)}
                  onError={() => {
                    setLoading(false);
                    setError("تحقق من اتصال الإنترنت ثم أعد المحاولة.");
                  }}
                  onShouldStartLoadWithRequest={(request) =>
                    allowed(request.url)
                  }
                  setSupportMultipleWindows={false}
                  allowsInlineMediaPlayback
                  mediaPlaybackRequiresUserAction={
                    state.videoQuality === "data-saver"
                  }
                  javaScriptEnabled
                  domStorageEnabled
                />
                {loading ? (
                  <YoutubeSkeleton
                    background={colors.background}
                    muted={colors.elevated}
                    accent={colors.primary}
                  />
                ) : null}
              </>
            )}
          </View>
        )}
      </Animated.View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  fullscreenEntry: { flex: 1 },
  toolbar: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 10,
  },
  top: { alignItems: "center", gap: 10 },
  title: { fontSize: 16, fontWeight: "900" },
  subtitle: { fontSize: 10, marginTop: 2 },
  home: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  search: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: 15,
    alignItems: "center",
    paddingHorizontal: 10,
    gap: 8,
    marginTop: 10,
  },
  input: { flex: 1, fontSize: 13, minHeight: 40 },
  searchButton: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  qualityTrigger: {
    alignSelf: "flex-start",
    alignItems: "center",
    gap: 5,
    borderRadius: 10,
    paddingHorizontal: 9,
    paddingVertical: 6,
    marginTop: 8,
  },
  qualityTriggerText: { fontSize: 10, fontWeight: "900" },
  qualityPanel: { borderWidth: 1, borderRadius: 15, padding: 11, marginTop: 8 },
  qualityTitle: { fontSize: 12, fontWeight: "900" },
  qualityNote: { fontSize: 9, lineHeight: 14, marginTop: 3 },
  qualityOptions: { gap: 6, marginTop: 9 },
  qualityOption: {
    flex: 1,
    minHeight: 58,
    borderRadius: 11,
    padding: 8,
    justifyContent: "center",
  },
  qualityOptionLabel: { fontSize: 10, fontWeight: "900", textAlign: "center" },
  qualityOptionHint: {
    fontSize: 8,
    lineHeight: 11,
    marginTop: 3,
    textAlign: "center",
  },
  browser: { flex: 1, borderTopWidth: 1, overflow: "hidden" },
  skeleton: { ...StyleSheet.absoluteFillObject, zIndex: 2, padding: 16 },
  skeletonHero: {
    height: 178,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  skeletonPlay: {
    width: 56,
    height: 44,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.25)",
  },
  skeletonLine: { height: 10, borderRadius: 6 },
  skeletonWide: { width: "78%", marginTop: 18 },
  skeletonMedium: { width: "48%", marginTop: 8 },
  skeletonRows: { gap: 13, marginTop: 24 },
  skeletonRow: { flexDirection: "row-reverse", alignItems: "center", gap: 10 },
  skeletonAvatar: { width: 40, height: 40, borderRadius: 14 },
  skeletonLabel: {
    alignSelf: "center",
    fontSize: 10,
    fontWeight: "900",
    marginTop: 16,
  },
  error: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 25,
    gap: 8,
  },
  errorTitle: { fontWeight: "900", fontSize: 16 },
  errorText: { textAlign: "center", fontSize: 12 },
  retry: {
    paddingHorizontal: 17,
    paddingVertical: 11,
    borderRadius: 13,
    marginTop: 5,
  },
  retryText: { color: "#FFFFFF", fontWeight: "900", fontSize: 12 },
  webFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 28,
    gap: 8,
  },
  webTitle: { fontSize: 16, fontWeight: "900", textAlign: "center" },
  webText: { fontSize: 12, textAlign: "center", lineHeight: 18 },
});
