import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useMemo, useRef, useState } from "react";
import {
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
  useAudioRecorderState,
} from "expo-audio";

import { AppScreen, Avatar, IconTap, StatusPill } from "@/components/siraj";
import { visibleChatMessages } from "@/lib/chat-tools";
import {
  ConversationPrivacyShield,
  protectedCopyNotice,
} from "@/lib/conversation-privacy";
import { ChatMessage, useSiraj, useSirajColors } from "@/lib/siraj-store";

function AudioMessage({ uri, mine }: { uri: string; mine: boolean }) {
  const colors = useSirajColors();
  const player = useAudioPlayer({ uri });
  const status = useAudioPlayerStatus(player);
  const play = () => {
    if (status.playing) player.pause();
    else {
      if (status.didJustFinish) player.seekTo(0);
      player.play();
    }
  };
  const progress = Math.min(
    100,
    (status.currentTime / Math.max(status.duration, 1)) * 100,
  );
  const seconds = Math.floor(status.duration || 0);
  return (
    <View
      style={[
        styles.audioAttachment,
        { backgroundColor: mine ? "rgba(255,255,255,0.15)" : colors.elevated },
      ]}
    >
      <Pressable
        onPress={play}
        style={[
          styles.play,
          { backgroundColor: mine ? "#FFFFFF" : colors.primary },
        ]}
      >
        <MaterialIcons
          name={status.playing ? "pause" : "play-arrow"}
          size={20}
          color={mine ? colors.primary : "#FFFFFF"}
        />
      </Pressable>
      <View style={{ flex: 1 }}>
        <View
          style={[
            styles.audioTrack,
            {
              backgroundColor: mine ? "rgba(255,255,255,0.38)" : colors.border,
            },
          ]}
        >
          <View
            style={[
              styles.audioValue,
              {
                backgroundColor: mine ? "#FFFFFF" : colors.primary,
                width: `${progress}%`,
              },
            ]}
          />
        </View>
        <Text
          style={{
            color: mine ? "#E6E6FF" : colors.muted,
            fontSize: 9,
            marginTop: 5,
          }}
        >
          رسالة صوتية · {seconds ? `${seconds} ث` : "جاري التجهيز"}
        </Text>
      </View>
    </View>
  );
}

