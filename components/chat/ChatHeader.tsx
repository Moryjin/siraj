import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Avatar, IconTap } from "@/components/siraj";
import { SIRAJ_FONTS } from "@/lib/design-tokens";
import { type Chat, useSiraj, useSirajColors } from "@/lib/siraj-store";

type ChatHeaderProps = {
  chat: Chat;
  typing: boolean;
  realtimeConnected: boolean;
  onBack: () => void;
  onOpenProfile: () => void;
  onAudioCall: () => void;
  onVideoCall: () => void;
  onToggleSearch: () => void;
  onOpenTools: () => void;
};

export function ChatHeader({
  chat,
  typing,
  realtimeConnected,
  onBack,
  onOpenProfile,
  onAudioCall,
  onVideoCall,
  onToggleSearch,
  onOpenTools,
}: ChatHeaderProps) {
  const colors = useSirajColors();
  const { isRTL } = useSiraj();

  const subtitle = chat.muted
    ? "الإشعارات مكتومة"
    : typing
      ? "تكتب رسالة…"
      : chat.hidden
        ? "مساحة خاصة"
        : realtimeConnected
          ? "متصل · مزامنة فورية"
          : "محلي · جاهز";

  return (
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
        onPress={onBack}
      />

      <Pressable
        onPress={onOpenProfile}
        style={[
          styles.contact,
          { flexDirection: isRTL ? "row-reverse" : "row" },
        ]}
      >
        <Avatar name={chat.name} color={chat.avatarColor} size={40} />
        <View style={{ flex: 1 }}>
          <View
            style={[
              styles.contactTitle,
              { flexDirection: isRTL ? "row-reverse" : "row" },
            ]}
          >
            <Text
              numberOfLines={1}
              style={[styles.contactName, { color: colors.text }]}
            >
              {chat.name}
            </Text>
            {chat.verified ? (
              <MaterialIcons name="verified" size={14} color={colors.primary} />
            ) : null}
          </View>
          <Text
            numberOfLines={1}
            style={[
              styles.status,
              {
                color: chat.muted ? colors.muted : colors.mint,
                textAlign: isRTL ? "right" : "left",
              },
            ]}
          >
            {subtitle}
          </Text>
        </View>
      </Pressable>

      <View
        style={[
          styles.actions,
          { flexDirection: isRTL ? "row-reverse" : "row" },
        ]}
      >
        <IconTap icon="phone" label="بدء مكالمة صوتية" onPress={onAudioCall} />
        <IconTap icon="videocam" label="بدء مكالمة فيديو" onPress={onVideoCall} />
        <IconTap icon="search" label="بحث داخل المحادثة" onPress={onToggleSearch} />
        <IconTap icon="more-vert" label="أدوات المحادثة" onPress={onOpenTools} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  contact: {
    flex: 1,
    alignItems: "center",
    gap: 10,
  },
  contactTitle: {
    alignItems: "center",
    gap: 5,
  },
  contactName: {
    fontFamily: SIRAJ_FONTS.displaySemi,
    fontSize: 15,
  },
  status: {
    fontFamily: SIRAJ_FONTS.bodyMedium,
    fontSize: 11,
    marginTop: 1,
  },
  actions: {
    gap: 6,
  },
});
