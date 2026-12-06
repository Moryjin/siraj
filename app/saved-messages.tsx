import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";

import {
  AppScreen,
  Avatar,
  EmptyState,
  IconTap,
  SectionTitle,
} from "@/components/siraj";
import { useSiraj, useSirajColors } from "@/lib/siraj-store";

export default function SavedMessagesScreen() {
  const router = useRouter();
  const { state, isRTL } = useSiraj();
  const colors = useSirajColors();
  const saved = state.chats
    .flatMap((chat) =>
      chat.messages
        .filter((message) => message.saved)
        .map((message) => ({ chat, message })),
    )
    .sort((left, right) => right.message.id.localeCompare(left.message.id));
  return (
    <AppScreen>
      <FlatList
        data={saved}
        keyExtractor={(item) => `${item.chat.id}-${item.message.id}`}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View
            style={[
              styles.head,
              { flexDirection: isRTL ? "row-reverse" : "row" },
            ]}
          >
            <IconTap
              icon={isRTL ? "arrow-forward" : "arrow-back"}
              label="رجوع"
              onPress={() => router.back()}
            />
            <SectionTitle eyebrow="YOUR LIBRARY" title="الرسائل المحفوظة" />
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="bookmark-border"
            title="لا توجد رسائل محفوظة"
            description="اضغط مطولاً على رسالة داخل أي محادثة ثم اختر حفظ للرجوع إليها هنا."
          />
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() =>
              router.push({
                pathname: "/chat/[id]",
                params: { id: item.chat.id },
              } as never)
            }
            style={({ pressed }) => [
              styles.card,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                opacity: pressed ? 0.72 : 1,
                flexDirection: isRTL ? "row-reverse" : "row",
              },
            ]}
          >
            <Avatar
              name={item.chat.name}
              color={item.chat.avatarColor}
              size={38}
            />
            <View style={{ flex: 1 }}>
              <View
                style={[
                  styles.cardHead,
                  { flexDirection: isRTL ? "row-reverse" : "row" },
                ]}
              >
                <Text style={[styles.chatName, { color: colors.text }]}>
                  {item.chat.name}
                </Text>
                <Text style={[styles.time, { color: colors.muted }]}>
                  {item.message.createdAt}
                </Text>
              </View>
              <Text
                numberOfLines={2}
                style={[
                  styles.message,
                  { color: colors.muted, textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {item.message.text || "رسالة وسائط محفوظة"}
              </Text>
            </View>
            <MaterialIcons name="bookmark" size={19} color={colors.primary} />
          </Pressable>
        )}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  list: { paddingBottom: 28 },
  head: { alignItems: "flex-start", gap: 12, marginTop: 8 },
  card: {
    minHeight: 74,
    borderWidth: 1,
    borderRadius: 19,
    padding: 11,
    gap: 10,
    alignItems: "center",
    marginBottom: 9,
  },
  cardHead: { alignItems: "center", justifyContent: "space-between", gap: 8 },
  chatName: { fontSize: 12, fontWeight: "900" },
  time: { fontSize: 9 },
  message: { fontSize: 11, lineHeight: 17, marginTop: 5 },
});
