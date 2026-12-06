import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import * as ImageManipulator from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import * as Sharing from "expo-sharing";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";

import { AppScreen, IconTap } from "@/components/siraj";
import { SirajQrCard } from "@/components/ui/qr-card";
import { SIRAJ_FONTS } from "@/lib/design-tokens";
import { buildSirajLanUri, parseSirajInvite } from "@/lib/qr-code";
import {
  deleteLocalRoomMessage,
  joinLocalHost,
  LOCAL_ROOM_MAX_FILE_BYTES,
  LOCAL_ROOM_PORT,
  LocalRoomMessage,
  LocalRoomState,
  sendLocalRoomFile,
  sendLocalRoomMessage,
  startLocalHost,
  stopLocalRoom,
  subscribeLocalRoom,
} from "@/lib/local-room";
import { getLocalRoomExitConfirmation } from "@/lib/local-room-prompts";
import { useSiraj, useSirajColors } from "@/lib/siraj-store";

const initial: LocalRoomState = { mode: "idle", guestCount: 0, messages: [] };
const sizeLabel = (size: number) =>
  size
    ? `${(size / 1024 / 1024).toFixed(size > 1_000_000 ? 1 : 2)} MB`
    : "حجم غير معروف";
const isTransferring = (status?: string) =>
  status === "sending" || status === "receiving";

