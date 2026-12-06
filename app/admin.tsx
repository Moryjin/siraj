import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { useState } from "react";

import {
  AppScreen,
  Avatar,
  EmptyState,
  IconTap,
  StatusPill,
} from "@/components/siraj";
import {
  SocialComment,
  SocialPost,
  useSiraj,
  useSirajColors,
} from "@/lib/siraj-store";

type ReviewItem =
  | { kind: "post"; post: SocialPost }
  | { kind: "comment"; post: SocialPost; comment: SocialComment };

export default function AdminScreen() {
  const router = useRouter();
  const {
    state,
    deletePost,
    deletePostComment,
    togglePostFeatured,
    togglePostPinned,
    isRTL,
  } = useSiraj();
  const colors = useSirajColors();
  const [section, setSection] = useState<"posts" | "comments">("posts");
  const isOwner = state.profile.role === "owner";
  const removePost = (id: string) =>
    Alert.alert(
      "حذف منشور",
      "سيُحذف المنشور من هذه النسخة المحلية. لا يمكن التراجع عن الإجراء.",
      [
        { text: "إلغاء", style: "cancel" },
        { text: "حذف", style: "destructive", onPress: () => deletePost(id) },
      ],
    );
  const removeComment = (postId: string, commentId: string) =>
    Alert.alert("حذف تعليق", "سيُحذف التعليق من هذه النسخة المحلية.", [
      { text: "إلغاء", style: "cancel" },
      {
        text: "حذف",
        style: "destructive",
        onPress: () => deletePostComment(postId, commentId),
      },
    ]);
  const pinPost = (post: SocialPost) => {
    if (togglePostPinned(post.id)) return;
    Alert.alert(
      "تثبيت منشور",
      post.visibility !== "public"
        ? "يمكن تثبيت المنشورات العامة فقط كي تظهر لجميع المستخدمين."
        : "يمكن تثبيت ثلاثة منشورات عامة كحد أقصى. ألغِ تثبيت منشور آخر أولاً.",
    );
  };
  if (!isOwner)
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
          <Text style={[styles.title, { color: colors.text }]}>إدارة سراج</Text>
          <View style={{ width: 42 }} />
        </View>
        <EmptyState
          icon="admin-panel-settings"
          title="لوحة مالك محلية"
          description="لا تظهر هذه الأدوات إلا لحساب المالك المهيأ على هذا الجهاز."
        />
      </AppScreen>
    );
  const commentCount = state.posts.reduce(
    (total, post) => total + post.comments.length,
    0,
  );
  const pinnedCount = state.posts.filter((post) => post.pinned).length;
  const items: ReviewItem[] =
    section === "posts"
      ? state.posts.map((post) => ({ kind: "post", post }))
      : state.posts.flatMap((post) =>
          post.comments.map((comment) => ({ kind: "comment", post, comment })),
        );
  return (
    <AppScreen>
      <FlatList
        data={items}
        keyExtractor={(item) =>
          item.kind === "post"
            ? item.post.id
            : `${item.post.id}-${item.comment.id}`
        }
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            icon={section === "posts" ? "article" : "comment"}
            title={section === "posts" ? "لا توجد منشورات" : "لا توجد تعليقات"}
            description={
              section === "posts"
                ? "عند نشر محتوى ستظهر أدوات إدارته هنا."
                : "ستظهر التعليقات الجديدة هنا لمراجعتها."
            }
          />
        }
        ListHeaderComponent={
          <>
            <View
              style={[
                styles.top,
                { flexDirection: isRTL ? "row-reverse" : "row" },
              ]}
            >
              <IconTap
                icon={isRTL ? "arrow-forward" : "arrow-back"}
                label="رجوع"
                onPress={() => router.back()}
              />
              <Text style={[styles.title, { color: colors.text }]}>
                إدارة سراج
              </Text>
              <StatusPill text="المالك" tone="mint" />
            </View>
            <View style={styles.hero}>
              <View style={styles.heroIcon}>
                <MaterialIcons
                  name="admin-panel-settings"
                  size={28}
                  color="#FFFFFF"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.heroTitle}>مراجعة المحتوى</Text>
                <Text style={styles.heroText}>
                  ثبّت المنشورات العامة المهمة في أعلى «من أجلك» أو احذف المحتوى
                  المخالف من هذه النسخة المحلية.
                </Text>
              </View>
            </View>
            <View
              style={[
                styles.stats,
                { flexDirection: isRTL ? "row-reverse" : "row" },
              ]}
            >
              <View
                style={[
                  styles.stat,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text style={[styles.statValue, { color: colors.text }]}>
                  {state.posts.length}
                </Text>
                <Text style={[styles.statLabel, { color: colors.muted }]}>
                  منشورات
                </Text>
              </View>
              <View
                style={[
                  styles.stat,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text style={[styles.statValue, { color: colors.text }]}>
                  {commentCount}
                </Text>
                <Text style={[styles.statLabel, { color: colors.muted }]}>
                  تعليقات
                </Text>
              </View>
              <View
                style={[
                  styles.stat,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text style={[styles.statValue, { color: colors.text }]}>
                  {pinnedCount}/3
                </Text>
                <Text style={[styles.statLabel, { color: colors.muted }]}>
                  مثبتة
                </Text>
              </View>
            </View>
            <View
              style={[
                styles.segments,
                {
                  backgroundColor: colors.elevated,
                  flexDirection: isRTL ? "row-reverse" : "row",
                },
              ]}
            >
              <Pressable
                onPress={() => setSection("posts")}
                style={[
                  styles.segment,
                  {
                    backgroundColor:
                      section === "posts" ? colors.surface : "transparent",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.segmentText,
                    {
                      color:
                        section === "posts" ? colors.primary : colors.muted,
                    },
                  ]}
                >
                  المنشورات
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setSection("comments")}
                style={[
                  styles.segment,
                  {
                    backgroundColor:
                      section === "comments" ? colors.surface : "transparent",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.segmentText,
                    {
                      color:
                        section === "comments" ? colors.primary : colors.muted,
                    },
                  ]}
                >
                  التعليقات
                </Text>
              </Pressable>
            </View>
          </>
        }
        renderItem={({ item }) =>
          item.kind === "post" ? (
            <View
              style={[
                styles.card,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View
                style={[
                  styles.cardHead,
                  { flexDirection: isRTL ? "row-reverse" : "row" },
                ]}
              >
                <Avatar
                  name={item.post.authorName}
                  color={item.post.authorColor}
                  size={36}
                />
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.author,
                      {
                        color: colors.text,
                        textAlign: isRTL ? "right" : "left",
                      },
                    ]}
                  >
                    {item.post.authorName}
                  </Text>
                  <Text
                    style={[
                      styles.meta,
                      {
                        color: colors.muted,
                        textAlign: isRTL ? "right" : "left",
                      },
                    ]}
                  >
                    {item.post.pinned
                      ? "مثبّت للجميع"
                      : item.post.featured
                        ? "منشور مميز"
                        : "منشور عادي"}{" "}
                    · {item.post.comments.length} تعليق
                  </Text>
                </View>
              </View>
              <Text
                numberOfLines={2}
                style={[
                  styles.preview,
                  { color: colors.muted, textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {item.post.text || "منشور بصورة"}
              </Text>
              <View
                style={[
                  styles.actions,
                  { flexDirection: isRTL ? "row-reverse" : "row" },
                ]}
              >
                <Pressable
                  onPress={() => pinPost(item.post)}
                  style={[
                    styles.action,
                    {
                      backgroundColor: item.post.pinned
                        ? "#ECEBFF"
                        : colors.elevated,
                      flexDirection: isRTL ? "row-reverse" : "row",
                    },
                  ]}
                >
                  <MaterialIcons
                    name="push-pin"
                    size={17}
                    color={item.post.pinned ? colors.primary : colors.muted}
                  />
                  <Text
                    style={[
                      styles.actionText,
                      {
                        color: item.post.pinned ? colors.primary : colors.text,
                      },
                    ]}
                  >
                    {item.post.pinned ? "إلغاء التثبيت" : "تثبيت"}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => togglePostFeatured(item.post.id)}
                  style={[
                    styles.iconAction,
                    {
                      backgroundColor: item.post.featured
                        ? "#ECEBFF"
                        : colors.elevated,
                    },
                  ]}
                >
                  <MaterialIcons
                    name={item.post.featured ? "star" : "star-outline"}
                    size={18}
                    color={item.post.featured ? colors.primary : colors.muted}
                  />
                </Pressable>
                <Pressable
                  onPress={() => removePost(item.post.id)}
                  style={[styles.iconAction, { backgroundColor: "#FFEDEE" }]}
                >
                  <MaterialIcons
                    name="delete-outline"
                    size={18}
                    color="#D85757"
                  />
                </Pressable>
              </View>
            </View>
          ) : (
            <View
              style={[
                styles.card,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View
                style={[
                  styles.cardHead,
                  { flexDirection: isRTL ? "row-reverse" : "row" },
                ]}
              >
                <Avatar name={item.comment.author} color="#8DA9E8" size={34} />
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.author,
                      {
                        color: colors.text,
                        textAlign: isRTL ? "right" : "left",
                      },
                    ]}
                  >
                    {item.comment.author}
                  </Text>
                  <Text
                    style={[
                      styles.meta,
                      {
                        color: colors.muted,
                        textAlign: isRTL ? "right" : "left",
                      },
                    ]}
                  >
                    على منشور {item.post.authorName}
                  </Text>
                </View>
                <Pressable
                  onPress={() => removeComment(item.post.id, item.comment.id)}
                  style={[styles.iconAction, { backgroundColor: "#FFEDEE" }]}
                >
                  <MaterialIcons
                    name="delete-outline"
                    size={18}
                    color="#D85757"
                  />
                </Pressable>
              </View>
              <Text
                style={[
                  styles.preview,
                  { color: colors.muted, textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {item.comment.text}
              </Text>
            </View>
          )
        }
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  top: {
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 10,
  },
  title: { fontSize: 18, fontWeight: "900" },
  list: { paddingBottom: 28 },
  hero: {
    marginTop: 19,
    padding: 16,
    borderRadius: 20,
    backgroundColor: "#25265B",
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 11,
  },
  heroIcon: {
    width: 45,
    height: 45,
    borderRadius: 15,
    backgroundColor: "#D97706",
    alignItems: "center",
    justifyContent: "center",
  },
  heroTitle: { color: "#FFFFFF", fontSize: 14, fontWeight: "900" },
  heroText: { color: "#C9D0FF", fontSize: 10, lineHeight: 15, marginTop: 4 },
  stats: { gap: 8, marginTop: 13 },
  stat: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: "center",
  },
  statValue: { fontSize: 17, fontWeight: "900" },
  statLabel: { fontSize: 9, marginTop: 3, fontWeight: "800" },
  segments: {
    height: 45,
    borderRadius: 15,
    padding: 4,
    marginTop: 16,
    marginBottom: 11,
  },
  segment: {
    flex: 1,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  segmentText: { fontSize: 11, fontWeight: "900" },
  card: { borderWidth: 1, borderRadius: 19, padding: 13, marginBottom: 10 },
  cardHead: { alignItems: "center", gap: 9 },
  author: { fontSize: 12, fontWeight: "900" },
  meta: { fontSize: 9, marginTop: 3 },
  preview: { fontSize: 11, lineHeight: 17, marginTop: 10 },
  actions: { gap: 8, marginTop: 12, alignItems: "center" },
  action: {
    flex: 1,
    minHeight: 37,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  iconAction: {
    width: 38,
    height: 37,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  actionText: { fontSize: 10, fontWeight: "900" },
});
