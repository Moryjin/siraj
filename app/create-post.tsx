import * as ImagePicker from "expo-image-picker";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useState } from "react";
import {
  Alert,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";

import { AppScreen, Avatar, IconTap } from "@/components/siraj";
import { feedInterestOptions, postVisibilityLabels } from "@/lib/social";
import { PostVisibility, useSiraj, useSirajColors } from "@/lib/siraj-store";

export default function CreatePostScreen() {
  const router = useRouter();
  const { state, addPost, schedulePost, isRTL } = useSiraj();
  const colors = useSirajColors();
  const [text, setText] = useState("");
  const [imageUri, setImageUri] = useState<string>();
  const [visibility, setVisibility] = useState<PostVisibility>(
    state.defaultPostVisibility,
  );
  const [topics, setTopics] = useState<string[]>(
    state.feedInterests.slice(0, 3),
  );
  const [scheduledAt, setScheduledAt] = useState<number>();
  const canPublish = Boolean(text.trim() || imageUri);

  const publish = () => {
    if (scheduledAt) {
      if (!schedulePost({ text, imageUri, visibility, topics }, scheduledAt)) {
        Alert.alert("تعذر الجدولة", "اختر محتوى ووقتاً مستقبلياً للمنشور.");
        return;
      }
      router.back();
      return;
    }
    if (!addPost({ text, imageUri, visibility, topics })) {
      Alert.alert("أضف محتوى", "اكتب نصاً أو اختر صورة واحدة على الأقل.");
      return;
    }
    router.back();
  };
  const chooseSchedule = () =>
    Alert.alert("جدولة المنشور", "اختر متى تريد نشره داخل سراج.", [
      {
        text: "بعد ساعة",
        onPress: () => setScheduledAt(Date.now() + 60 * 60 * 1000),
      },
      {
        text: "غداً صباحاً",
        onPress: () => {
          const next = new Date();
          next.setDate(next.getDate() + 1);
          next.setHours(9, 0, 0, 0);
          setScheduledAt(next.getTime());
        },
      },
      ...(scheduledAt
        ? [
            {
              text: "إلغاء الجدولة",
              style: "destructive" as const,
              onPress: () => setScheduledAt(undefined),
            },
          ]
        : []),
      { text: "إلغاء", style: "cancel" },
    ]);
  const scheduleLabel = scheduledAt
    ? new Date(scheduledAt).toLocaleString("ar-EG", {
        weekday: "short",
        hour: "numeric",
        minute: "2-digit",
      })
    : "";
  const toggleTopic = (topic: string) =>
    setTopics((current) =>
      current.includes(topic)
        ? current.filter((item) => item !== topic)
        : [...current, topic].slice(0, 3),
    );
  const chooseFromLibrary = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.85,
    });
    if (!result.canceled) setImageUri(result.assets[0]?.uri);
  };
  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("إذن الكاميرا", "اسمح بالكاميرا لالتقاط صورة للمنشور.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.85,
    });
    if (!result.canceled) setImageUri(result.assets[0]?.uri);
  };

  return (
    <AppScreen>
      <View
        style={[
          styles.header,
          { flexDirection: isRTL ? "row-reverse" : "row" },
        ]}
      >
        <IconTap
          icon={isRTL ? "arrow-forward" : "arrow-back"}
          label="إلغاء"
          onPress={() => router.back()}
        />
        <Text style={[styles.title, { color: colors.text }]}>منشور جديد</Text>
        <View
          style={[
            styles.headerActions,
            { flexDirection: isRTL ? "row-reverse" : "row" },
          ]}
        >
          <IconTap
            icon="schedule"
            label="جدولة المنشور"
            onPress={chooseSchedule}
          />
          <Pressable
            disabled={!canPublish}
            onPress={publish}
            style={({ pressed }) => [
              styles.publish,
              {
                backgroundColor: colors.primary,
                opacity: !canPublish || pressed ? 0.58 : 1,
              },
            ]}
          >
            <Text style={styles.publishText}>
              {scheduledAt ? "جدولة" : "نشر"}
            </Text>
          </Pressable>
        </View>
      </View>
      {scheduledAt ? (
        <Pressable
          onPress={chooseSchedule}
          style={[
            styles.scheduleNotice,
            {
              backgroundColor: colors.elevated,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          <MaterialIcons name="schedule" size={17} color={colors.primary} />
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.scheduleTitle,
                { color: colors.text, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              مقرر للنشر
            </Text>
            <Text
              style={[
                styles.scheduleText,
                { color: colors.muted, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              {scheduleLabel}
            </Text>
          </View>
          <MaterialIcons
            name={isRTL ? "chevron-left" : "chevron-right"}
            size={18}
            color={colors.muted}
          />
        </Pressable>
      ) : null}
      <View
        style={[
          styles.author,
          { flexDirection: isRTL ? "row-reverse" : "row" },
        ]}
      >
        <Avatar
          name={state.profile.name || "مستخدم سراج"}
          uri={state.profile.avatarUri}
          size={46}
        />
        <View>
          <Text
            style={[
              styles.authorName,
              { color: colors.text, textAlign: isRTL ? "right" : "left" },
            ]}
          >
            {state.profile.name || "مستخدم سراج"}
          </Text>
          <View
            style={[
              styles.audience,
              {
                backgroundColor: colors.elevated,
                flexDirection: isRTL ? "row-reverse" : "row",
              },
            ]}
          >
            <MaterialIcons
              name={postVisibilityLabels[visibility].icon}
              size={13}
              color={colors.primary}
            />
            <Text style={[styles.audienceText, { color: colors.primary }]}>
              {postVisibilityLabels[visibility].label}
            </Text>
          </View>
        </View>
      </View>
      <Text
        style={[
          styles.controlLabel,
          { color: colors.text, textAlign: isRTL ? "right" : "left" },
        ]}
      >
        من يمكنه رؤية هذا المنشور؟
      </Text>
      <View
        style={[
          styles.visibilityRow,
          { flexDirection: isRTL ? "row-reverse" : "row" },
        ]}
      >
        {(["public", "friends", "only_me"] as PostVisibility[]).map((item) => (
          <Pressable
            key={item}
            onPress={() => setVisibility(item)}
            style={[
              styles.visibilityChoice,
              {
                backgroundColor:
                  visibility === item ? "#ECEBFF" : colors.elevated,
                borderColor:
                  visibility === item ? colors.primary : "transparent",
                flexDirection: isRTL ? "row-reverse" : "row",
              },
            ]}
          >
            <MaterialIcons
              name={postVisibilityLabels[item].icon}
              size={16}
              color={visibility === item ? colors.primary : colors.muted}
            />
            <Text
              numberOfLines={1}
              style={[
                styles.visibilityText,
                { color: visibility === item ? colors.primary : colors.text },
              ]}
            >
              {postVisibilityLabels[item].label}
            </Text>
          </Pressable>
        ))}
      </View>
      <TextInput
        autoFocus
        value={text}
        onChangeText={setText}
        multiline
        textAlignVertical="top"
        placeholder="بمَ تفكر اليوم؟"
        placeholderTextColor={colors.muted}
        style={[
          styles.input,
          { color: colors.text, textAlign: isRTL ? "right" : "left" },
        ]}
      />
      {imageUri ? (
        <View style={styles.previewWrap}>
          <Image source={{ uri: imageUri }} style={styles.preview} />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="إزالة الصورة"
            onPress={() => setImageUri(undefined)}
            style={styles.remove}
          >
            <MaterialIcons name="close" size={17} color="#FFFFFF" />
          </Pressable>
        </View>
      ) : null}
      <Text
        style={[
          styles.controlLabel,
          { color: colors.text, textAlign: isRTL ? "right" : "left" },
        ]}
      >
        موضوعات المنشور
      </Text>
      <View
        style={[
          styles.topicRow,
          { flexDirection: isRTL ? "row-reverse" : "row" },
        ]}
      >
        {feedInterestOptions.map((topic) => (
          <Pressable
            key={topic.id}
            onPress={() => toggleTopic(topic.id)}
            style={[
              styles.topic,
              {
                backgroundColor: topics.includes(topic.id)
                  ? colors.primary
                  : colors.elevated,
              },
            ]}
          >
            <Text
              style={[
                styles.topicText,
                { color: topics.includes(topic.id) ? "#FFFFFF" : colors.text },
              ]}
            >
              {topic.label}
            </Text>
          </Pressable>
        ))}
      </View>
      <View style={[styles.actions, { borderTopColor: colors.border }]}>
        <Pressable
          onPress={() => void chooseFromLibrary()}
          style={[
            styles.action,
            {
              backgroundColor: colors.elevated,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          <MaterialIcons name="photo-library" size={21} color="#2FAF83" />
          <Text style={[styles.actionText, { color: colors.text }]}>
            إضافة صورة
          </Text>
        </Pressable>
        <Pressable
          onPress={() => void takePhoto()}
          style={[
            styles.action,
            {
              backgroundColor: colors.elevated,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          <MaterialIcons name="photo-camera" size={21} color={colors.primary} />
          <Text style={[styles.actionText, { color: colors.text }]}>
            التقاط صورة
          </Text>
        </Pressable>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: { height: 56, alignItems: "center", justifyContent: "space-between" },
  headerActions: { alignItems: "center", gap: 6 },
  title: { fontSize: 17, fontWeight: "900" },
  publish: {
    minWidth: 60,
    height: 38,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  publishText: { color: "#FFFFFF", fontSize: 12, fontWeight: "900" },
  scheduleNotice: {
    borderRadius: 15,
    paddingHorizontal: 11,
    paddingVertical: 9,
    alignItems: "center",
    gap: 8,
    marginTop: 12,
  },
  scheduleTitle: { fontSize: 10, fontWeight: "900" },
  scheduleText: { fontSize: 10, marginTop: 2 },
  author: { alignItems: "center", gap: 10, marginTop: 15 },
  authorName: { fontSize: 14, fontWeight: "900" },
  audience: {
    marginTop: 4,
    alignSelf: "flex-start",
    borderRadius: 99,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignItems: "center",
    gap: 4,
  },
  audienceText: { fontSize: 9, fontWeight: "900" },
  controlLabel: {
    fontSize: 11,
    fontWeight: "900",
    marginTop: 14,
    marginBottom: 7,
  },
  visibilityRow: { gap: 6 },
  visibilityChoice: {
    flex: 1,
    minHeight: 42,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 7,
    gap: 4,
  },
  visibilityText: { fontSize: 9, fontWeight: "900", flexShrink: 1 },
  input: { minHeight: 150, fontSize: 17, lineHeight: 27, paddingTop: 20 },
  previewWrap: { position: "relative", marginBottom: 14 },
  preview: {
    width: "100%",
    height: 250,
    borderRadius: 20,
    backgroundColor: "#E9ECF3",
  },
  remove: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(18,24,35,0.72)",
  },
  topicRow: { flexWrap: "wrap", gap: 7, marginBottom: 14 },
  topic: { borderRadius: 99, paddingHorizontal: 11, paddingVertical: 7 },
  topicText: { fontSize: 10, fontWeight: "900" },
  actions: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 14, gap: 9 },
  action: {
    minHeight: 48,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  actionText: { fontSize: 13, fontWeight: "900" },
});
