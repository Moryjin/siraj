import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  FlatList,
  Image,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";

import {
  AppScreen,
  Avatar,
  EmptyState,
  IconTap,
  SectionTitle,
} from "@/components/siraj";
import { VerifiedBadge } from "@/components/verified-badge";
import {
  feedInterestOptions,
  isVerifiedAuthor,
  postVisibilityLabels,
  rankSocialPosts,
} from "@/lib/social";
import { Group, SocialPost, useSiraj, useSirajColors } from "@/lib/siraj-store";

function StatusStrip() {
  const router = useRouter();
  const { state, isRTL } = useSiraj();
  const colors = useSirajColors();
  const statuses = state.statuses
    .filter((item) => item.expiresAtMs > Date.now())
    .slice(0, 12);
  const addStatus = (
    <Pressable
      onPress={() => router.push("/create-status" as never)}
      style={styles.statusCard}
    >
      <View
        style={[
          styles.statusCircle,
          { backgroundColor: "#ECEBFF", borderColor: colors.primary },
        ]}
      >
        <MaterialIcons name="add" size={24} color={colors.primary} />
      </View>
      <Text
        numberOfLines={1}
        style={[styles.statusName, { color: colors.text }]}
      >
        حالتي
      </Text>
    </Pressable>
  );
  return (
    <View style={styles.statusBlock}>
      <View
        style={[
          styles.statusHeader,
          { flexDirection: isRTL ? "row-reverse" : "row" },
        ]}
      >
        <Text style={[styles.statusHeading, { color: colors.text }]}>
          الحالات
        </Text>
        <Text style={[styles.statusHint, { color: colors.muted }]}>
          تختفي خلال 24 ساعة
        </Text>
      </View>
      <FlatList
        horizontal
        inverted={isRTL}
        showsHorizontalScrollIndicator={false}
        data={statuses}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.statusList}
        ListHeaderComponent={addStatus}
        renderItem={({ item }) => (
          <View style={styles.statusCard}>
            <View
              style={[
                styles.statusCircle,
                {
                  backgroundColor: item.imageUri ? "#EEF1FA" : item.authorColor,
                  borderColor: colors.primary,
                },
              ]}
            >
              {item.imageUri ? (
                <Image
                  source={{ uri: item.imageUri }}
                  style={styles.statusImage}
                />
              ) : (
                <Text style={styles.statusLetter}>
                  {item.text?.slice(0, 1) || item.authorName.slice(0, 1)}
                </Text>
              )}
            </View>
            <Text
              numberOfLines={1}
              style={[styles.statusName, { color: colors.text }]}
            >
              {item.authorName}
            </Text>
          </View>
        )}
      />
    </View>
  );
}

