import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  CameraView,
  useCameraPermissions,
  useMicrophonePermissions,
} from "expo-camera";
import { setAudioModeAsync } from "expo-audio";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { AppScreen, Avatar } from "@/components/siraj";
import { ConversationPrivacyShield } from "@/lib/conversation-privacy";
import { useSiraj } from "@/lib/siraj-store";

function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const rest = (seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${rest}`;
}

export default function CallScreen() {
  const router = useRouter();
  const { chatId } = useLocalSearchParams<{ chatId: string }>();
  const { state, isRTL, setActiveCallStatus, endActiveCall } = useSiraj();
  const activeCall =
    state.activeCall?.chatId === chatId ? state.activeCall : undefined;
  const chat = state.chats.find((item) => item.id === chatId);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [microphonePermission, requestMicrophonePermission] =
    useMicrophonePermissions();
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(true);
  const [cameraEnabled, setCameraEnabled] = useState(true);
  const [facing, setFacing] = useState<"front" | "back">("front");
  const [duration, setDuration] = useState(0);
  const isVideo = activeCall?.kind === "video";
  const callKind = activeCall?.kind;
  const callStatus = activeCall?.status;
  const callStartedAtMs = activeCall?.startedAtMs;

  useEffect(() => {
    if (!callKind) return;
    void setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
    void (async () => {
      await requestMicrophonePermission();
      if (callKind === "video") await requestCameraPermission();
    })();
  }, [callKind, requestCameraPermission, requestMicrophonePermission]);

  useEffect(() => {
    if (callStatus !== "connecting") return;
    const timer = setTimeout(() => setActiveCallStatus("active"), 720);
    return () => clearTimeout(timer);
  }, [callStatus, setActiveCallStatus]);

  useEffect(() => {
    if (!callStartedAtMs) return;
    const update = () =>
      setDuration(
        Math.max(0, Math.floor((Date.now() - callStartedAtMs) / 1000)),
      );
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [callStartedAtMs]);

  const endCall = () => {
    endActiveCall(activeCall?.status === "active" ? "completed" : "cancelled");
    router.back();
  };
  const permissionReady =
    !isVideo ||
    Boolean(cameraPermission?.granted && microphonePermission?.granted);

  if (!activeCall)
    return (
      <AppScreen padded={false}>
        <View style={styles.fallback}>
          <Text style={styles.fallbackTitle}>لا توجد مكالمة نشطة</Text>
          <Pressable
            onPress={() => router.back()}
            style={styles.fallbackButton}
          >
            <Text style={styles.fallbackButtonText}>العودة للمحادثة</Text>
          </Pressable>
        </View>
      </AppScreen>
    );

  return (
    <AppScreen padded={false}>
      <ConversationPrivacyShield />
      <View style={styles.screen}>
        {isVideo && cameraEnabled && cameraPermission?.granted ? (
          <CameraView style={styles.camera} facing={facing} />
        ) : (
          <View style={styles.remoteFallback}>
            <View style={styles.ambientOne} />
            <View style={styles.ambientTwo} />
            <Avatar
              name={chat?.name || "سراج"}
              color={chat?.avatarColor || "#5B5CE2"}
              size={106}
            />
          </View>
        )}
        <View style={styles.overlay}>
          <View
            style={[
              styles.top,
              { flexDirection: isRTL ? "row-reverse" : "row" },
            ]}
          >
            <View style={styles.encryption}>
              <MaterialIcons name="lock" size={13} color="#BDEFE1" />
              <Text style={styles.encryptionText}>خصوصية المكالمة</Text>
            </View>
            <Text style={styles.type}>
              {isVideo ? "مكالمة فيديو" : "مكالمة صوتية"}
            </Text>
          </View>
          <View style={styles.identity}>
            <Text style={styles.name}>{chat?.name || "مستخدم سراج"}</Text>
            <Text style={styles.status}>
              {activeCall.status === "connecting"
                ? "جارٍ تجهيز الاتصال"
                : formatDuration(duration)}
            </Text>
            {isVideo ? (
              <Text style={styles.previewLabel}>
                {cameraEnabled && cameraPermission?.granted
                  ? "معاينة الكاميرا المحلية"
                  : "الكاميرا متوقفة"}
              </Text>
            ) : null}
          </View>
          {!permissionReady ? (
            <View style={styles.permissionCard}>
              <MaterialIcons name="privacy-tip" size={22} color="#BDEFE1" />
              <View style={{ flex: 1 }}>
                <Text style={styles.permissionTitle}>نحتاج إذن الوسائط</Text>
                <Text style={styles.permissionText}>
                  يسمح الإذن بتشغيل المعاينة وإعداد الصوت للمكالمة.
                </Text>
              </View>
              <Pressable
                onPress={() => {
                  void requestMicrophonePermission();
                  if (isVideo) void requestCameraPermission();
                }}
                style={styles.permissionButton}
              >
                <Text style={styles.permissionButtonText}>السماح</Text>
              </Pressable>
            </View>
          ) : null}
          <View
            style={[
              styles.note,
              { flexDirection: isRTL ? "row-reverse" : "row" },
            ]}
          >
            <MaterialIcons name="info-outline" size={15} color="#C9D0FF" />
            <Text style={styles.noteText}>
              تجربة الاتصال جاهزة محلياً. يتطلب ربط الطرف الآخر خدمة اتصال فوري
              آمنة.
            </Text>
          </View>
          <View
            style={[
              styles.controls,
              { flexDirection: isRTL ? "row-reverse" : "row" },
            ]}
          >
            <Pressable
              onPress={() => setMuted((value) => !value)}
              style={[styles.control, muted && styles.controlActive]}
            >
              <MaterialIcons
                name={muted ? "mic-off" : "mic"}
                size={22}
                color="#FFFFFF"
              />
              <Text style={styles.controlText}>
                {muted ? "تشغيل الصوت" : "كتم"}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setSpeaker((value) => !value)}
              style={[styles.control, speaker && styles.controlActive]}
            >
              <MaterialIcons
                name={speaker ? "volume-up" : "volume-off"}
                size={22}
                color="#FFFFFF"
              />
              <Text style={styles.controlText}>السماعة</Text>
            </Pressable>
            {isVideo ? (
              <Pressable
                onPress={() => setCameraEnabled((value) => !value)}
                style={[styles.control, !cameraEnabled && styles.controlActive]}
              >
                <MaterialIcons
                  name={cameraEnabled ? "videocam" : "videocam-off"}
                  size={22}
                  color="#FFFFFF"
                />
                <Text style={styles.controlText}>الفيديو</Text>
              </Pressable>
            ) : null}
            {isVideo ? (
              <Pressable
                onPress={() =>
                  setFacing((value) => (value === "front" ? "back" : "front"))
                }
                style={styles.control}
              >
                <MaterialIcons
                  name="flip-camera-android"
                  size={22}
                  color="#FFFFFF"
                />
                <Text style={styles.controlText}>تبديل</Text>
              </Pressable>
            ) : null}
            <Pressable onPress={endCall} style={styles.end}>
              <MaterialIcons name="call-end" size={25} color="#FFFFFF" />
              <Text style={styles.controlText}>إنهاء</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#171734", overflow: "hidden" },
  camera: { ...StyleSheet.absoluteFillObject },
  remoteFallback: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#25265B",
  },
  ambientOne: {
    position: "absolute",
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: "#4546A2",
    top: -85,
    right: -55,
    opacity: 0.52,
  },
  ambientTwo: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: "#16866C",
    bottom: -85,
    left: -55,
    opacity: 0.4,
  },
  overlay: { flex: 1, justifyContent: "space-between", padding: 22 },
  top: { justifyContent: "space-between", alignItems: "center" },
  encryption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(189,239,225,0.12)",
    borderRadius: 99,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  encryptionText: { color: "#BDEFE1", fontSize: 9, fontWeight: "900" },
  type: { color: "#E8E8FF", fontSize: 11, fontWeight: "800" },
  identity: { alignItems: "center", marginTop: 58 },
  name: { color: "#FFFFFF", fontSize: 26, fontWeight: "900" },
  status: { color: "#BDEFE1", fontSize: 13, fontWeight: "800", marginTop: 8 },
  previewLabel: {
    color: "#E8E8FF",
    fontSize: 10,
    marginTop: 5,
    backgroundColor: "rgba(0,0,0,0.28)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 99,
  },
  permissionCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "rgba(37,38,91,0.94)",
    borderWidth: 1,
    borderColor: "rgba(189,239,225,0.25)",
    borderRadius: 18,
    padding: 12,
    marginBottom: 14,
  },
  permissionTitle: { color: "#FFFFFF", fontSize: 12, fontWeight: "900" },
  permissionText: {
    color: "#C9D0FF",
    fontSize: 9,
    lineHeight: 14,
    marginTop: 2,
  },
  permissionButton: {
    backgroundColor: "#BDEFE1",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  permissionButtonText: { color: "#25265B", fontSize: 10, fontWeight: "900" },
  note: {
    alignSelf: "center",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(0,0,0,0.25)",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginTop: "auto",
    marginBottom: 13,
  },
  noteText: {
    flexShrink: 1,
    color: "#E8E8FF",
    fontSize: 9,
    lineHeight: 13,
    textAlign: "center",
  },
  controls: { alignItems: "flex-end", justifyContent: "center", gap: 10 },
  control: {
    width: 60,
    minHeight: 62,
    borderRadius: 19,
    backgroundColor: "rgba(18,18,48,0.7)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.16)",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  controlActive: { backgroundColor: "rgba(91,92,226,0.84)" },
  end: {
    width: 64,
    minHeight: 62,
    borderRadius: 20,
    backgroundColor: "#D85757",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  controlText: { color: "#FFFFFF", fontSize: 9, fontWeight: "900" },
  fallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  fallbackTitle: { fontSize: 17, fontWeight: "900", color: "#25265B" },
  fallbackButton: {
    backgroundColor: "#5B5CE2",
    borderRadius: 13,
    paddingHorizontal: 16,
    paddingVertical: 11,
    marginTop: 12,
  },
  fallbackButtonText: { color: "#FFFFFF", fontWeight: "900", fontSize: 12 },
});
