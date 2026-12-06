import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as Haptics from "expo-haptics";
import { Image, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { AudioMessage } from "@/components/chat/AudioMessage";
import { SIRAJ_FONTS, SIRAJ_RADII } from "@/lib/design-tokens";
import { type ChatMessage, useSiraj, useSirajColors } from "@/lib/siraj-store";

type MessageBubbleProps = {
  message: ChatMessage;
  selected: boolean;
  onSelect: () => void;
  onSwipeReply: (message: ChatMessage) => void;
};

const REPLY_THRESHOLD = 46;

export function MessageBubble({
  message,
  selected,
  onSelect,
  onSwipeReply,
}: MessageBubbleProps) {
  const colors = useSirajColors();
  const { isRTL, state } = useSiraj();
  const mine = message.sender === "me";
  const translateX = useSharedValue(0);

  const triggerReply = () => {
    if (Platform.OS !== "web") {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    }
    onSwipeReply(message);
  };

  const panGesture = Gesture.Pan()
    .activeOffsetX([-18, 18])
    .failOffsetY([-12, 12])
    .onUpdate((event) => {
      if (state.reduceMotion) return;
      const clamped = isRTL
        ? Math.max(-72, Math.min(0, event.translationX))
        : Math.min(72, Math.max(0, event.translationX));
      translateX.value = clamped;
    })
    .onEnd(() => {
      const triggered = Math.abs(translateX.value) >= REPLY_THRESHOLD;
      translateX.value = withSpring(0, { damping: 20, stiffness: 320 });
      if (triggered) {
        runOnJS(triggerReply)();
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        style={[
          styles.messageRow,
          animatedStyle,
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
                ? colors.primary
                : mine
                  ? colors.bubble
                  : colors.border,
              borderWidth: selected ? 2 : 1,
              borderBottomRightRadius: mine && !isRTL ? 6 : SIRAJ_RADII.bubble,
              borderBottomLeftRadius: mine && isRTL ? 6 : SIRAJ_RADII.bubble,
            },
          ]}
        >
          {message.replyTo ? (
            <View
              style={[
                styles.replyQuote,
                {
                  backgroundColor: mine
                    ? "rgba(255,255,255,0.12)"
                    : colors.elevated,
                  borderStartColor: colors.primary,
                },
              ]}
            >
              <Text
                numberOfLines={1}
                style={[
                  styles.replyAuthor,
                  { color: mine ? colors.primary : colors.primary },
                ]}
              >
                {message.replyTo.sender === "me" ? "أنت" : "الطرف الآخر"}
              </Text>
              <Text
                numberOfLines={1}
                style={[
                  styles.replyText,
                  { color: mine ? "rgba(255,255,255,0.8)" : colors.muted },
                ]}
              >
                {message.replyTo.text}
              </Text>
            </View>
          ) : null}

          {message.media?.type === "image" ? (
            <Image source={{ uri: message.media.uri }} style={styles.mediaImage} />
          ) : null}

          {message.media?.type === "video" ? (
            <View
              style={[
                styles.videoAttachment,
                {
                  backgroundColor: mine
                    ? "rgba(255,255,255,0.14)"
                    : colors.elevated,
                },
              ]}
            >
              <View style={[styles.play, { backgroundColor: colors.primary }]}>
                <MaterialIcons name="play-arrow" size={20} color={colors.primaryInk} />
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.videoTitle,
                    { color: mine ? colors.bubbleText : colors.text },
                  ]}
                >
                  فيديو مرفق
                </Text>
                <Text
                  style={[
                    styles.videoSub,
                    { color: mine ? "rgba(255,255,255,0.75)" : colors.muted },
                  ]}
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
                  color: mine ? colors.bubbleText : colors.text,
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
                  backgroundColor: mine ? "rgba(255,255,255,0.14)" : colors.elevated,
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
                color={mine ? colors.primary : colors.primary}
              />
            ) : null}
            {message.saved ? (
              <MaterialIcons
                name="bookmark"
                size={12}
                color={mine ? colors.mint : colors.mint}
              />
            ) : null}
            {message.core?.deliveryState === "accepted" ? (
              <MaterialIcons name="cloud-done" size={12} color={colors.mint} />
            ) : null}
            <Text
              style={[
                styles.time,
                { color: mine ? "rgba(255,255,255,0.68)" : colors.muted },
              ]}
            >
              {message.createdAt}
            </Text>
            {mine ? (
              <MaterialIcons
                name={message.status === "read" ? "done-all" : "done"}
                size={14}
                color={message.status === "read" ? colors.mint : "rgba(255,255,255,0.72)"}
              />
            ) : null}
          </View>
        </Pressable>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  messageRow: {
    flexDirection: "row",
    marginBottom: 10,
    paddingHorizontal: 14,
  },
  bubble: {
    maxWidth: "82%",
    borderRadius: SIRAJ_RADII.bubble,
    paddingHorizontal: 14,
    paddingVertical: 10,
    shadowColor: "#141933",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 1,
  },
  replyQuote: {
    borderStartWidth: 3,
    borderRadius: 10,
    paddingHorizontal: 9,
    paddingVertical: 6,
    marginBottom: 7,
  },
  replyAuthor: {
    fontFamily: SIRAJ_FONTS.bodyBold,
    fontSize: 10,
  },
  replyText: {
    fontFamily: SIRAJ_FONTS.body,
    fontSize: 11,
    marginTop: 2,
  },
  mediaImage: {
    width: 224,
    height: 170,
    borderRadius: 14,
    marginBottom: 7,
  },
  videoAttachment: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 10,
    borderRadius: 14,
    minWidth: 205,
    marginBottom: 6,
  },
  play: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  videoTitle: {
    fontFamily: SIRAJ_FONTS.bodyBold,
    fontSize: 13,
  },
  videoSub: {
    fontFamily: SIRAJ_FONTS.body,
    fontSize: 10,
    marginTop: 2,
  },
  messageText: {
    fontFamily: SIRAJ_FONTS.body,
    fontSize: 14.5,
    lineHeight: 22,
  },
  reactions: {
    alignSelf: "flex-start",
    borderRadius: 99,
    paddingHorizontal: 8,
    paddingVertical: 3,
    gap: 4,
    marginTop: 6,
  },
  reactionText: {
    fontSize: 12,
  },
  meta: {
    alignItems: "center",
    gap: 5,
    marginTop: 5,
    justifyContent: "flex-end",
  },
  time: {
    fontFamily: SIRAJ_FONTS.bodyMedium,
    fontSize: 10,
  },
});