function MessageBubble({
  message,
  selected,
  onSelect,
}: {
  message: ChatMessage;
  selected: boolean;
  onSelect: () => void;
}) {
  const colors = useSirajColors();
  const { isRTL } = useSiraj();
  const mine = message.sender === "me";
  return (
    <View
      style={[
        styles.messageRow,
        {
          justifyContent: mine
            ? isRTL
              ? "flex-start"
              : "flex-end"
            : isRTL
              ? "flex-end"
              : "flex-start",
        },
      ]}
    >
      <Pressable
        delayLongPress={180}
        onLongPress={onSelect}
        style={[
          styles.bubble,
          {
            backgroundColor: mine ? colors.bubble : colors.surface,
            borderColor: selected
              ? colors.mint
              : mine
                ? colors.bubble
                : colors.border,
            borderWidth: selected ? 2 : 1,
            borderBottomRightRadius: mine && !isRTL ? 5 : 18,
            borderBottomLeftRadius: mine && isRTL ? 5 : 18,
          },
        ]}
      >
        {message.replyTo ? (
          <View
            style={[
              styles.replyQuote,
              {
                backgroundColor: mine
                  ? "rgba(255,255,255,0.14)"
                  : colors.elevated,
                borderStartColor: mine ? "#B9B9FF" : colors.primary,
              },
            ]}
          >
            <Text
              numberOfLines={1}
              style={{
                color: mine ? "#FFFFFF" : colors.primary,
                fontSize: 9,
                fontWeight: "900",
              }}
            >
              {message.replyTo.sender === "me" ? "أنت" : "الطرف الآخر"}
            </Text>
            <Text
              numberOfLines={1}
              style={{
                color: mine ? "#E6E6FF" : colors.muted,
                fontSize: 10,
                marginTop: 2,
              }}
            >
              {message.replyTo.text}
            </Text>
          </View>
        ) : null}
        {message.media?.type === "image" ? (
          <Image
            source={{ uri: message.media.uri }}
            style={styles.mediaImage}
          />
        ) : null}
        {message.media?.type === "video" ? (
          <View
            style={[
              styles.videoAttachment,
              {
                backgroundColor: mine
                  ? "rgba(255,255,255,0.18)"
                  : colors.elevated,
              },
            ]}
          >
            <View
              style={[
                styles.play,
                { backgroundColor: mine ? "#FFFFFF" : colors.primary },
              ]}
            >
              <MaterialIcons
                name="play-arrow"
                size={20}
                color={mine ? colors.primary : "#FFFFFF"}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  color: mine ? "#FFFFFF" : colors.text,
                  fontSize: 13,
                  fontWeight: "900",
                }}
              >
                فيديو مرفق
              </Text>
              <Text
                style={{
                  color: mine ? "#E6E6FF" : colors.muted,
                  fontSize: 10,
                  marginTop: 3,
                }}
              >
                {message.media.quality || "جودة متوازنة"}
              </Text>
            </View>
          </View>
        ) : null}
        {message.media?.type === "audio" ? (
          <AudioMessage uri={message.media.uri} mine={mine} />
        ) : null}
        {message.text ? (
          <Text
            style={[
              styles.messageText,
              {
                color: mine ? "#FFFFFF" : colors.text,
                textAlign: isRTL ? "right" : "left",
              },
            ]}
          >
            {message.text}
          </Text>
        ) : null}
        {message.reactions?.length ? (
          <View
            style={[
              styles.reactions,
              {
                backgroundColor: mine
                  ? "rgba(255,255,255,0.16)"
                  : colors.elevated,
                flexDirection: isRTL ? "row-reverse" : "row",
              },
            ]}
          >
            {message.reactions.map((reaction) => (
              <Text key={reaction} style={styles.reactionText}>
                {reaction}
              </Text>
            ))}
          </View>
        ) : null}
        <View
          style={[
            styles.meta,
            { flexDirection: isRTL ? "row-reverse" : "row" },
          ]}
        >
          {message.pinned ? (
            <MaterialIcons
              name="push-pin"
              size={12}
              color={mine ? "#E4E3FF" : colors.primary}
            />
          ) : null}
          {message.saved ? (
            <MaterialIcons
              name="bookmark"
              size={12}
              color={mine ? "#E4E3FF" : colors.primary}
            />
          ) : null}
          <Text style={{ color: mine ? "#E4E3FF" : colors.muted, fontSize: 9 }}>
            {message.createdAt}
          </Text>
          {mine ? (
            <MaterialIcons
              name={message.status === "read" ? "done-all" : "done"}
              size={13}
              color={message.status === "read" ? "#5DE0C2" : "#E4E3FF"}
            />
          ) : null}
        </View>
      </Pressable>
    </View>
  );
}

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const {
    state,
    sendMessage,
    startCall,
    toggleMessageReaction,
    toggleMessageSaved,
    toggleMessagePinned,
    setChatMuted,
    markChatUnread,
    setChatDisappearingSeconds,
    isRTL,
  } = useSiraj();
  const colors = useSirajColors();
  const chat = useMemo(
    () => state.chats.find((item) => item.id === id),
    [id, state.chats],
  );
  const [text, setText] = useState("");
  const [selectedMessage, setSelectedMessage] = useState<ChatMessage>();
  const [replyTo, setReplyTo] = useState<ChatMessage>();
  const [showTools, setShowTools] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState("");
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder);
  const voiceStartX = useRef(0);
  const cancelVoiceRef = useRef(false);
  const [voiceCanceled, setVoiceCanceled] = useState(false);
  const messages = chat
    ? visibleChatMessages(chat.messages, Date.now(), query)
    : [];
  const send = () => {
    if (!text.trim() || !id) return;
    sendMessage(id, {
      text: text.trim(),
      replyTo: replyTo
        ? {
            id: replyTo.id,
            text: replyTo.text || "وسائط",
            sender: replyTo.sender,
          }
        : undefined,
    });
    setText("");
    setReplyTo(undefined);
  };
  const startVoice = async (pageX: number) => {
    if (recorderState.isRecording) return;
    const permission = await requestRecordingPermissionsAsync();
    if (!permission.granted) return;
    cancelVoiceRef.current = false;
    setVoiceCanceled(false);
    voiceStartX.current = pageX;
    await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
    await recorder.prepareToRecordAsync();
    recorder.record();
  };
  const finishVoice = async () => {
    if (!recorderState.isRecording || !id) return;
    await recorder.stop();
    const uri = recorder.uri;
    if (!cancelVoiceRef.current && uri)
      sendMessage(id, {
        media: { uri, type: "audio", name: "voice-message.m4a" },
        replyTo: replyTo
          ? {
              id: replyTo.id,
              text: replyTo.text || "وسائط",
              sender: replyTo.sender,
            }
          : undefined,
      });
    setReplyTo(undefined);
    setVoiceCanceled(false);
  };
  const flagVoiceCancel = (pageX: number) => {
    if (pageX < voiceStartX.current - 54) {
      cancelVoiceRef.current = true;
      setVoiceCanceled(true);
    }
  };
  const recordProtectedCopyAttempt = () => {
    setToast(protectedCopyNotice);
    setSelectedMessage(undefined);
  };
  const markUnreadAndClose = () => {
    if (!id) return;
    markChatUnread(id);
    router.back();
  };
  const launchCall = (kind: "audio" | "video") => {
    if (!chat) return;
    startCall(chat.id, kind);
    router.push({ pathname: "/call", params: { chatId: chat.id } } as never);
  };
  if (!chat) return null;
  const pinnedMessages = chat.messages.filter(
    (message) => message.pinned,
  ).length;
  const savedMessages = chat.messages.filter((message) => message.saved).length;
  return (
    <AppScreen padded={false}>
      <ConversationPrivacyShield />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View
          style={[
            styles.header,
            {
              backgroundColor: colors.background,
              borderBottomColor: colors.border,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          <IconTap
            icon={isRTL ? "arrow-forward" : "arrow-back"}
            label="رجوع"
            onPress={() => router.back()}
          />
          <Pressable
            onPress={() => router.push("/profile" as never)}
            style={[
              styles.contact,
              { flexDirection: isRTL ? "row-reverse" : "row" },
            ]}
          >
            <Avatar name={chat.name} color={chat.avatarColor} size={38} />
            <View>
              <View
                style={[
                  styles.contactTitle,
                  { flexDirection: isRTL ? "row-reverse" : "row" },
                ]}
              >
                <Text style={[styles.contactName, { color: colors.text }]}>
                  {chat.name}
                </Text>
                {chat.verified ? (
                  <MaterialIcons
                    name="verified"
                    size={14}
                    color={colors.primary}
                  />
                ) : null}
              </View>
              <Text
                style={[
                  styles.online,
                  { color: chat.muted ? colors.muted : colors.mint },
                ]}
              >
                {chat.muted
                  ? "الإشعارات مكتومة"
                  : text.trim()
                    ? "تكتب رسالة…"
                    : chat.hidden
                      ? "مساحة خاصة"
                      : "متصل الآن"}
              </Text>
            </View>
          </Pressable>
          <View
            style={[
              styles.headerActions,
              { flexDirection: isRTL ? "row-reverse" : "row" },
            ]}
          >
            <IconTap
              icon="phone"
              label="بدء مكالمة صوتية"
              onPress={() => launchCall("audio")}
            />
            <IconTap
              icon="videocam"
              label="بدء مكالمة فيديو"
              onPress={() => launchCall("video")}
            />
            <IconTap
              icon="search"
              label="بحث داخل المحادثة"
              onPress={() => setShowSearch((value) => !value)}
            />
            <IconTap
              icon="more-vert"
              label="أدوات المحادثة"
              onPress={() => setShowTools((value) => !value)}
            />
          </View>
        </View>
        {showSearch ? (
          <View
            style={[
              styles.searchBar,
              {
                backgroundColor: colors.surface,
                borderBottomColor: colors.border,
                flexDirection: isRTL ? "row-reverse" : "row",
              },
            ]}
          >
            <MaterialIcons name="search" size={19} color={colors.muted} />
            <TextInput
              autoFocus
              value={query}
              onChangeText={setQuery}
              placeholder="ابحث في الرسائل"
              placeholderTextColor={colors.muted}
              style={[
                styles.searchInput,
                { color: colors.text, textAlign: isRTL ? "right" : "left" },
              ]}
            />
            <Text style={[styles.searchCount, { color: colors.muted }]}>
              {messages.length}
            </Text>
          </View>
        ) : null}
        {showTools ? (
          <View
            style={[
              styles.tools,
              {
                backgroundColor: colors.surface,
                borderBottomColor: colors.border,
              },
            ]}
          >
            <View
              style={[
                styles.toolRow,
                { flexDirection: isRTL ? "row-reverse" : "row" },
              ]}
            >
              <Pressable
                onPress={() => setChatMuted(chat.id, !chat.muted)}
                style={[styles.tool, { backgroundColor: colors.elevated }]}
              >
                <MaterialIcons
                  name={chat.muted ? "volume-up" : "volume-off"}
                  size={18}
                  color={colors.primary}
                />
                <Text style={[styles.toolText, { color: colors.text }]}>
                  {chat.muted ? "إلغاء الكتم" : "كتم"}
                </Text>
              </Pressable>
              <Pressable
                onPress={markUnreadAndClose}
                style={[styles.tool, { backgroundColor: colors.elevated }]}
              >
                <MaterialIcons
                  name="mark-email-unread"
                  size={18}
                  color={colors.primary}
                />
                <Text style={[styles.toolText, { color: colors.text }]}>
                  غير مقروء
                </Text>
              </Pressable>
              <Pressable
                onPress={() =>
                  setChatDisappearingSeconds(
                    chat.id,
                    chat.disappearingSeconds ? undefined : 86400,
                  )
                }
                style={[styles.tool, { backgroundColor: colors.elevated }]}
              >
                <MaterialIcons name="timer" size={18} color={colors.primary} />
                <Text style={[styles.toolText, { color: colors.text }]}>
                  {chat.disappearingSeconds ? "إيقاف الاختفاء" : "اختفاء 24س"}
                </Text>
              </Pressable>
            </View>
            <View
              style={[
                styles.toolMeta,
                { flexDirection: isRTL ? "row-reverse" : "row" },
              ]}
            >
              <StatusPill text={`${pinnedMessages} مثبتة`} tone="neutral" />
              <StatusPill text={`${savedMessages} محفوظة`} tone="neutral" />
              <Text style={[styles.toolMetaText, { color: colors.muted }]}>
                {chat.disappearingSeconds
                  ? "الرسائل الجديدة تختفي محلياً بعد 24 ساعة"
                  : "الرسائل تبقى محفوظة محلياً"}
              </Text>
            </View>
          </View>
        ) : null}
        <FlatList
          data={messages}
          keyExtractor={(message) => message.id}
          renderItem={({ item }) => (
            <MessageBubble
              message={item}
              selected={selectedMessage?.id === item.id}
              onSelect={() => setSelectedMessage(item)}
            />
          )}
          contentContainerStyle={styles.messages}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View
              style={[styles.protection, { backgroundColor: colors.elevated }]}
            >
              <MaterialIcons name="lock" size={15} color={colors.primary} />
              <Text style={[styles.protectionText, { color: colors.muted }]}>
                الالتقاط والتسجيل والنسخ والمشاركة محظورة داخل المحادثة. محاولة
                النسخ تُسجل محلياً.
              </Text>
            </View>
          }
          ListEmptyComponent={
            <View style={styles.emptySearch}>
              <Text style={[styles.emptySearchText, { color: colors.muted }]}>
                لا توجد رسائل مطابقة للبحث.
              </Text>
            </View>
          }
        />
        {selectedMessage ? (
          <View
            style={[
              styles.actionTray,
              {
                backgroundColor: colors.surface,
                borderTopColor: colors.border,
              },
            ]}
          >
            <View
              style={[
                styles.reactionRow,
                { flexDirection: isRTL ? "row-reverse" : "row" },
              ]}
            >
              {["👍", "❤️", "😂", "🔥"].map((emoji) => (
                <Pressable
                  key={emoji}
                  onPress={() => {
                    toggleMessageReaction(chat.id, selectedMessage.id, emoji);
                    setSelectedMessage(undefined);
                  }}
                  style={[
                    styles.emojiButton,
                    { backgroundColor: colors.elevated },
                  ]}
                >
                  <Text style={styles.emoji}>{emoji}</Text>
                </Pressable>
              ))}
            </View>
            <View
              style={[
                styles.actionRow,
                { flexDirection: isRTL ? "row-reverse" : "row" },
              ]}
            >
              <Pressable
                onPress={() => {
                  setReplyTo(selectedMessage);
                  setSelectedMessage(undefined);
                }}
                style={[
                  styles.messageAction,
                  { backgroundColor: colors.elevated },
                ]}
              >
                <MaterialIcons name="reply" size={17} color={colors.primary} />
                <Text
                  style={[styles.messageActionText, { color: colors.text }]}
                >
                  رد
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  toggleMessageSaved(chat.id, selectedMessage.id);
                  setSelectedMessage(undefined);
                }}
                style={[
                  styles.messageAction,
                  { backgroundColor: colors.elevated },
                ]}
              >
                <MaterialIcons
                  name={selectedMessage.saved ? "bookmark" : "bookmark-border"}
                  size={17}
                  color={colors.primary}
                />
                <Text
                  style={[styles.messageActionText, { color: colors.text }]}
                >
                  حفظ
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  toggleMessagePinned(chat.id, selectedMessage.id);
                  setSelectedMessage(undefined);
                }}
                style={[
                  styles.messageAction,
                  { backgroundColor: colors.elevated },
                ]}
              >
                <MaterialIcons
                  name="push-pin"
                  size={17}
                  color={colors.primary}
                />
                <Text
                  style={[styles.messageActionText, { color: colors.text }]}
                >
                  تثبيت
                </Text>
              </Pressable>
              <Pressable
                onPress={recordProtectedCopyAttempt}
                style={[
                  styles.messageAction,
                  { backgroundColor: colors.elevated },
                ]}
              >
                <MaterialIcons
                  name="content-copy"
                  size={17}
                  color={colors.primary}
                />
                <Text
                  style={[styles.messageActionText, { color: colors.text }]}
                >
                  نسخ محمي
                </Text>
              </Pressable>
            </View>
          </View>
        ) : null}
        {toast ? (
          <View style={[styles.toast, { backgroundColor: "#25265B" }]}>
            <Text style={styles.toastText}>{toast}</Text>
          </View>
        ) : null}
        <View
          style={[
            styles.composer,
            {
              backgroundColor: colors.surface,
              borderTopColor: colors.border,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          {replyTo ? (
            <View
              style={[
                styles.replyComposer,
                {
                  backgroundColor: colors.elevated,
                  borderStartColor: colors.primary,
                  flexDirection: isRTL ? "row-reverse" : "row",
                },
              ]}
            >
              <View style={{ flex: 1 }}>
                <Text
                  style={[styles.replyComposerTitle, { color: colors.primary }]}
                >
                  رد على رسالة
                </Text>
                <Text
                  numberOfLines={1}
                  style={[styles.replyComposerText, { color: colors.muted }]}
                >
                  {replyTo.text || "وسائط"}
                </Text>
              </View>
              <Pressable onPress={() => setReplyTo(undefined)}>
                <MaterialIcons name="close" size={18} color={colors.muted} />
              </Pressable>
            </View>
          ) : null}
          {recorderState.isRecording ? (
            <View
              style={[
                styles.recording,
                {
                  backgroundColor: colors.elevated,
                  flexDirection: isRTL ? "row-reverse" : "row",
                },
              ]}
            >
              <View style={styles.recordDot} />
              <Text
                style={[
                  styles.recordingText,
                  { color: voiceCanceled ? "#D85757" : colors.text },
                ]}
              >
                {voiceCanceled
                  ? "سيتم إلغاء التسجيل"
                  : "اسحب لليسار للإلغاء ثم حرر للإرسال"}
              </Text>
            </View>
          ) : (
            <>
              <IconTap
                icon="photo-library"
                label="اختيار صورة أو فيديو"
                onPress={() =>
                  router.push({
                    pathname: "/media",
                    params: { chatId: chat.id, source: "library" },
                  } as never)
                }
                muted
              />
              <IconTap
                icon="photo-camera"
                label="فتح الكاميرا"
                onPress={() =>
                  router.push({
                    pathname: "/media",
                    params: { chatId: chat.id, source: "camera-image" },
                  } as never)
                }
                muted
              />
            </>
          )}
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="اكتب رسالة"
            placeholderTextColor={colors.muted}
            multiline
            style={[
              styles.input,
              { color: colors.text, textAlign: isRTL ? "right" : "left" },
            ]}
          />
          {text.trim() ? (
            <Pressable
              onPress={send}
              style={({ pressed }) => [
                styles.send,
                { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 },
              ]}
            >
              <MaterialIcons
                name={isRTL ? "arrow-back" : "arrow-forward"}
                size={21}
                color="#FFFFFF"
              />
            </Pressable>
          ) : (
            <Pressable
              delayLongPress={180}
              onLongPress={(event) => void startVoice(event.nativeEvent.pageX)}
              onPressOut={() => void finishVoice()}
              onTouchMove={(event) => flagVoiceCancel(event.nativeEvent.pageX)}
              style={({ pressed }) => [
                styles.mic,
                {
                  backgroundColor: recorderState.isRecording
                    ? "#D85757"
                    : colors.elevated,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <MaterialIcons
                name="mic"
                size={21}
                color={recorderState.isRecording ? "#FFFFFF" : colors.text}
              />
            </Pressable>
          )}
        </View>
      </KeyboardAvoidingView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    minHeight: 68,
    alignItems: "center",
    paddingHorizontal: 16,
    gap: 11,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerActions: { gap: 6, alignItems: "center" },
  contact: { flex: 1, gap: 9, alignItems: "center" },
  contactTitle: { alignItems: "center", gap: 4 },
  contactName: { fontSize: 14, fontWeight: "900" },
  online: { fontSize: 10, fontWeight: "800", marginTop: 2 },
  searchBar: {
    minHeight: 48,
    paddingHorizontal: 16,
    gap: 8,
    alignItems: "center",
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  searchInput: { flex: 1, minHeight: 44, fontSize: 13 },
  searchCount: { fontSize: 10, fontWeight: "800" },
  tools: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 9,
  },
  toolRow: { gap: 7 },
  tool: {
    flex: 1,
    minHeight: 46,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },
  toolText: { fontSize: 9, fontWeight: "900", textAlign: "center" },
  toolMeta: { alignItems: "center", gap: 7 },
  toolMetaText: { flex: 1, fontSize: 9, textAlign: "right" },
  messages: { paddingHorizontal: 16, paddingVertical: 13, gap: 6 },
  protection: {
    flexDirection: "row-reverse",
    gap: 6,
    alignItems: "center",
    alignSelf: "center",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 11,
    marginBottom: 10,
  },
  protectionText: { fontSize: 10, fontWeight: "600" },
  emptySearch: { alignItems: "center", marginTop: 34 },
  emptySearchText: { fontSize: 12 },
  messageRow: { flexDirection: "row", marginVertical: 2 },
  bubble: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 18,
    maxWidth: "84%",
  },
  replyQuote: {
    borderStartWidth: 3,
    borderRadius: 9,
    padding: 7,
    marginBottom: 7,
  },
  messageText: { fontSize: 14, lineHeight: 20 },
  reactions: {
    alignSelf: "flex-start",
    borderRadius: 99,
    paddingHorizontal: 7,
    paddingVertical: 3,
    gap: 3,
    marginTop: 6,
  },
  reactionText: { fontSize: 12 },
  meta: {
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 3,
    marginTop: 5,
  },
  mediaImage: { width: 210, height: 180, borderRadius: 12, marginBottom: 8 },
  videoAttachment: {
    width: 214,
    minHeight: 58,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 9,
    marginBottom: 7,
  },
  audioAttachment: {
    width: 214,
    minHeight: 50,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 9,
    marginBottom: 4,
  },
  play: {
    width: 31,
    height: 31,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  audioTrack: { height: 4, borderRadius: 3, overflow: "hidden" },
  audioValue: { height: "100%", borderRadius: 3 },
  actionTray: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 7,
    gap: 7,
  },
  reactionRow: { gap: 7 },
  emojiButton: {
    width: 36,
    height: 34,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  emoji: { fontSize: 17 },
  actionRow: { gap: 5 },
  messageAction: {
    flex: 1,
    minHeight: 42,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  messageActionText: { fontSize: 8, fontWeight: "900" },
  toast: {
    position: "absolute",
    bottom: 82,
    alignSelf: "center",
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 99,
  },
  toastText: { color: "#FFFFFF", fontSize: 10, fontWeight: "900" },
  composer: {
    minHeight: 66,
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 9,
    gap: 7,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexWrap: "wrap",
  },
  replyComposer: {
    width: "100%",
    minHeight: 43,
    borderStartWidth: 3,
    borderRadius: 11,
    paddingHorizontal: 9,
    alignItems: "center",
    gap: 7,
  },
  replyComposerTitle: { fontSize: 9, fontWeight: "900" },
  replyComposerText: { fontSize: 10, marginTop: 2 },
  input: {
    flex: 1,
    maxHeight: 92,
    fontSize: 14,
    paddingHorizontal: 5,
    paddingVertical: 6,
    minWidth: 80,
  },
  send: {
    width: 41,
    height: 41,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  mic: {
    width: 41,
    height: 41,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  recording: {
    flex: 1,
    minHeight: 41,
    borderRadius: 14,
    alignItems: "center",
    paddingHorizontal: 11,
    gap: 7,
  },
  recordDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: "#D85757",
  },
  recordingText: { flex: 1, fontSize: 10, fontWeight: "800" },
});
