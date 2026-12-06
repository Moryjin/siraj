import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SpringPressable } from "@/components/ui/spring-pressable";
import { SIRAJ_FONTS } from "@/lib/design-tokens";
import { type ChatMessage, useSiraj, useSirajColors } from "@/lib/siraj-store";

type ChatComposerProps = {
  text: string;
  onChangeText: (value: string) => void;
  onSend: () => void;
  onOpenMedia: () => void;
  replyTo?: ChatMessage;
  onClearReply: () => void;
  isRecording: boolean;
  voiceCanceled: boolean;
  onStartVoice: (pageX: number) => void;
  onMoveVoice: (pageX: number) => void;
  onFinishVoice: () => void;
};

export function ChatComposer({
  text,
  onChangeText,
  onSend,
  onOpenMedia,
  replyTo,
  onClearReply,
  isRecording,
  voiceCanceled,
  onStartVoice,
  onMoveVoice,
  onFinishVoice,
}: ChatComposerProps) {
  const colors = useSirajColors();
  const { isRTL } = useSiraj();
  const insets = useSafeAreaInsets();
  const canSend = text.trim().length > 0;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
          borderTopColor: colors.border,
          paddingBottom: Math.max(insets.bottom, 10),
        },
      ]}
    >
      {replyTo ? (
        <View
          style={[
            styles.replyBar,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderStartColor: colors.primary,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.replyTitle,
                { color: colors.primary, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              الرد على {replyTo.sender === "me" ? "رسالتك" : "الطرف الآخر"}
            </Text>
            <Text
              numberOfLines={1}
              style={[
                styles.replyPreview,
                { color: colors.muted, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              {replyTo.text || "مرفق وسائط"}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="إلغاء الرد"
            onPress={onClearReply}
            style={styles.closeReply}
          >
            <MaterialIcons name="close" size={18} color={colors.muted} />
          </Pressable>
        </View>
      ) : null}

      {isRecording ? (
        <View
          style={[
            styles.recordingBanner,
            {
              backgroundColor: voiceCanceled ? colors.dangerSoft : colors.primarySoft,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          <MaterialIcons
            name={voiceCanceled ? "delete-outline" : "mic"}
            size={18}
            color={voiceCanceled ? colors.danger : colors.primary}
          />
          <Text
            style={[
              styles.recordingText,
              { color: voiceCanceled ? colors.danger : colors.primary },
            ]}
          >
            {voiceCanceled
              ? "حرر الإصبع لإلغاء التسجيل الصوتي"
              : "جارٍ التسجيل الصوتي… اسحب يساراً للإلغاء"}
          </Text>
        </View>
      ) : null}

      <View
        style={[
          styles.row,
          { flexDirection: isRTL ? "row-reverse" : "row" },
        ]}
      >
        <SpringPressable
          accessibilityRole="button"
          accessibilityLabel="إرفاق وسائط"
          onPress={onOpenMedia}
          style={[
            styles.iconButton,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <MaterialIcons name="add" size={22} color={colors.text} />
        </SpringPressable>

        <View
          style={[
            styles.inputPill,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <TextInput
            value={text}
            onChangeText={onChangeText}
            placeholder="اكتب رسالتك هنا…"
            placeholderTextColor={colors.muted}
            multiline
            maxLength={4000}
            style={[
              styles.input,
              { color: colors.text, textAlign: isRTL ? "right" : "left" },
            ]}
          />
        </View>

        {canSend ? (
          <SpringPressable
            accessibilityRole="button"
            accessibilityLabel="إرسال الرسالة"
            onPress={onSend}
            haptic="medium"
            style={[styles.sendButton, { backgroundColor: colors.primary }]}
          >
            <MaterialIcons name="arrow-upward" size={22} color={colors.primaryInk} />
          </SpringPressable>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="اضغط مطولاً لتسجيل رسالة صوتية"
            onPressIn={(event) => onStartVoice(event.nativeEvent.pageX)}
            onTouchMove={(event) => onMoveVoice(event.nativeEvent.pageX)}
            onPressOut={onFinishVoice}
            style={[
              styles.sendButton,
              {
                backgroundColor: isRecording ? colors.danger : colors.nightCard,
              },
            ]}
          >
            <MaterialIcons name="mic" size={21} color="#FFFFFF" />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    paddingHorizontal: 12,
    paddingTop: 10,
  },
  replyBar: {
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderStartWidth: 3,
    marginBottom: 8,
  },
  replyTitle: {
    fontFamily: SIRAJ_FONTS.bodyBold,
    fontSize: 11,
  },
  replyPreview: {
    fontFamily: SIRAJ_FONTS.body,
    fontSize: 12,
    marginTop: 2,
  },
  closeReply: {
    padding: 4,
  },
  recordingBanner: {
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  recordingText: {
    fontFamily: SIRAJ_FONTS.bodyBold,
    fontSize: 12,
  },
  row: {
    alignItems: "flex-end",
    gap: 8,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  inputPill: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 14,
    justifyContent: "center",
  },
  input: {
    fontFamily: SIRAJ_FONTS.body,
    fontSize: 14.5,
    paddingVertical: 9,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
});
