import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as ImagePicker from "expo-image-picker";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { VideoView, useVideoPlayer } from "expo-video";
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from "expo-audio";

import { AppScreen, IconTap, StatusPill } from "@/components/siraj";
import { useSiraj, useSirajColors } from "@/lib/siraj-store";

type Quality = "low" | "balanced" | "high";
type PickedMedia = {
  uri: string;
  type: "image" | "video" | "audio";
  name?: string;
  size?: number;
};

function VideoPreview({ uri }: { uri: string }) {
  const player = useVideoPlayer(uri, (videoPlayer) => {
    videoPlayer.muted = true;
  });
  return (
    <VideoView
      style={styles.preview}
      player={player}
      nativeControls
      contentFit="cover"
    />
  );
}

export default function MediaScreen() {
  const {
    chatId,
    mode,
    source: requestedSource,
  } = useLocalSearchParams<{
    chatId: string;
    mode?: string;
    source?: "library" | "camera-image" | "camera-video";
  }>();
  const router = useRouter();
  const { sendMessage, isRTL } = useSiraj();
  const colors = useSirajColors();
  const [asset, setAsset] = useState<PickedMedia | null>(null);
  const [quality, setQuality] = useState<Quality>("balanced");
  const openedRequestedSource = useRef(false);
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder);
  const qualityOptions = useMemo<
    { id: Quality; title: string; detail: string; imageQuality: number }[]
  >(
    () => [
      {
        id: "low",
        title: "موفرة",
        detail: "أقل استهلاكاً للبيانات",
        imageQuality: 0.35,
      },
      {
        id: "balanced",
        title: "متوازنة",
        detail: "جودة مناسبة للمشاركة",
        imageQuality: 0.7,
      },
      {
        id: "high",
        title: "عالية",
        detail: "أفضل تفاصيل وحجم أكبر",
        imageQuality: 1,
      },
    ],
    [],
  );
  const choose = useCallback(
    async (source: "library" | "camera-image" | "camera-video") => {
      const imageQuality =
        qualityOptions.find((item) => item.id === quality)?.imageQuality ?? 0.7;
      const needsCamera = source !== "library";
      if (needsCamera) {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          Alert.alert(
            "إذن الكاميرا",
            "اسمح بالوصول إلى الكاميرا لتلتقط صورة أو فيديو مباشرة.",
          );
          return;
        }
      }
      const options = {
        mediaTypes:
          source === "camera-image"
            ? ImagePicker.MediaTypeOptions.Images
            : source === "camera-video"
              ? ImagePicker.MediaTypeOptions.Videos
              : ImagePicker.MediaTypeOptions.All,
        quality: imageQuality,
        allowsEditing: false,
        videoMaxDuration: 90,
      };
      const result =
        source === "library"
          ? await ImagePicker.launchImageLibraryAsync(options)
          : await ImagePicker.launchCameraAsync(options);
      if (result.canceled) return;
      const selected = result.assets[0];
      setAsset({
        uri: selected.uri,
        type: selected.type === "video" ? "video" : "image",
        name: selected.fileName ?? undefined,
        size: selected.fileSize ?? undefined,
      });
    },
    [quality, qualityOptions],
  );
  useEffect(() => {
    if (!requestedSource || openedRequestedSource.current) return;
    openedRequestedSource.current = true;
    void choose(requestedSource);
  }, [choose, requestedSource]);
  const send = () => {
    if (!asset || !chatId) return;
    sendMessage(chatId, {
      media: {
        uri: asset.uri,
        type: asset.type,
        name: asset.name,
        quality: qualityOptions.find((item) => item.id === quality)?.title,
      },
    });
    router.back();
  };
  const toggleRecording = async () => {
    if (recorderState.isRecording) {
      await recorder.stop();
      if (recorder.uri)
        setAsset({
          uri: recorder.uri,
          type: "audio",
          name: "voice-message.m4a",
        });
      return;
    }
    const permission = await requestRecordingPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "إذن الميكروفون",
        "اسمح بالوصول إلى الميكروفون لتسجيل رسالة صوتية.",
      );
      return;
    }
    await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
    await recorder.prepareToRecordAsync();
    recorder.record();
  };
  const sizeText = asset?.size
    ? `${(asset.size / 1024 / 1024).toFixed(1)} MB`
    : asset
      ? "الحجم يحدده جهازك"
      : "اختر ملفاً للمعاينة";
  return (
    <AppScreen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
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
            إرسال وسائط
          </Text>
          <View style={{ width: 42 }} />
        </View>
        <View
          style={[
            styles.previewWrap,
            { backgroundColor: colors.elevated, borderColor: colors.border },
          ]}
        >
          {asset?.type === "image" ? (
            <Image source={{ uri: asset.uri }} style={styles.preview} />
          ) : asset?.type === "video" ? (
            <VideoPreview uri={asset.uri} />
          ) : mode === "audio" ? (
            <View style={styles.placeholder}>
              <View
                style={[
                  styles.placeholderIcon,
                  {
                    backgroundColor: recorderState.isRecording
                      ? "#D85757"
                      : colors.primary,
                  },
                ]}
              >
                <MaterialIcons
                  name={recorderState.isRecording ? "stop" : "mic"}
                  size={31}
                  color="#FFFFFF"
                />
              </View>
              <Text style={[styles.placeholderTitle, { color: colors.text }]}>
                {recorderState.isRecording
                  ? "جاري تسجيل رسالتك"
                  : asset
                    ? "رسالة صوتية جاهزة"
                    : "رسالة صوتية"}
              </Text>
              <Text style={[styles.placeholderText, { color: colors.muted }]}>
                {recorderState.isRecording
                  ? "أوقف التسجيل عندما تنتهي."
                  : asset
                    ? "يمكنك إرسال التسجيل الآن."
                    : "اضغط الزر أدناه لبدء التسجيل."}
              </Text>
            </View>
          ) : (
            <View style={styles.placeholder}>
              <View
                style={[
                  styles.placeholderIcon,
                  { backgroundColor: colors.primary },
                ]}
              >
                <MaterialIcons name="perm-media" size={31} color="#FFFFFF" />
              </View>
              <Text style={[styles.placeholderTitle, { color: colors.text }]}>
                معاينة قبل الإرسال
              </Text>
              <Text style={[styles.placeholderText, { color: colors.muted }]}>
                يمكنك اختيار صورة أو فيديو من جهازك أو التقاطه مباشرة.
              </Text>
            </View>
          )}
        </View>
        {mode === "audio" ? (
          <Pressable
            onPress={toggleRecording}
            style={({ pressed }) => [
              styles.record,
              {
                backgroundColor: recorderState.isRecording
                  ? "#D85757"
                  : colors.primary,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <MaterialIcons
              name={recorderState.isRecording ? "stop" : "mic"}
              size={22}
              color="#FFFFFF"
            />
            <Text style={styles.recordText}>
              {recorderState.isRecording
                ? "إيقاف وحفظ التسجيل"
                : asset
                  ? "تسجيل رسالة جديدة"
                  : "بدء التسجيل"}
            </Text>
          </Pressable>
        ) : (
          <View
            style={[
              styles.sourceRow,
              { flexDirection: isRTL ? "row-reverse" : "row" },
            ]}
          >
            <Pressable
              onPress={() => choose("library")}
              style={[
                styles.source,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <MaterialIcons
                name="photo-library"
                size={23}
                color={colors.primary}
              />
              <Text style={[styles.sourceText, { color: colors.text }]}>
                المعرض
              </Text>
            </Pressable>
            <Pressable
              onPress={() => choose("camera-image")}
              style={[
                styles.source,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <MaterialIcons
                name="photo-camera"
                size={23}
                color={colors.primary}
              />
              <Text style={[styles.sourceText, { color: colors.text }]}>
                صورة
              </Text>
            </Pressable>
            <Pressable
              onPress={() => choose("camera-video")}
              style={[
                styles.source,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <MaterialIcons name="videocam" size={23} color={colors.primary} />
              <Text style={[styles.sourceText, { color: colors.text }]}>
                فيديو
              </Text>
            </Pressable>
          </View>
        )}
        {mode !== "audio" ? (
          <>
            <View
              style={[
                styles.qualityHead,
                { flexDirection: isRTL ? "row-reverse" : "row" },
              ]}
            >
              <View>
                <Text
                  style={[
                    styles.sectionTitle,
                    { color: colors.text, textAlign: isRTL ? "right" : "left" },
                  ]}
                >
                  جودة الإرسال
                </Text>
                <Text
                  style={[
                    styles.sectionSub,
                    {
                      color: colors.muted,
                      textAlign: isRTL ? "right" : "left",
                    },
                  ]}
                >
                  اختر ما يناسب شبكتك ومساحة التخزين.
                </Text>
              </View>
              <StatusPill text={sizeText} tone="neutral" />
            </View>
            <View style={styles.qualities}>
              {qualityOptions.map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() => setQuality(item.id)}
                  style={[
                    styles.quality,
                    {
                      backgroundColor:
                        quality === item.id ? "#ECEBFF" : colors.surface,
                      borderColor:
                        quality === item.id ? colors.primary : colors.border,
                      flexDirection: isRTL ? "row-reverse" : "row",
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.radio,
                      {
                        borderColor:
                          quality === item.id ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    {quality === item.id ? (
                      <View
                        style={[
                          styles.dot,
                          { backgroundColor: colors.primary },
                        ]}
                      />
                    ) : null}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        styles.qualityTitle,
                        {
                          color: colors.text,
                          textAlign: isRTL ? "right" : "left",
                        },
                      ]}
                    >
                      {item.title}
                    </Text>
                    <Text
                      style={[
                        styles.qualityDetail,
                        {
                          color: colors.muted,
                          textAlign: isRTL ? "right" : "left",
                        },
                      ]}
                    >
                      {item.detail}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>
            <View
              style={[
                styles.note,
                {
                  backgroundColor: colors.elevated,
                  flexDirection: isRTL ? "row-reverse" : "row",
                },
              ]}
            >
              <MaterialIcons
                name="info-outline"
                size={18}
                color={colors.primary}
              />
              <Text
                style={[
                  styles.noteText,
                  { color: colors.muted, textAlign: isRTL ? "right" : "left" },
                ]}
              >
                تنطبق الجودة مباشرة على الصور. أمّا الفيديو فيُرسل مع تفضيل
                الجودة المختار ويُحسّن على الخادم عند تفعيل الرفع الإنتاجي.
              </Text>
            </View>
          </>
        ) : null}
        <Pressable
          disabled={!asset}
          onPress={send}
          style={({ pressed }) => [
            styles.send,
            {
              backgroundColor: asset ? colors.primary : colors.border,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <MaterialIcons name="send" size={20} color="#FFFFFF" />
          <Text style={styles.sendText}>
            {asset ? "إرسال الآن" : "اختر وسائط أولاً"}
          </Text>
        </Pressable>
      </ScrollView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 32 },
  top: {
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 10,
  },
  title: { fontSize: 18, fontWeight: "900" },
  previewWrap: {
    height: 255,
    borderRadius: 23,
    overflow: "hidden",
    borderWidth: 1,
    marginTop: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  preview: { width: "100%", height: "100%" },
  placeholder: { alignItems: "center", paddingHorizontal: 30 },
  placeholderIcon: {
    width: 60,
    height: 60,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 13,
  },
  placeholderTitle: { fontSize: 17, fontWeight: "900" },
  placeholderText: {
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
    marginTop: 7,
  },
  sourceRow: { gap: 9, marginTop: 14 },
  source: {
    flex: 1,
    height: 74,
    borderWidth: 1,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  sourceText: { fontSize: 11, fontWeight: "900" },
  record: {
    height: 53,
    borderRadius: 17,
    marginTop: 14,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row-reverse",
    gap: 8,
  },
  recordText: { color: "#FFFFFF", fontWeight: "900", fontSize: 13 },
  qualityHead: {
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 25,
    marginBottom: 11,
  },
  sectionTitle: { fontSize: 16, fontWeight: "900" },
  sectionSub: { fontSize: 11, marginTop: 4 },
  qualities: { gap: 8 },
  quality: {
    borderRadius: 17,
    borderWidth: 1,
    padding: 13,
    alignItems: "center",
    gap: 10,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  qualityTitle: { fontSize: 13, fontWeight: "900" },
  qualityDetail: { fontSize: 10, marginTop: 3 },
  note: {
    borderRadius: 15,
    padding: 12,
    gap: 8,
    alignItems: "flex-start",
    marginTop: 14,
  },
  noteText: { flex: 1, fontSize: 10, lineHeight: 16 },
  send: {
    height: 53,
    borderRadius: 17,
    marginTop: 20,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row-reverse",
    gap: 8,
  },
  sendText: { color: "#FFFFFF", fontSize: 14, fontWeight: "900" },
});