export default function LocalNetworkScreen() {
  const router = useRouter();
  const { state: appState, isRTL } = useSiraj();
  const colors = useSirajColors();
  const [room, setRoom] = useState(initial);
  const [host, setHost] = useState("");
  const [code, setCode] = useState("");
  const [text, setText] = useState("");
  const [sendingFile, setSendingFile] = useState(false);
  const [compressionNote, setCompressionNote] = useState("");
  const [showRoomQr, setShowRoomQr] = useState(false);
  const name = appState.profile.name || "مستخدم سراج";
  useEffect(() => subscribeLocalRoom(setRoom), []);
  const handleHostChange = (value: string) => {
    const parsed = parseSirajInvite(value);
    if (parsed?.kind === "lan") {
      setHost(parsed.host);
      setCode(parsed.code);
      return;
    }
    setHost(value);
  };
  const launchHost = async () => {
    await startLocalHost(name);
  };
  const join = async () => {
    if (!host.trim() || !code.trim()) return;
    await joinLocalHost(host, code, name);
  };
  const send = () => {
    sendLocalRoomMessage(name, text);
    setText("");
  };
  const active = room.mode === "hosting" || room.mode === "joined";
  const shareLocalFile = async (file: {
    uri: string;
    name: string;
    size?: number;
    mime?: string;
  }) => {
    if ((file.size ?? 0) > LOCAL_ROOM_MAX_FILE_BYTES) {
      Alert.alert(
        "الملف كبير",
        "الحد الأقصى لمشاركة ملف داخل الغرفة المحلية هو 3 ميجابايت.",
      );
      return;
    }
    setSendingFile(true);
    try {
      await sendLocalRoomFile(name, file);
    } catch (error) {
      Alert.alert(
        "تعذر الإرسال",
        error instanceof Error ? error.message : "حاول مرة أخرى.",
      );
    } finally {
      setSendingFile(false);
    }
  };
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });
    if (result.canceled) return;
    const asset = result.assets[0];
    let outgoing = {
      uri: asset.uri,
      name: asset.fileName ?? `image-${Date.now()}.jpg`,
      size: asset.fileSize,
      mime: asset.mimeType ?? "image/jpeg",
    };
    if (appState.autoCompressImages) {
      try {
        const compressed = await ImageManipulator.manipulateAsync(
          asset.uri,
          [{ resize: { width: 1280 } }],
          { compress: 0.72, format: ImageManipulator.SaveFormat.JPEG },
        );
        const info = await FileSystem.getInfoAsync(compressed.uri);
        const compressedSize =
          info.exists && "size" in info ? info.size : undefined;
        outgoing = {
          uri: compressed.uri,
          name: outgoing.name.replace(/\.[^.]+$/, "") + ".jpg",
          size: compressedSize,
          mime: "image/jpeg",
        };
        if (asset.fileSize && compressedSize)
          setCompressionNote(
            `ضُغطت الصورة من ${sizeLabel(asset.fileSize)} إلى ${sizeLabel(compressedSize)} قبل الإرسال.`,
          );
      } catch {
        setCompressionNote("تعذر ضغط الصورة، فسيتم إرسال النسخة الأصلية.");
      }
    }
    await shareLocalFile(outgoing);
  };
  const pickDocument = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: "*/*",
      copyToCacheDirectory: true,
    });
    if (!result.canceled) {
      const asset = result.assets[0];
      await shareLocalFile({
        uri: asset.uri,
        name: asset.name,
        size: asset.size,
        mime: asset.mimeType ?? "application/octet-stream",
      });
    }
  };
  const openAttachment = async (uri?: string) => {
    if (!uri) return;
    if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri);
    else
      Alert.alert("الملف محفوظ", "هذا الجهاز لا يدعم فتح ورقة المشاركة الآن.");
  };
  const deleteForEveryone = (item: LocalRoomMessage) => {
    Alert.alert(
      "حذف للجميع",
      "سيُحذف هذا العنصر من كل الأجهزة المتصلة بالغرفة الآن.",
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "حذف",
          style: "destructive",
          onPress: () => {
            if (!deleteLocalRoomMessage(name, item.id))
              Alert.alert(
                "تعذر الحذف",
                "يمكن حذف رسائلك وملفاتك فقط أثناء اتصال الغرفة.",
              );
          },
        },
      ],
    );
  };
  const confirmStop = () => {
    const confirmation = getLocalRoomExitConfirmation({
      hosting: room.mode === "hosting",
      guestCount: room.guestCount,
    });
    Alert.alert(confirmation.title, confirmation.message, [
      { text: "البقاء", style: "cancel" },
      {
        text: confirmation.destructiveLabel,
        style: "destructive",
        onPress: () => void stopLocalRoom(),
      },
    ]);
  };
  const retryTransfer = async (item: LocalRoomMessage) => {
    if (!item.attachment?.uri) return;
    await shareLocalFile({
      uri: item.attachment.uri,
      name: item.attachment.name,
      size: item.attachment.size,
      mime: item.attachment.mime,
    });
  };
  const renderMessage = ({ item }: { item: LocalRoomMessage }) => {
    const transferring = isTransferring(item.attachment?.status);
    const progress = item.attachment?.progress ?? 0;
    return (
      <View
        style={[
          styles.message,
          {
            backgroundColor: item.mine ? colors.bubble : colors.surface,
            alignSelf: item.mine
              ? isRTL
                ? "flex-start"
                : "flex-end"
              : isRTL
                ? "flex-end"
                : "flex-start",
          },
        ]}
      >
        {item.mine && !item.system ? (
          <Pressable
            onPress={() => deleteForEveryone(item)}
            style={[
              styles.delete,
              { alignSelf: isRTL ? "flex-start" : "flex-end" },
            ]}
          >
            <MaterialIcons
              name="delete-outline"
              size={16}
              color={item.mine ? "#EDEBFF" : colors.muted}
            />
          </Pressable>
        ) : null}
        {item.attachment?.isImage && item.attachment.uri ? (
          <Image source={{ uri: item.attachment.uri }} style={styles.image} />
        ) : null}
        <Text
          style={{
            color: item.mine ? "#FFFFFF" : colors.text,
            fontWeight: item.system ? "800" : "600",
            fontSize: 12,
            textAlign: isRTL ? "right" : "left",
          }}
        >
          {item.system
            ? item.text
            : item.attachment
              ? `${item.sender}: ${item.attachment.name}`
              : `${item.sender}: ${item.text}`}
        </Text>
        {item.attachment ? (
          <Pressable
            onPress={() => void openAttachment(item.attachment?.uri)}
            style={[
              styles.fileCard,
              {
                backgroundColor: item.mine
                  ? "rgba(255,255,255,0.16)"
                  : colors.elevated,
                flexDirection: isRTL ? "row-reverse" : "row",
              },
            ]}
          >
            <MaterialIcons
              name={item.attachment.isImage ? "image" : "insert-drive-file"}
              size={18}
              color={item.mine ? "#FFFFFF" : colors.primary}
            />
            <View style={{ flex: 1 }}>
              <Text
                numberOfLines={1}
                style={{
                  color: item.mine ? "#FFFFFF" : colors.text,
                  fontSize: 10,
                  fontWeight: "800",
                  textAlign: isRTL ? "right" : "left",
                }}
              >
                {item.attachment.name}
              </Text>
              <Text
                style={{
                  color: item.mine ? "#E5E5FF" : colors.muted,
                  fontSize: 9,
                  marginTop: 2,
                  textAlign: isRTL ? "right" : "left",
                }}
              >
                {transferring
                  ? `${item.attachment.status === "receiving" ? "جارٍ الاستقبال" : "جارٍ الإرسال"} · ${progress}% · ${sizeLabel(item.attachment.size)}`
                  : item.attachment.status === "failed"
                    ? "فشل النقل · اضغط لإعادة المحاولة"
                    : `${sizeLabel(item.attachment.size)} · اضغط لفتح`}
              </Text>
              {transferring ? (
                <View
                  style={[
                    styles.progress,
                    {
                      backgroundColor: item.mine
                        ? "rgba(255,255,255,0.3)"
                        : colors.border,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.progressValue,
                      {
                        backgroundColor: item.mine ? "#FFFFFF" : colors.primary,
                        width: `${progress}%`,
                      },
                    ]}
                  />
                </View>
              ) : null}
              {item.attachment.status === "failed" && item.mine ? (
                <Pressable
                  onPress={() => void retryTransfer(item)}
                  style={[
                    styles.retry,
                    {
                      borderColor: item.mine
                        ? "rgba(255,255,255,0.42)"
                        : colors.primary,
                    },
                  ]}
                >
                  <MaterialIcons
                    name="refresh"
                    size={14}
                    color={item.mine ? "#FFFFFF" : colors.primary}
                  />
                  <Text
                    style={{
                      color: item.mine ? "#FFFFFF" : colors.primary,
                      fontSize: 9,
                      fontWeight: "900",
                    }}
                  >
                    إعادة المحاولة
                  </Text>
                </Pressable>
              ) : null}
            </View>
          </Pressable>
        ) : null}
        <Text
          style={{
            color: item.mine ? "#E5E5FF" : colors.muted,
            fontSize: 9,
            marginTop: 4,
            textAlign: isRTL ? "right" : "left",
          }}
        >
          {item.time}
        </Text>
      </View>
    );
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
        <Text style={[styles.title, { color: colors.text }]}>
          الغرفة المحلية
        </Text>
        <View style={{ width: 42 }} />
      </View>
      <View
        style={[
          styles.hero,
          {
            backgroundColor: colors.nightCard,
            borderColor: colors.border,
            borderWidth: 1,
            flexDirection: isRTL ? "row-reverse" : "row",
          },
        ]}
      >
        <MaterialIcons name="router" size={30} color={colors.primary} />
        <View style={{ flex: 1 }}>
          <Text
            style={[styles.heroTitle, { textAlign: isRTL ? "right" : "left" }]}
          >
            {active
              ? room.mode === "hosting"
                ? "أنت مضيف الغرفة"
                : "متصل بالغرفة"
              : "مراسلة على نفس الراوتر"}
          </Text>
          <Text
            style={[styles.heroSub, { textAlign: isRTL ? "right" : "left" }]}
          >
            {active
              ? room.mode === "hosting"
                ? `${room.guestCount} مشارك متصل`
                : `المضيف: ${room.hostIp}`
              : "لا تحتاج هذه الغرفة إلى إنترنت، لكن يجب اتصال الأجهزة بالشبكة نفسها."}
          </Text>
        </View>
      </View>
      {room.error ? (
        <View
          style={[
            styles.error,
            { flexDirection: isRTL ? "row-reverse" : "row" },
          ]}
        >
          <MaterialIcons name="error-outline" size={18} color="#C44F4F" />
          <Text
            style={[styles.errorText, { textAlign: isRTL ? "right" : "left" }]}
          >
            {room.error}
          </Text>
        </View>
      ) : null}
      {!active ? (
        <View style={styles.setup}>
          <Pressable
            onPress={() => void launchHost()}
            style={[
              styles.primary,
              {
                backgroundColor: colors.primary,
                flexDirection: isRTL ? "row-reverse" : "row",
              },
            ]}
          >
            <MaterialIcons name="add-home-work" size={21} color="#FFFFFF" />
            <Text style={styles.primaryText}>إنشاء غرفة على هاتفي</Text>
          </Pressable>
          <Text style={[styles.or, { color: colors.muted }]}>
            أو انضم إلى مضيف موجود
          </Text>
          <View
            style={[
              styles.joinCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text
              style={[
                styles.label,
                { color: colors.text, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              عنوان المضيف
            </Text>
            <TextInput
              value={host}
              onChangeText={handleHostChange}
              placeholder="مثال: 192.168.1.24 أو رابط siraj://lan?..."
              placeholderTextColor={colors.muted}
              keyboardType="numbers-and-punctuation"
              style={[
                styles.input,
                {
                  color: colors.text,
                  borderColor: colors.border,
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
              رمز الغرفة
            </Text>
            <TextInput
              value={code}
              onChangeText={(value) => setCode(value.toUpperCase())}
              placeholder="SIRAJ-AB12"
              placeholderTextColor={colors.muted}
              autoCapitalize="characters"
              style={[
                styles.input,
                {
                  color: colors.text,
                  borderColor: colors.border,
                  textAlign: "left",
                },
              ]}
            />
            <Pressable
              onPress={() => void join()}
              style={[styles.join, { backgroundColor: colors.elevated }]}
            >
              <Text style={[styles.joinText, { color: colors.primary }]}>
                انضم إلى الغرفة
              </Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <>
          <View style={[styles.roomInfo, { backgroundColor: colors.elevated }]}>
            <Text style={[styles.roomInfoLabel, { color: colors.muted }]}>
              بيانات المشاركة
            </Text>
            <Text
              selectable
              style={[styles.roomInfoText, { color: colors.text }]}
            >
              {room.hostIp}:{LOCAL_ROOM_PORT} · {room.roomCode}
            </Text>
            <Text style={[styles.roomInfoHint, { color: colors.muted }]}>
              شارك العنوان والرمز أو بطاقة QR مع الأجهزة على نفس الشبكة. حد الملف:
              3 ميجابايت.
            </Text>
            {room.hostIp && room.roomCode ? (
              <Pressable
                onPress={() => setShowRoomQr((prev) => !prev)}
                style={[
                  styles.qrChip,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <MaterialIcons name="qr-code-2" size={16} color={colors.primary} />
                <Text style={[styles.qrChipText, { color: colors.primary }]}>
                  {showRoomQr ? "إخفاء رمز QR" : "مشاركة عبر QR"}
                </Text>
              </Pressable>
            ) : null}
          </View>
          {showRoomQr && room.hostIp && room.roomCode ? (
            <SirajQrCard
              value={buildSirajLanUri(room.hostIp, LOCAL_ROOM_PORT, room.roomCode)}
              title="دعوة الغرفة المحلية (LAN)"
              subtitle={`${room.hostIp}:${LOCAL_ROOM_PORT} · ${room.roomCode}`}
              shareMessage={`انضم لغرفة سراج المحلية:\n${buildSirajLanUri(room.hostIp, LOCAL_ROOM_PORT, room.roomCode)}`}
              size={140}
            />
          ) : null}
          {compressionNote ? (
            <Text style={[styles.compressionNote, { color: colors.mint }]}>
              {compressionNote}
            </Text>
          ) : null}
          <FlatList
            data={room.messages}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.messages}
            renderItem={renderMessage}
          />
          <View
            style={[
              styles.mediaActions,
              { flexDirection: isRTL ? "row-reverse" : "row" },
            ]}
          >
            <Pressable
              disabled={sendingFile}
              onPress={() => void pickImage()}
              style={[
                styles.mediaAction,
                {
                  backgroundColor: colors.elevated,
                  opacity: sendingFile ? 0.5 : 1,
                  flexDirection: isRTL ? "row-reverse" : "row",
                },
              ]}
            >
              <MaterialIcons
                name="photo-library"
                size={18}
                color={colors.primary}
              />
              <Text style={[styles.mediaActionText, { color: colors.text }]}>
                {appState.autoCompressImages ? "صورة مضغوطة" : "صورة"}
              </Text>
            </Pressable>
            <Pressable
              disabled={sendingFile}
              onPress={() => void pickDocument()}
              style={[
                styles.mediaAction,
                {
                  backgroundColor: colors.elevated,
                  opacity: sendingFile ? 0.5 : 1,
                  flexDirection: isRTL ? "row-reverse" : "row",
                },
              ]}
            >
              <MaterialIcons
                name="attach-file"
                size={18}
                color={colors.primary}
              />
              <Text style={[styles.mediaActionText, { color: colors.text }]}>
                {sendingFile ? "جارٍ النقل" : "ملف"}
              </Text>
            </Pressable>
          </View>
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
              value={text}
              onChangeText={setText}
              placeholder="رسالة داخل الغرفة"
              placeholderTextColor={colors.muted}
              multiline
              style={[
                styles.messageInput,
                { color: colors.text, textAlign: isRTL ? "right" : "left" },
              ]}
            />
            <Pressable
              disabled={!text.trim()}
              onPress={send}
              style={[
                styles.send,
                {
                  backgroundColor: colors.primary,
                  opacity: text.trim() ? 1 : 0.5,
                },
              ]}
            >
              <MaterialIcons name="send" size={18} color="#FFFFFF" />
            </Pressable>
          </View>
          <Pressable onPress={confirmStop} style={styles.stop}>
            <Text style={styles.stopText}>
              {room.mode === "hosting"
                ? "إنهاء الغرفة المحلية"
                : "مغادرة الغرفة المحلية"}
            </Text>
          </Pressable>
        </>
      )}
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
  hero: {
    borderRadius: 20,
    padding: 16,
    marginTop: 19,
    alignItems: "center",
    gap: 12,
  },
  heroTitle: { color: "#FFFFFF", fontWeight: "900", fontSize: 14 },
  heroSub: { color: "#C9D0FF", fontSize: 10, lineHeight: 15, marginTop: 4 },
  error: {
    marginTop: 12,
    backgroundColor: "#FFECEC",
    padding: 12,
    borderRadius: 14,
    alignItems: "center",
    gap: 7,
  },
  errorText: { color: "#B94848", fontSize: 11, flex: 1 },
  setup: { marginTop: 16 },
  primary: {
    minHeight: 54,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  primaryText: { color: "#FFFFFF", fontSize: 14, fontWeight: "900" },
  or: { textAlign: "center", fontSize: 11, marginVertical: 16 },
  joinCard: { borderWidth: 1, borderRadius: 19, padding: 14 },
  label: { fontSize: 12, fontWeight: "900", marginBottom: 7 },
  input: {
    height: 48,
    borderWidth: 1,
    borderRadius: 13,
    paddingHorizontal: 12,
    marginBottom: 13,
    fontSize: 13,
  },
  join: {
    height: 48,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  joinText: { fontSize: 13, fontWeight: "900" },
  roomInfo: {
    marginTop: 14,
    borderRadius: 16,
    padding: 13,
    alignItems: "center",
  },
  roomInfoLabel: { fontSize: 10, fontWeight: "800" },
  roomInfoText: { fontSize: 13, fontWeight: "900", marginTop: 4 },
  roomInfoHint: { fontSize: 10, textAlign: "center", marginTop: 5 },
  qrChip: {
    marginTop: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 99,
    borderWidth: 1,
  },
  qrChipText: { fontFamily: SIRAJ_FONTS.bodyBold, fontSize: 11.5 },
  compressionNote: {
    fontSize: 10,
    lineHeight: 16,
    marginTop: 8,
    textAlign: "center",
    fontWeight: "800",
  },
  messages: { paddingTop: 13, paddingBottom: 10, gap: 7 },
  message: { maxWidth: "82%", borderRadius: 15, padding: 10 },
  delete: {
    width: 24,
    height: 22,
    alignItems: "center",
    justifyContent: "center",
    marginTop: -5,
    marginBottom: 2,
  },
  image: { width: 190, height: 140, borderRadius: 11, marginBottom: 7 },
  fileCard: {
    borderRadius: 11,
    padding: 8,
    gap: 7,
    alignItems: "center",
    marginTop: 7,
  },
  progress: { height: 5, borderRadius: 3, overflow: "hidden", marginTop: 6 },
  progressValue: { height: "100%", borderRadius: 3 },
  retry: {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderRadius: 9,
    paddingHorizontal: 7,
    paddingVertical: 4,
    gap: 4,
    flexDirection: "row",
    alignItems: "center",
    marginTop: 7,
  },
  mediaActions: { gap: 8, marginTop: 5, marginBottom: 7 },
  mediaAction: {
    flex: 1,
    height: 38,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
  },
  mediaActionText: { fontSize: 11, fontWeight: "900" },
  composer: {
    minHeight: 55,
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 16,
    padding: 7,
    gap: 6,
  },
  messageInput: { flex: 1, maxHeight: 80, fontSize: 13, paddingHorizontal: 5 },
  send: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
  },
  stop: { alignItems: "center", paddingVertical: 14 },
  stopText: { color: "#D85757", fontSize: 12, fontWeight: "900" },
});