function TopicChips() {
  const { state, setFeedInterests, isRTL } = useSiraj();
  const colors = useSirajColors();
  const toggle = (topic: string) =>
    setFeedInterests(
      state.feedInterests.includes(topic)
        ? state.feedInterests.filter((item) => item !== topic)
        : [...state.feedInterests, topic],
    );
  return (
    <View style={styles.topicBlock}>
      <Text
        style={[
          styles.topicHeading,
          { color: colors.text, textAlign: isRTL ? "right" : "left" },
        ]}
      >
        الموضوعات التي تتابعها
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
            onPress={() => toggle(topic.id)}
            style={[
              styles.topicChip,
              {
                backgroundColor: state.feedInterests.includes(topic.id)
                  ? colors.primary
                  : colors.elevated,
              },
            ]}
          >
            <Text
              style={[
                styles.topicChipText,
                {
                  color: state.feedInterests.includes(topic.id)
                    ? "#FFFFFF"
                    : colors.text,
                },
              ]}
            >
              {topic.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function GroupCard({ group }: { group: Group }) {
  const router = useRouter();
  const { isRTL } = useSiraj();
  const colors = useSirajColors();
  const role =
    group.role === "owner" ? "المالك" : group.role === "admin" ? "مدير" : "عضو";
  return (
    <Pressable
      onPress={() =>
        router.push({
          pathname: "/group/[id]",
          params: { id: group.id },
        } as never)
      }
      style={({ pressed }) => [
        styles.groupCard,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          opacity: pressed ? 0.72 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.groupHead,
          { flexDirection: isRTL ? "row-reverse" : "row" },
        ]}
      >
        <Avatar name={group.name} color={group.color} size={45} />
        <View style={{ flex: 1 }}>
          <Text
            style={[
              styles.groupName,
              { color: colors.text, textAlign: isRTL ? "right" : "left" },
            ]}
          >
            {group.name}
          </Text>
          <Text
            style={[
              styles.groupMeta,
              { color: colors.muted, textAlign: isRTL ? "right" : "left" },
            ]}
          >
            {group.memberCount.toLocaleString("ar-EG")} / ١٬٠٠٠ عضو · {role}
          </Text>
        </View>
        <MaterialIcons
          name={isRTL ? "chevron-left" : "chevron-right"}
          size={22}
          color={colors.muted}
        />
      </View>
      <Text
        numberOfLines={2}
        style={[
          styles.groupDesc,
          { color: colors.muted, textAlign: isRTL ? "right" : "left" },
        ]}
      >
        {group.description}
      </Text>
    </Pressable>
  );
}

function PostCard({ post }: { post: SocialPost }) {
  const {
    state,
    sendMessage,
    togglePostLike,
    togglePostSaved,
    togglePostRepost,
    addPostComment,
    isRTL,
  } = useSiraj();
  const colors = useSirajColors();
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [comment, setComment] = useState("");
  const submit = () => {
    if (!comment.trim()) return;
    addPostComment(post.id, comment);
    setComment("");
    setCommentsOpen(true);
  };
  const share = () =>
    Alert.alert("مشاركة داخل سراج", "اختر محادثة لإرسال ملخص المنشور.", [
      ...state.chats
        .filter((chat) => !chat.hidden)
        .slice(0, 5)
        .map((chat) => ({
          text: chat.name,
          onPress: () =>
            sendMessage(chat.id, {
              text: `منشور من ${post.authorName}: ${post.text ?? "صورة مشتركة"}`,
            }),
        })),
      { text: "إلغاء", style: "cancel" },
    ]);
  const action = (
    icon: keyof typeof MaterialIcons.glyphMap,
    label: string,
    onPress: () => void,
    active = false,
  ) => (
    <Pressable onPress={onPress} style={styles.action}>
      <MaterialIcons
        name={icon}
        size={20}
        color={active ? colors.primary : colors.muted}
      />
      <Text
        style={[
          styles.actionLabel,
          { color: active ? colors.primary : colors.muted },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
  return (
    <View
      style={[
        styles.post,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <View
        style={[
          styles.postHead,
          { flexDirection: isRTL ? "row-reverse" : "row" },
        ]}
      >
        <Avatar name={post.authorName} color={post.authorColor} size={42} />
        <View style={{ flex: 1 }}>
          <View
            style={[
              styles.authorLine,
              { flexDirection: isRTL ? "row-reverse" : "row" },
            ]}
          >
            <Text style={[styles.authorName, { color: colors.text }]}>
              {post.authorName}
            </Text>
            {isVerifiedAuthor(post.authorRole) ? (
              <VerifiedBadge size={16} />
            ) : null}
          </View>
          <Text
            style={[
              styles.authorMeta,
              { color: colors.muted, textAlign: isRTL ? "right" : "left" },
            ]}
          >
            {post.authorHandle} · {post.createdAt}
          </Text>
          <View
            style={[
              styles.visibility,
              { flexDirection: isRTL ? "row-reverse" : "row" },
            ]}
          >
            <MaterialIcons
              name={postVisibilityLabels[post.visibility].icon}
              size={12}
              color={colors.muted}
            />
            <Text style={[styles.visibilityText, { color: colors.muted }]}>
              {postVisibilityLabels[post.visibility].label}
            </Text>
          </View>
        </View>
      </View>
      {post.pinned ? (
        <View
          style={[
            styles.pinBanner,
            {
              backgroundColor: "#ECEBFF",
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          <MaterialIcons name="push-pin" size={13} color={colors.primary} />
          <Text style={[styles.pinText, { color: colors.primary }]}>
            منشور مثبّت
          </Text>
        </View>
      ) : null}
      {post.text ? (
        <Text
          style={[
            styles.postText,
            { color: colors.text, textAlign: isRTL ? "right" : "left" },
          ]}
        >
          {post.text}
        </Text>
      ) : null}
      {post.imageUri ? (
        <Image source={{ uri: post.imageUri }} style={styles.postImage} />
      ) : null}
      <View
        style={[
          styles.actions,
          {
            borderTopColor: colors.border,
            flexDirection: isRTL ? "row-reverse" : "row",
          },
        ]}
      >
        {action(
          post.liked ? "favorite" : "favorite-border",
          post.liked ? "أعجبك" : "أعجبني",
          () => togglePostLike(post.id),
          post.liked,
        )}
        {action(
          "chat-bubble-outline",
          `${post.comments.length || ""} تعليق`,
          () => setCommentsOpen((open) => !open),
        )}
        {action(
          "repeat",
          `${post.repostCount || ""} إعادة`,
          () => togglePostRepost(post.id),
          post.reposted,
        )}
        {action("send", "إرسال", share)}
        <Pressable
          onPress={() => togglePostSaved(post.id)}
          style={[
            styles.bookmark,
            { backgroundColor: post.saved ? "#ECEBFF" : colors.elevated },
          ]}
        >
          <MaterialIcons
            name={post.saved ? "bookmark" : "bookmark-border"}
            size={20}
            color={post.saved ? colors.primary : colors.muted}
          />
        </Pressable>
      </View>
      {commentsOpen ? (
        <View style={[styles.comments, { borderTopColor: colors.border }]}>
          {post.comments.map((item) => (
            <View
              key={item.id}
              style={[styles.comment, { backgroundColor: colors.elevated }]}
            >
              <Text style={[styles.commentAuthor, { color: colors.text }]}>
                {item.author}
                {isVerifiedAuthor(item.authorRole) ? " ✓" : ""}
              </Text>
              <Text style={[styles.commentText, { color: colors.muted }]}>
                {item.text}
              </Text>
            </View>
          ))}
          <View
            style={[
              styles.commentComposer,
              {
                borderColor: colors.border,
                flexDirection: isRTL ? "row-reverse" : "row",
              },
            ]}
          >
            <TextInput
              value={comment}
              onChangeText={setComment}
              placeholder="اكتب تعليقاً"
              placeholderTextColor={colors.muted}
              style={[
                styles.commentInput,
                { color: colors.text, textAlign: isRTL ? "right" : "left" },
              ]}
              onSubmitEditing={submit}
            />
            <Pressable
              onPress={submit}
              disabled={!comment.trim()}
              style={[
                styles.commentSend,
                {
                  backgroundColor: colors.primary,
                  opacity: comment.trim() ? 1 : 0.45,
                },
              ]}
            >
              <MaterialIcons name="send" size={16} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>
      ) : null}
    </View>
  );
}

function FeedFooter({
  loading,
  ended,
  onCreate,
}: {
  loading: boolean;
  ended: boolean;
  onCreate: () => void;
}) {
  const colors = useSirajColors();
  if (loading)
    return (
      <View style={[styles.feedFooter, { backgroundColor: colors.elevated }]}>
        <ActivityIndicator size="small" color={colors.primary} />
        <Text style={[styles.footerText, { color: colors.muted }]}>
          نحمّل المزيد من المنشورات
        </Text>
      </View>
    );
  if (!ended) return null;
  return (
    <View style={styles.endCard}>
      <View style={styles.endIcon}>
        <MaterialIcons name="auto-awesome" size={22} color="#BDEFE1" />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.endTitle}>وصلت إلى آخر ما هو متاح الآن</Text>
        <Text style={styles.endText}>
          ستظهر هنا المنشورات الجديدة فور إضافتها.
        </Text>
        <Pressable onPress={onCreate} style={styles.endButton}>
          <Text style={styles.endButtonText}>إنشاء منشور</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function CommunityScreen() {
  const router = useRouter();
  const { state, t, isRTL } = useSiraj();
  const colors = useSirajColors();
  const [section, setSection] = useState<"feed" | "groups">("feed");
  const [menuOpen, setMenuOpen] = useState(false);
  const [visiblePostCount, setVisiblePostCount] = useState(2);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasReachedFeedEnd, setHasReachedFeedEnd] = useState(false);
  const translateX = useRef(new Animated.Value(0)).current;
  const isFeed = section === "feed";
  const blockedSet = new Set(
    state.blockedHandles.map((item) => item.toLowerCase()),
  );
  const friends = state.chats
    .filter((chat) => !chat.hidden && !blockedSet.has(chat.handle.toLowerCase()))
    .map((chat) => chat.handle);
  const rankedPosts = rankSocialPosts({
    posts: state.posts.filter(
      (post) => !blockedSet.has(post.authorHandle.toLowerCase()),
    ),
    interests: state.feedInterests,
    profileId: state.profile.id,
    friendHandles: friends,
  });
  const items: (SocialPost | Group)[] = isFeed
    ? rankedPosts.slice(0, visiblePostCount)
    : state.groups;
  const canLoadMore = isFeed && visiblePostCount < rankedPosts.length;
  useEffect(() => {
    setVisiblePostCount(2);
    setIsLoadingMore(false);
    setHasReachedFeedEnd(false);
  }, [section, state.posts.length]);
  const changeSection = useCallback(
    (next: "feed" | "groups") => {
      if (next === section) return;
      const nudge = next === "feed" ? (isRTL ? 18 : -18) : isRTL ? -18 : 18;
      Animated.timing(translateX, {
        toValue: nudge,
        duration: 120,
        useNativeDriver: true,
      }).start(() => {
        setSection(next);
        Animated.timing(translateX, {
          toValue: 0,
          duration: 190,
          useNativeDriver: true,
        }).start();
      });
    },
    [isRTL, section, translateX],
  );
  const responder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) =>
          Math.abs(gesture.dx) > 18 &&
          Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.4,
        onPanResponderMove: (_, gesture) =>
          translateX.setValue(Math.max(-18, Math.min(18, gesture.dx * 0.12))),
        onPanResponderRelease: (_, gesture) => {
          const target = isRTL
            ? gesture.dx < -58
              ? "groups"
              : gesture.dx > 58
                ? "feed"
                : section
            : gesture.dx > 58
              ? "groups"
              : gesture.dx < -58
                ? "feed"
                : section;
          if (target === section)
            Animated.timing(translateX, {
              toValue: 0,
              duration: 160,
              useNativeDriver: true,
            }).start();
          else changeSection(target);
        },
        onPanResponderTerminate: () =>
          Animated.timing(translateX, {
            toValue: 0,
            duration: 160,
            useNativeDriver: true,
          }).start(),
      }),
    [changeSection, isRTL, section, translateX],
  );
  const loadMore = () => {
    if (!isFeed || isLoadingMore) return;
    if (!canLoadMore) {
      setHasReachedFeedEnd(true);
      return;
    }
    setIsLoadingMore(true);
    setTimeout(() => {
      const next = Math.min(visiblePostCount + 2, rankedPosts.length);
      setVisiblePostCount(next);
      setHasReachedFeedEnd(next >= rankedPosts.length);
      setIsLoadingMore(false);
    }, 520);
  };
  const header = (
    <View>
      <SectionTitle
        eyebrow="SIRAJ SOCIAL"
        title={isFeed ? t("social") : t("groups")}
        action={
          <IconTap
            icon={menuOpen ? "close" : "add"}
            label="إنشاء"
            onPress={() => setMenuOpen((open) => !open)}
          />
        }
      />
      {isFeed ? (
        <>
          <StatusStrip />
          <TopicChips />
        </>
      ) : null}
      {menuOpen ? (
        <View
          style={[
            styles.menu,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Pressable
            onPress={() => {
              setMenuOpen(false);
              router.push("/create-status" as never);
            }}
            style={[
              styles.menuRow,
              { flexDirection: isRTL ? "row-reverse" : "row" },
            ]}
          >
            <MaterialIcons name="add-a-photo" size={19} color="#16866C" />
            <Text style={[styles.menuText, { color: colors.text }]}>
              إضافة حالة سريعة
            </Text>
          </Pressable>
          <Pressable
            onPress={() => {
              setMenuOpen(false);
              router.push("/create-post" as never);
            }}
            style={[
              styles.menuRow,
              { flexDirection: isRTL ? "row-reverse" : "row" },
            ]}
          >
            <MaterialIcons name="edit" size={19} color={colors.primary} />
            <Text style={[styles.menuText, { color: colors.text }]}>
              إنشاء منشور
            </Text>
          </Pressable>
          <Pressable
            onPress={() => {
              setMenuOpen(false);
              router.push("/create-group" as never);
            }}
            style={[
              styles.menuRow,
              { flexDirection: isRTL ? "row-reverse" : "row" },
            ]}
          >
            <MaterialIcons name="group-add" size={19} color="#16866C" />
            <Text style={[styles.menuText, { color: colors.text }]}>
              إنشاء مجموعة
            </Text>
          </Pressable>
        </View>
      ) : null}
      <View style={[styles.segments, { backgroundColor: colors.elevated }]}>
        <Pressable
          onPress={() => changeSection("feed")}
          style={[
            styles.segment,
            { backgroundColor: isFeed ? colors.surface : "transparent" },
          ]}
        >
          <Text
            style={[
              styles.segmentText,
              { color: isFeed ? colors.primary : colors.muted },
            ]}
          >
            من أجلك
          </Text>
        </Pressable>
        <Pressable
          onPress={() => changeSection("groups")}
          style={[
            styles.segment,
            { backgroundColor: !isFeed ? colors.surface : "transparent" },
          ]}
        >
          <Text
            style={[
              styles.segmentText,
              { color: !isFeed ? colors.primary : colors.muted },
            ]}
          >
            المجتمعات
          </Text>
        </Pressable>
      </View>
      <Text
        style={[
          styles.swipeHint,
          { color: colors.muted, textAlign: isRTL ? "right" : "left" },
        ]}
      >
        اسحب أفقياً للتبديل بين القسمين
      </Text>
      {isFeed ? (
        <>
          <Pressable
            onPress={() => router.push("/social-preferences" as never)}
            style={[
              styles.feedNote,
              {
                backgroundColor: colors.elevated,
                flexDirection: isRTL ? "row-reverse" : "row",
              },
            ]}
          >
            <MaterialIcons name="tune" size={17} color={colors.primary} />
            <Text style={[styles.feedNoteText, { color: colors.muted }]}>
              رتّب المواضيع والخصوصية من تفضيلاتك
            </Text>
          </Pressable>
          <Pressable
            onPress={() => router.push("/create-post" as never)}
            style={[
              styles.thought,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                flexDirection: isRTL ? "row-reverse" : "row",
              },
            ]}
          >
            <Avatar
              name={state.profile.name || "مستخدم سراج"}
              uri={state.profile.avatarUri}
              size={35}
            />
            <Text style={[styles.thoughtText, { color: colors.muted }]}>
              شارك فكرة أو صورة مع سراج
            </Text>
            <MaterialIcons
              name="add-circle-outline"
              size={21}
              color={colors.primary}
            />
          </Pressable>
        </>
      ) : null}
    </View>
  );
  return (
    <AppScreen>
      <Animated.View
        style={[styles.swipeSurface, { transform: [{ translateX }] }]}
        {...responder.panHandlers}
      >
        <FlatList
          key={section}
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) =>
            isFeed ? (
              <PostCard post={item as SocialPost} />
            ) : (
              <GroupCard group={item as Group} />
            )
          }
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}
          onEndReached={isFeed ? loadMore : undefined}
          onEndReachedThreshold={0.4}
          ListHeaderComponent={header}
          ListFooterComponent={
            items.length > 0 ? (
              <FeedFooter
                loading={isLoadingMore}
                ended={hasReachedFeedEnd}
                onCreate={() => router.push("/create-post" as never)}
              />
            ) : null
          }
          ListEmptyComponent={
            <EmptyState
              icon={isFeed ? "dynamic-feed" : "groups"}
              title={isFeed ? "مساحتك الاجتماعية جاهزة" : "لا توجد مجتمعات بعد"}
              description={
                isFeed
                  ? "لا توجد منشورات تجريبية هنا — انشر أول فكرة أو صورة لتبدأ مساحة «من أجلك» الخاصة بك."
                  : "أنشئ أول مجتمع خاص بك أو لفريقك مع تحكم كامل في العضوية والخصوصية."
              }
              action={
                <Pressable
                  onPress={() =>
                    router.push(
                      (isFeed ? "/create-post" : "/create-group") as never,
                    )
                  }
                  style={{
                    minHeight: 46,
                    borderRadius: 14,
                    backgroundColor: colors.primary,
                    alignItems: "center",
                    justifyContent: "center",
                    paddingHorizontal: 16,
                  }}
                >
                  <Text
                    style={{
                      color: colors.primaryInk,
                      fontWeight: "800",
                      fontSize: 13,
                    }}
                  >
                    {isFeed ? "إنشاء أول منشور" : "إنشاء أول مجتمع"}
                  </Text>
                </Pressable>
              }
            />
          }
        />
      </Animated.View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  swipeSurface: { flex: 1 },
  list: { paddingBottom: 112 },
  statusBlock: { marginBottom: 12 },
  statusHeader: { alignItems: "center", gap: 7, marginBottom: 8 },
  statusHeading: { fontSize: 12, fontWeight: "900" },
  statusHint: { fontSize: 9 },
  statusList: { gap: 10, paddingVertical: 2 },
  statusCard: { width: 58, alignItems: "center", gap: 5 },
  statusCircle: {
    width: 53,
    height: 53,
    borderRadius: 19,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  statusImage: { width: "100%", height: "100%" },
  statusLetter: { color: "#FFFFFF", fontSize: 18, fontWeight: "900" },
  statusName: {
    fontSize: 9,
    fontWeight: "800",
    width: "100%",
    textAlign: "center",
  },
  topicBlock: { marginBottom: 12 },
  topicHeading: { fontSize: 10, fontWeight: "900", marginBottom: 7 },
  topicRow: { flexWrap: "wrap", gap: 6 },
  topicChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 99 },
  topicChipText: { fontSize: 9, fontWeight: "900" },
  menu: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 7,
    gap: 4,
    marginBottom: 10,
  },
  menuRow: {
    minHeight: 46,
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 8,
  },
  menuText: { fontSize: 12, fontWeight: "900" },
  segments: {
    height: 48,
    borderRadius: 16,
    padding: 4,
    gap: 4,
    marginBottom: 4,
    flexDirection: "row",
  },
  segment: {
    flex: 1,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#28286F",
    shadowRadius: 7,
    shadowOpacity: 0.08,
    elevation: 1,
  },
  segmentText: { fontSize: 12, fontWeight: "900" },
  swipeHint: {
    fontSize: 9,
    fontWeight: "700",
    marginBottom: 9,
    paddingHorizontal: 2,
  },
  feedNote: {
    borderRadius: 13,
    padding: 10,
    gap: 7,
    alignItems: "center",
    marginBottom: 10,
  },
  feedNoteText: { flex: 1, fontSize: 10, fontWeight: "700" },
  thought: {
    borderWidth: 1,
    borderRadius: 18,
    minHeight: 58,
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 11,
    marginBottom: 13,
  },
  thoughtText: { flex: 1, fontSize: 12, fontWeight: "700" },
  groupCard: {
    borderWidth: 1,
    borderRadius: 21,
    padding: 15,
    marginBottom: 12,
  },
  groupHead: { alignItems: "center", gap: 11 },
  groupName: { fontSize: 15, fontWeight: "900" },
  groupMeta: { fontSize: 10, marginTop: 3 },
  groupDesc: { fontSize: 12, lineHeight: 19, marginTop: 12 },
  post: { borderWidth: 1, borderRadius: 21, padding: 14, marginBottom: 12 },
  postHead: { alignItems: "center", gap: 10 },
  authorLine: { alignItems: "center", gap: 4 },
  authorName: { fontSize: 13, fontWeight: "900" },
  authorMeta: { fontSize: 10, marginTop: 3 },
  visibility: { alignItems: "center", gap: 3, marginTop: 4 },
  visibilityText: { fontSize: 9 },
  pinBanner: {
    alignSelf: "flex-start",
    borderRadius: 99,
    paddingHorizontal: 8,
    paddingVertical: 5,
    gap: 4,
    alignItems: "center",
    marginTop: 11,
  },
  pinText: { fontSize: 9, fontWeight: "900" },
  postText: { fontSize: 14, lineHeight: 22, marginTop: 13 },
  postImage: {
    width: "100%",
    height: 240,
    borderRadius: 15,
    marginTop: 13,
    backgroundColor: "#E8EBF2",
  },
  actions: {
    minHeight: 46,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    gap: 10,
  },
  action: { alignItems: "center", gap: 4, minHeight: 32 },
  actionLabel: { fontSize: 9, fontWeight: "800" },
  bookmark: {
    marginStart: "auto",
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  comments: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 10,
    gap: 7,
  },
  comment: { borderRadius: 12, padding: 9 },
  commentAuthor: { fontSize: 10, fontWeight: "900" },
  commentText: { fontSize: 11, lineHeight: 16, marginTop: 2 },
  commentComposer: {
    borderWidth: 1,
    minHeight: 42,
    borderRadius: 13,
    padding: 4,
    alignItems: "center",
  },
  commentInput: { flex: 1, fontSize: 11, paddingHorizontal: 7 },
  commentSend: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  feedFooter: {
    minHeight: 54,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    marginTop: 2,
    paddingHorizontal: 14,
    flexDirection: "row-reverse",
  },
  footerText: { fontSize: 11, fontWeight: "800" },
  endCard: {
    backgroundColor: "#25265B",
    borderRadius: 22,
    padding: 15,
    gap: 11,
    marginTop: 4,
    flexDirection: "row-reverse",
    alignItems: "flex-start",
  },
  endIcon: {
    width: 42,
    height: 42,
    borderRadius: 15,
    backgroundColor: "rgba(189,239,225,0.14)",
    alignItems: "center",
    justifyContent: "center",
  },
  endTitle: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "900",
    textAlign: "right",
  },
  endText: {
    color: "#C9D0FF",
    fontSize: 10,
    lineHeight: 16,
    marginTop: 4,
    textAlign: "right",
  },
  endButton: {
    alignSelf: "flex-start",
    backgroundColor: "#BDEFE1",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginTop: 10,
  },
  endButtonText: { color: "#25265B", fontSize: 10, fontWeight: "900" },
});
