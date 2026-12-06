import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { SIRAJ_FONTS } from "@/lib/design-tokens";
import { useSirajColors } from "@/lib/siraj-store";

export function AudioMessage({ uri, mine }: { uri: string; mine: boolean }) {
  const colors = useSirajColors();
  const player = useAudioPlayer({ uri });
  const status = useAudioPlayerStatus(player);

  const play = () => {
    if (status.playing) {
      player.pause();
    } else {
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
        {
          backgroundColor: mine ? "rgba(255,255,255,0.12)" : colors.elevated,
        },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={status.playing ? "إيقاف الصوت" : "تشغيل الرسالة الصوتية"}
        onPress={play}
        style={[
          styles.play,
          { backgroundColor: mine ? colors.primary : colors.primary },
        ]}
      >
        <MaterialIcons
          name={status.playing ? "pause" : "play-arrow"}
          size={20}
          color={colors.primaryInk}
        />
      </Pressable>
      <View style={{ flex: 1 }}>
        <View
          style={[
            styles.audioTrack,
            {
              backgroundColor: mine ? "rgba(255,255,255,0.28)" : colors.border,
            },
          ]}
        >
          <View
            style={[
              styles.audioValue,
              {
                backgroundColor: mine ? colors.primary : colors.primary,
                width: `${progress}%`,
              },
            ]}
          />
        </View>
        <Text
          style={[
            styles.audioMeta,
            { color: mine ? "rgba(255,255,255,0.78)" : colors.muted },
          ]}
        >
          رسالة صوتية · {seconds ? `${seconds} ث` : "جاهزة للتشغيل"}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  audioAttachment: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 10,
    borderRadius: 14,
    minWidth: 210,
    marginBottom: 4,
  },
  play: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  audioTrack: {
    height: 5,
    borderRadius: 99,
    overflow: "hidden",
  },
  audioValue: {
    height: "100%",
    borderRadius: 99,
  },
  audioMeta: {
    fontFamily: SIRAJ_FONTS.bodyMedium,
    fontSize: 10,
    marginTop: 5,
  },
});
