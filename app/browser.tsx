import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as Linking from "expo-linking";
import { useRouter } from "expo-router";
import { WebView } from "react-native-webview";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { AppScreen, IconTap } from "@/components/siraj";
import {
  BrowserFavorite,
  BrowserHistoryEntry,
  useSiraj,
  useSirajColors,
} from "@/lib/siraj-store";

const GOOGLE_HOME = "https://www.google.com/?hl=ar";
type BrowserTarget = Pick<BrowserFavorite, "url" | "title">;

function toWebUrl(input: string) {
  const clean = input.trim();
  if (!clean) return GOOGLE_HOME;
  if (/^https?:\/\//i.test(clean)) return clean;
  if (/^[\w.-]+\.[a-z]{2,}(\/.*)?$/i.test(clean)) return `https://${clean}`;
  return `https://www.google.com/search?q=${encodeURIComponent(clean)}&hl=ar`;
}

function compactUrl(url: string) {
  return url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");
}

export default function BrowserScreen() {
  const router = useRouter();
  const {
    state,
    isRTL,
    recordBrowserVisit,
    toggleBrowserFavorite,
    clearBrowserHistory,
  } = useSiraj();
  const colors = useSirajColors();
  const webRef = useRef<WebView>(null);
  const entrance = useRef(new Animated.Value(0)).current;
  const [url, setUrl] = useState(GOOGLE_HOME);
  const [currentUrl, setCurrentUrl] = useState(GOOGLE_HOME);
  const [currentTitle, setCurrentTitle] = useState("Google");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);
  const [error, setError] = useState("");
  const [libraryOpen, setLibraryOpen] = useState(false);
  useEffect(() => {
    Animated.timing(entrance, {
      toValue: 1,
      duration: 240,
      useNativeDriver: true,
    }).start();
  }, [entrance]);
  const isFavorite = state.browserFavorites.some(
    (item) => item.url === currentUrl,
  );
  const openTarget = (target: BrowserTarget) => {
    setInput(target.url);
    setCurrentUrl(target.url);
    setCurrentTitle(target.title);
    setError("");
    setLibraryOpen(false);
    setUrl(target.url);
  };
  const browse = () =>
    openTarget({ url: toWebUrl(input), title: input.trim() || "Google" });
  const allowed = (nextUrl: string) => /^https?:\/\//i.test(nextUrl);
  const openExternalBrowser = async () => {
    try {
      const supported = await Linking.canOpenURL(currentUrl);
      if (!supported) {
        Alert.alert(
          "فتح المتصفح الخارجي",
          "لا يتوفر متصفح خارجي لفتح هذا الرابط على جهازك.",
        );
        return;
      }
      await Linking.openURL(currentUrl);
    } catch {
      Alert.alert(
        "فتح المتصفح الخارجي",
        "تعذر فتح الصفحة خارج سراج. أعد المحاولة لاحقاً.",
      );
    }
  };
  const formatVisitedAt = (entry: BrowserHistoryEntry) =>
    new Intl.DateTimeFormat(isRTL ? "ar" : "en", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(entry.visitedAtMs));
  const iconButton = (
    icon: keyof typeof MaterialIcons.glyphMap,
    label: string,
    enabled: boolean,
    onPress: () => void,
    active = false,
  ) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={!enabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.tool,
        {
          backgroundColor: active ? colors.primary : colors.elevated,
          opacity: enabled ? (pressed ? 0.65 : 1) : 0.38,
        },
      ]}
    >
      <MaterialIcons
        name={icon}
        size={20}
        color={active ? "#FFFFFF" : colors.text}
      />
    </Pressable>
  );
  const LibraryRow = ({
    entry,
    history = false,
  }: {
    entry: BrowserTarget & Partial<BrowserHistoryEntry>;
    history?: boolean;
  }) => (
    <Pressable
      onPress={() => openTarget(entry)}
      style={({ pressed }) => [
        styles.libraryRow,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          opacity: pressed ? 0.7 : 1,
          flexDirection: isRTL ? "row-reverse" : "row",
        },
      ]}
    >
      <View style={[styles.libraryIcon, { backgroundColor: colors.elevated }]}>
        <MaterialIcons
          name={history ? "history" : "star"}
          size={17}
          color={history ? colors.primary : "#E4A400"}
        />
      </View>
      <View style={{ flex: 1 }}>
        <Text
          numberOfLines={1}
          style={[
            styles.libraryTitle,
            { color: colors.text, textAlign: isRTL ? "right" : "left" },
          ]}
        >
          {entry.title || compactUrl(entry.url)}
        </Text>
        <Text
          numberOfLines={1}
          style={[
            styles.librarySub,
            { color: colors.muted, textAlign: isRTL ? "right" : "left" },
          ]}
        >
          {history && entry.visitedAtMs
            ? formatVisitedAt(entry as BrowserHistoryEntry)
            : compactUrl(entry.url)}
        </Text>
      </View>
      <MaterialIcons
        name={isRTL ? "chevron-left" : "chevron-right"}
        size={20}
        color={colors.muted}
      />
    </Pressable>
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
  return (
    <AppScreen padded={false}>
      <Animated.View style={[styles.fullscreenEntry, entryStyle]}>
        <View
          style={[
            styles.head,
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
              label="رجوع"
              onPress={() => router.back()}
            />
            <View style={{ flex: 1 }}>
              <Text
                style={[
                  styles.title,
                  { color: colors.text, textAlign: isRTL ? "right" : "left" },
                ]}
              >
                تصفح الويب
              </Text>
              <Text
                style={[
                  styles.subtitle,
                  { color: colors.muted, textAlign: isRTL ? "right" : "left" },
                ]}
              >
                بحث Google داخل سراج
              </Text>
            </View>
            <MaterialIcons name="language" size={23} color={colors.primary} />
          </View>
          <View
            style={[
              styles.address,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                flexDirection: isRTL ? "row-reverse" : "row",
              },
            ]}
          >
            <MaterialIcons name="search" size={19} color={colors.muted} />
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="ابحث أو اكتب عنوان موقع"
              placeholderTextColor={colors.muted}
              returnKeyType="go"
              onSubmitEditing={browse}
              autoCapitalize="none"
              autoCorrect={false}
              style={[
                styles.input,
                { color: colors.text, textAlign: isRTL ? "right" : "left" },
              ]}
            />
            <Pressable
              accessibilityLabel="فتح العنوان"
              onPress={browse}
              style={({ pressed }) => [
                styles.go,
                {
                  backgroundColor: colors.primary,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <MaterialIcons
                name={isRTL ? "arrow-back" : "arrow-forward"}
                size={19}
                color="#FFFFFF"
              />
            </Pressable>
          </View>
          <View
            style={[
              styles.toolbar,
              { flexDirection: isRTL ? "row-reverse" : "row" },
            ]}
          >
            {iconButton(
              isRTL ? "arrow-forward" : "arrow-back",
              "الرجوع للصفحة السابقة",
              canGoBack,
              () => webRef.current?.goBack(),
            )}
            {iconButton(
              isRTL ? "arrow-back" : "arrow-forward",
              "التقدم للصفحة التالية",
              canGoForward,
              () => webRef.current?.goForward(),
            )}
            {iconButton("refresh", "تحديث الصفحة", true, () =>
              webRef.current?.reload(),
            )}
            {iconButton(
              "open-in-new",
              "فتح في المتصفح الخارجي",
              true,
              () => void openExternalBrowser(),
            )}
            {iconButton(
              isFavorite ? "star" : "star-border",
              isFavorite ? "إزالة من المفضلة" : "حفظ في المفضلة",
              true,
              () =>
                toggleBrowserFavorite({ url: currentUrl, title: currentTitle }),
              isFavorite,
            )}
            <Pressable
              onPress={() => setLibraryOpen((open) => !open)}
              style={({ pressed }) => [
                styles.libraryButton,
                {
                  backgroundColor: libraryOpen
                    ? colors.primary
                    : colors.elevated,
                  opacity: pressed ? 0.72 : 1,
                  flexDirection: isRTL ? "row-reverse" : "row",
                },
              ]}
            >
              <MaterialIcons
                name="bookmarks"
                size={17}
                color={libraryOpen ? "#FFFFFF" : colors.primary}
              />
              <Text
                style={[
                  styles.libraryButtonText,
                  { color: libraryOpen ? "#FFFFFF" : colors.primary },
                ]}
              >
                المحفوظة
              </Text>
            </Pressable>
          </View>
          {loading ? (
            <View
              style={[styles.progressTrack, { backgroundColor: colors.border }]}
            >
              <View
                style={[
                  styles.progressValue,
                  {
                    backgroundColor: colors.primary,
                    width: `${Math.max(8, Math.round(progress * 100))}%`,
                  },
                ]}
              />
            </View>
          ) : null}
        </View>
        {libraryOpen ? (
          <View
            style={[
              styles.library,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
              },
            ]}
          >
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.libraryContent}
            >
              <View
                style={[
                  styles.libraryHead,
                  { flexDirection: isRTL ? "row-reverse" : "row" },
                ]}
              >
                <Text
                  style={[
                    styles.libraryHeading,
                    { color: colors.text, textAlign: isRTL ? "right" : "left" },
                  ]}
                >
                  المفضلة
                </Text>
                <Text style={[styles.libraryCount, { color: colors.muted }]}>
                  {state.browserFavorites.length}
                </Text>
              </View>
              {state.browserFavorites.length ? (
                state.browserFavorites.map((entry) => (
                  <LibraryRow key={entry.url} entry={entry} />
                ))
              ) : (
                <Text
                  style={[
                    styles.emptyLibrary,
                    {
                      color: colors.muted,
                      textAlign: isRTL ? "right" : "left",
                    },
                  ]}
                >
                  احفظ أي صفحة بالنجمة لتظهر هنا.
                </Text>
              )}
              <View
                style={[
                  styles.libraryHead,
                  {
                    marginTop: 14,
                    flexDirection: isRTL ? "row-reverse" : "row",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.libraryHeading,
                    { color: colors.text, textAlign: isRTL ? "right" : "left" },
                  ]}
                >
                  سجل التصفح
                </Text>
                {state.browserHistory.length ? (
                  <Pressable onPress={clearBrowserHistory}>
                    <Text style={[styles.clear, { color: colors.primary }]}>
                      مسح السجل
                    </Text>
                  </Pressable>
                ) : null}
              </View>
              {state.browserHistory.length ? (
                state.browserHistory.map((entry) => (
                  <LibraryRow
                    key={`${entry.url}-${entry.visitedAtMs}`}
                    entry={entry}
                    history
                  />
                ))
              ) : (
                <Text
                  style={[
                    styles.emptyLibrary,
                    {
                      color: colors.muted,
                      textAlign: isRTL ? "right" : "left",
                    },
                  ]}
                >
                  سيظهر هنا آخر ما فتحته داخل المتصفح.
                </Text>
              )}
            </ScrollView>
          </View>
        ) : null}
        {Platform.OS === "web" ? (
          <View
            style={[styles.webFallback, { backgroundColor: colors.elevated }]}
          >
            <MaterialIcons
              name="open-in-new"
              size={29}
              color={colors.primary}
            />
            <Text style={[styles.fallbackTitle, { color: colors.text }]}>
              المتصفح المصغر مخصص لتطبيق الهاتف
            </Text>
            <Text style={[styles.fallbackText, { color: colors.muted }]}>
              افتح سراج على Android لتصفح المواقع داخل التطبيق.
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
                  size={29}
                  color={colors.primary}
                />
                <Text style={[styles.errorTitle, { color: colors.text }]}>
                  تعذّر فتح الصفحة
                </Text>
                <Text style={[styles.errorText, { color: colors.muted }]}>
                  {error}
                </Text>
                <View
                  style={[
                    styles.errorActions,
                    { flexDirection: isRTL ? "row-reverse" : "row" },
                  ]}
                >
                  <Pressable
                    onPress={() => {
                      setError("");
                      webRef.current?.reload();
                    }}
                    style={[styles.retry, { backgroundColor: colors.primary }]}
                  >
                    <Text style={styles.retryText}>إعادة المحاولة</Text>
                  </Pressable>
                  <Pressable
                    onPress={() =>
                      openTarget({ url: GOOGLE_HOME, title: "Google" })
                    }
                    style={[styles.homeRetry, { borderColor: colors.border }]}
                  >
                    <Text
                      style={[styles.homeRetryText, { color: colors.text }]}
                    >
                      Google
                    </Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <WebView
                ref={webRef}
                source={{ uri: url }}
                onLoadStart={() => {
                  setLoading(true);
                  setProgress(0.08);
                  setError("");
                }}
                onLoadProgress={(event) =>
                  setProgress(event.nativeEvent.progress)
                }
                onLoadEnd={() => {
                  setLoading(false);
                  setProgress(1);
                  recordBrowserVisit({
                    url: currentUrl,
                    title: currentTitle || compactUrl(currentUrl),
                  });
                }}
                onError={(event) => {
                  setLoading(false);
                  setError(
                    event.nativeEvent.description ||
                      "تحقق من اتصال الإنترنت ثم أعد المحاولة.",
                  );
                }}
                onHttpError={(event) => {
                  setLoading(false);
                  setError(
                    `تعذّر فتح الصفحة. رمز الخادم ${event.nativeEvent.statusCode}.`,
                  );
                }}
                onNavigationStateChange={(navigation) => {
                  setCanGoBack(navigation.canGoBack);
                  setCanGoForward(navigation.canGoForward);
                  setCurrentUrl(navigation.url);
                  setCurrentTitle(
                    navigation.title || compactUrl(navigation.url),
                  );
                }}
                onShouldStartLoadWithRequest={(request) => allowed(request.url)}
                setSupportMultipleWindows={false}
                javaScriptEnabled
                domStorageEnabled
              />
            )}{" "}
          </View>
        )}
      </Animated.View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  fullscreenEntry: { flex: 1 },
  head: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 11,
  },
  top: { alignItems: "center", gap: 10 },
  title: { fontSize: 17, fontWeight: "900" },
  subtitle: { fontSize: 10, marginTop: 2 },
  address: {
    minHeight: 50,
    borderWidth: 1,
    borderRadius: 15,
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 10,
    marginTop: 11,
  },
  input: { flex: 1, minHeight: 42, fontSize: 13 },
  go: {
    width: 35,
    height: 35,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  toolbar: { alignItems: "center", gap: 7, marginTop: 10 },
  tool: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  libraryButton: {
    minHeight: 36,
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    borderRadius: 11,
  },
  libraryButtonText: { fontSize: 10, fontWeight: "900" },
  progressTrack: {
    height: 3,
    borderRadius: 4,
    overflow: "hidden",
    marginTop: 10,
  },
  progressValue: { height: "100%", borderRadius: 4 },
  browser: { flex: 1, borderTopWidth: 1, overflow: "hidden" },
  library: { flex: 1, borderTopWidth: 1 },
  libraryContent: { padding: 16, paddingBottom: 26 },
  libraryHead: {
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  libraryHeading: { fontSize: 13, fontWeight: "900" },
  libraryCount: { fontSize: 10, fontWeight: "800" },
  libraryRow: {
    alignItems: "center",
    gap: 9,
    borderWidth: 1,
    borderRadius: 15,
    padding: 10,
    marginBottom: 7,
  },
  libraryIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  libraryTitle: { fontSize: 11, fontWeight: "900" },
  librarySub: { fontSize: 9, marginTop: 2 },
  emptyLibrary: { fontSize: 10, lineHeight: 16, paddingVertical: 8 },
  clear: { fontSize: 10, fontWeight: "900", padding: 3 },
  error: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 8,
  },
  errorTitle: { fontSize: 16, fontWeight: "900" },
  errorText: { fontSize: 11, lineHeight: 17, textAlign: "center" },
  errorActions: { gap: 8, marginTop: 5 },
  retry: { paddingHorizontal: 15, paddingVertical: 10, borderRadius: 12 },
  retryText: { color: "#FFFFFF", fontSize: 11, fontWeight: "900" },
  homeRetry: {
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
  },
  homeRetryText: { fontSize: 11, fontWeight: "900" },
  webFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 28,
    gap: 8,
  },
  fallbackTitle: { fontSize: 16, fontWeight: "900", textAlign: "center" },
  fallbackText: { fontSize: 12, lineHeight: 18 },
});
