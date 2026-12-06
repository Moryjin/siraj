import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from "expo-audio";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { ChatComposer } from "@/components/chat/ChatComposer";
import { ChatHeader } from "@/components/chat/ChatHeader";
import { MessageActionSheet } from "@/components/chat/MessageActionSheet";
import { MessageBubble } from "@/components/chat/MessageBubble";
import { AppScreen, EmptyState, StatusPill } from "@/components/siraj";
import { SirajBottomSheet } from "@/components/ui/bottom-sheet";
import { visibleChatMessages } from "@/lib/chat-tools";
import {
  ConversationPrivacyShield,
  protectedCopyNotice,
} from "@/lib/conversation-privacy";
import { SIRAJ_FONTS } from "@/lib/design-tokens";
import { useSupabaseStatus } from "@/lib/supabase";
import { createRealtimeMessagingService } from "@/lib/realtime-sync";
import { createChatCoreBinding } from "@/lib/siraj-core-bridge";
import { type ChatMessage, useSiraj, useSirajColors } from "@/lib/siraj-store";

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const {
    state,
    sendMessage,
    upsertRemoteMessage,
    startCall,
    toggleMessageReaction,
    toggleMessageSaved,
    toggleMessagePinned,
    setChatMuted,
    setChatHidden,
    markChatUnread,
    markChatRead,
    setChatDisappearingSeconds,
    blockHandle,
    isRTL,
  } = useSiraj();
  const colors = useSirajColors();
  const { configured: cloudConfigured, client } = useSupabaseStatus();
  const chat = useMemo(
    () => state.chats.find((item) => item.id === id),
    [id, state.chats],
  );

  const realtime = useMemo(
    () => createRealtimeMessagingService(client),
    [client],
  );

  const [text, setText] = useState("");
  const [selectedMessage, setSelectedMessage] = useState<ChatMessage>();
  const [replyTo, setReplyTo] = useState<ChatMessage>();
  const [showTools, setShowTools] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState("");
  const [voiceCanceled, setVoiceCanceled] = useState(false);

  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder);
  const voiceStartX = useRef(0);
  const cancelVoiceRef = useRef(false);

  useEffect(() => {
    if (id) {
      markChatRead(id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (!id || realtime.mode !== "realtime") return;
    let active = true;
    void realtime.fetchMessages(id).then((res) => {
      if (!active || !res.synced) return;
      for (const msg of res.data) {
        upsertRemoteMessage(id, msg);
      }
    });
    const unsubscribe = realtime.subscribeConversation(id, (incoming) => {
      upsertRemoteMessage(id, incoming);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [id, realtime, upsertRemoteMessage]);

  const messages = chat ? visibleChatMessages(chat.messages, Date.now(), query) : [];

  const send = () => {
    const clean = text.trim();
    if (!clean || !id) return;

    const core = createChatCoreBinding({
      chatId: id,
      senderIdentityId: state.profile.id,
      text: clean,
    });

    sendMessage(id, {
      text: clean,
      core,
      replyTo: replyTo
        ? {
            id: replyTo.id,
            text: replyTo.text || "وسائط",
            sender: replyTo.sender,
          }
        : undefined,
    });

    if (realtime.mode === "realtime") {
      void realtime.sendMessage({
        conversationId: id,
        senderId: state.profile.id || "local-user",
        text: clean,
        envelopeId: core.envelopeId,
      });
    }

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
    if (!cancelVoiceRef.current && uri) {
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
    }
    setReplyTo(undefined);
    setVoiceCanceled(false);
  };

  const moveVoice = (pageX: number) => {
    if (pageX < voiceStartX.current - 54) {
      cancelVoiceRef.current = true;
      setVoiceCanceled(true);
    }
  };

  const launchCall = (kind: "audio" | "video") => {
    if (!chat) return;
    startCall(chat.id, kind);
    router.push({ pathname: "/call", params: { chatId: chat.id } } as never);
  };

  if (!chat) return null;

  const pinnedCount = chat.messages.filter((m) => m.pinned).length;

  return (
    <AppScreen padded={false}>
      <ConversationPrivacyShield />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ChatHeader
          chat={chat}
          typing={text.trim().length > 0}
          realtimeConnected={cloudConfigured}
          onBack={() => router.back()}
          onOpenProfile={() => router.push("/profile" as never)}
          onAudioCall={() => launchCall("audio")}
          onVideoCall={() => launchCall("video")}
          onToggleSearch={() => setShowSearch((v) => !v)}
          onOpenTools={() => setShowTools(true)}
        />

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
            <MaterialIcons name="search" size={18} color={colors.muted} />
            <TextInput
              autoFocus
              value={query}
              onChangeText={setQuery}
              placeholder="ابحث داخل الرسائل…"
              placeholderTextColor={colors.muted}
              style={[
                styles.searchInput,
                { color: colors.text, textAlign: isRTL ? "right" : "left" },
              ]}
            />
            <StatusPill text={`${messages.length}`} tone="neutral" />
          </View>
        ) : null}

        {pinnedCount > 0 || chat.disappearingSeconds ? (
          <View
            style={[
              styles.infoStrip,
              {
                backgroundColor: colors.elevated,
                borderBottomColor: colors.border,
                flexDirection: isRTL ? "row-reverse" : "row",
              },
            ]}
          >
            {pinnedCount > 0 ? (
              <StatusPill text={`${pinnedCount} مثبتة`} tone="primary" />
            ) : null}
            {chat.disappearingSeconds ? (
              <StatusPill text="اختفاء تلقائي 24س" tone="mint" />
            ) : null}
          </View>
        ) : null}

        {toast ? (
          <View style={[styles.toast, { backgroundColor: colors.nightCard }]}>
            <Text style={[styles.toastText, { color: colors.nightText }]}>{toast}</Text>
          </View>
        ) : null}

        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={{ paddingHorizontal: 18 }}>
              <EmptyState
                icon="forum"
                title="بداية محادثة هادئة"
                description="اسحب أي رسالة جانبياً للرد السريع عليها، أو اضغط مطولاً للتفاعل والتثبيت."
              />
            </View>
          }
          renderItem={({ item }) => (
            <MessageBubble
              message={item}
              selected={selectedMessage?.id === item.id}
              onSelect={() => setSelectedMessage(item)}
              onSwipeReply={(target) => setReplyTo(target)}
            />
          )}
        />

        <ChatComposer
          text={text}
          onChangeText={setText}
          onSend={send}
          onOpenMedia={() =>
            router.push({ pathname: "/media", params: { chatId: chat.id } } as never)
          }
          replyTo={replyTo}
          onClearReply={() => setReplyTo(undefined)}
          isRecording={recorderState.isRecording}
          voiceCanceled={voiceCanceled}
          onStartVoice={(x) => void startVoice(x)}
          onMoveVoice={moveVoice}
          onFinishVoice={() => void finishVoice()}
        />

        <MessageActionSheet
          message={selectedMessage}
          onClose={() => setSelectedMessage(undefined)}
          onReply={(msg) => setReplyTo(msg)}
          onReact={(msgId, emoji) => toggleMessageReaction(chat.id, msgId, emoji)}
          onTogglePin={(msgId) => toggleMessagePinned(chat.id, msgId)}
          onToggleSave={(msgId) => toggleMessageSaved(chat.id, msgId)}
          onProtectedCopy={() => {
            setToast(protectedCopyNotice);
            setSelectedMessage(undefined);
            setTimeout(() => setToast(""), 3000);
          }}
        />

        <SirajBottomSheet
          visible={showTools}
          title={`أدوات محادثة ${chat.name}`}
          subtitle="اسحب أي رسالة جانبياً للرد الفوري"
          onClose={() => setShowTools(false)}
          actions={[
            {
              id: "mute",
              label: chat.muted ? "إلغاء كتم الإشعارات" : "كتم الإشعارات",
              icon: chat.muted ? "volume-up" : "volume-off",
              onPress: () => setChatMuted(chat.id, !chat.muted),
            },
            {
              id: "unread",
              label: "تعليم كغير مقروءة",
              icon: "mark-email-unread",
              onPress: () => {
                markChatUnread(chat.id);
                router.back();
              },
            },
            {
              id: "timer",
              label: chat.disappearingSeconds
                ? "إيقاف مؤقت الاختفاء"
                : "تفعيل اختفاء الرسائل (24 ساعة)",
              icon: "timer",
              tone: "accent",
              onPress: () =>
                setChatDisappearingSeconds(
                  chat.id,
                  chat.disappearingSeconds ? undefined : 86400,
                ),
            },
            {
              id: "hide",
              label: chat.hidden
                ? "إخراج من المساحة الخاصة"
                : "نقل إلى المساحة الخاصة",
              icon: chat.hidden ? "visibility" : "lock-outline",
              onPress: () => {
                setChatHidden(chat.id, !chat.hidden);
                if (!chat.hidden) router.back();
              },
            },
            {
              id: "saved",
              label: "عرض الرسائل المحفوظة",
              icon: "bookmark-outline",
              onPress: () => router.push("/saved-messages" as never),
            },
            ...(chat.id !== "siraj-self-notes"
              ? [
                  {
                    id: "block",
                    label: `حظر ${chat.handle}`,
                    icon: "block" as const,
                    tone: "danger" as const,
                    onPress: () => {
                      blockHandle(chat.handle);
                      router.back();
                    },
                  },
                ]
              : []),
          ]}
        />
      </KeyboardAvoidingView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  searchBar: {
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderBottomWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontFamily: SIRAJ_FONTS.body,
    fontSize: 14,
  },
  infoStrip: {
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderBottomWidth: 1,
  },
  toast: {
    marginHorizontal: 14,
    marginTop: 8,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 14,
  },
  toastText: {
    fontFamily: SIRAJ_FONTS.bodyMedium,
    fontSize: 12,
    textAlign: "center",
  },
  list: {
    paddingTop: 14,
    paddingBottom: 14,
  },
});
