import { StyleSheet, Text, View } from "react-native";

import {
  type BottomSheetAction,
  SirajBottomSheet,
} from "@/components/ui/bottom-sheet";
import { SpringPressable } from "@/components/ui/spring-pressable";
import { type ChatMessage, useSiraj, useSirajColors } from "@/lib/siraj-store";

const QUICK_REACTIONS = ["❤️", "👍", "🔥", "😂", "✨", "🙏"];

type MessageActionSheetProps = {
  message?: ChatMessage;
  onClose: () => void;
  onReply: (message: ChatMessage) => void;
  onReact: (messageId: string, emoji: string) => void;
  onTogglePin: (messageId: string) => void;
  onToggleSave: (messageId: string) => void;
  onProtectedCopy: () => void;
};

export function MessageActionSheet({
  message,
  onClose,
  onReply,
  onReact,
  onTogglePin,
  onToggleSave,
  onProtectedCopy,
}: MessageActionSheetProps) {
  const colors = useSirajColors();
  const { isRTL } = useSiraj();

  const actions: BottomSheetAction[] = message
    ? [
        {
          id: "reply",
          label: "الرد على الرسالة",
          subtitle: "اقتباس مباشر داخل المحادثة",
          icon: "reply",
          tone: "accent",
          onPress: () => onReply(message),
        },
        {
          id: "pin",
          label: message.pinned ? "إلغاء تثبيت الرسالة" : "تثبيت الرسالة",
          icon: "push-pin",
          onPress: () => onTogglePin(message.id),
        },
        {
          id: "save",
          label: message.saved ? "إزالة من المحفوظات" : "حفظ للرجوع لاحقاً",
          icon: "bookmark-outline",
          onPress: () => onToggleSave(message.id),
        },
        {
          id: "copy",
          label: "نسخ النص",
          subtitle: "خاضع لحماية الخصوصية داخل المحادثة",
          icon: "content-copy",
          onPress: onProtectedCopy,
        },
      ]
    : [];

  return (
    <SirajBottomSheet
      visible={Boolean(message)}
      title="إجراءات الرسالة"
      subtitle={message?.text || "مرفق وسائط"}
      onClose={onClose}
      actions={actions}
    >
      {message ? (
        <View
          style={[
            styles.reactionBar,
            {
              backgroundColor: colors.elevated,
              borderColor: colors.border,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          {QUICK_REACTIONS.map((emoji) => (
            <SpringPressable
              key={emoji}
              onPress={() => {
                onReact(message.id, emoji);
                onClose();
              }}
              style={[
                styles.emojiBtn,
                {
                  backgroundColor: message.reactions?.includes(emoji)
                    ? colors.primarySoft
                    : "transparent",
                },
              ]}
            >
              <Text style={styles.emoji}>{emoji}</Text>
            </SpringPressable>
          ))}
        </View>
      ) : null}
    </SirajBottomSheet>
  );
}

const styles = StyleSheet.create({
  reactionBar: {
    justifyContent: "space-between",
    padding: 6,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 12,
  },
  emojiBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  emoji: {
    fontSize: 22,
  },
});
