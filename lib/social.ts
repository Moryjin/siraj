import type {
  AppLanguage,
  PostVisibility,
  Profile,
  SocialComment,
  SocialPost,
  UserRole,
} from "@/lib/siraj-store";

export function createSocialPost({
  profile,
  language,
  draft,
  defaultVisibility,
  now,
}: {
  profile: Profile;
  language: AppLanguage;
  draft: Pick<SocialPost, "text" | "imageUri"> &
    Partial<Pick<SocialPost, "visibility" | "topics">>;
  defaultVisibility: PostVisibility;
  now: number;
}): SocialPost | null {
  const text = draft.text?.trim();
  if (!text && !draft.imageUri) return null;
  return {
    id: `post-${now}`,
    authorName: profile.name || "مستخدم سراج",
    authorHandle: profile.id
      ? `@${profile.id.replace(/^@/, "")}`
      : "@siraj-user",
    authorColor: "#D97706",
    createdAt: language === "ar" ? "الآن" : "now",
    createdAtMs: now,
    text: text || undefined,
    imageUri: draft.imageUri,
    visibility: draft.visibility ?? defaultVisibility,
    topics: draft.topics?.length ? draft.topics : ["community"],
    authorRole: profile.role,
    liked: false,
    saved: false,
    comments: [],
  };
}

export function createSocialComment({
  profile,
  language,
  text,
  now,
}: {
  profile: Profile;
  language: AppLanguage;
  text: string;
  now: number;
}): SocialComment | null {
  const cleanText = text.trim();
  if (!cleanText) return null;
  return {
    id: `comment-${now}`,
    author: profile.name || "مستخدم سراج",
    text: cleanText,
    createdAt: language === "ar" ? "الآن" : "now",
    mine: true,
    authorRole: profile.role,
  };
}

export function toggleSocialPostFlag(
  posts: SocialPost[],
  postId: string,
  flag: "liked" | "saved",
) {
  return posts.map((post) =>
    post.id === postId ? { ...post, [flag]: !post[flag] } : post,
  );
}

export function toggleSocialPostRepost(posts: SocialPost[], postId: string) {
  return posts.map((post) =>
    post.id === postId
      ? {
          ...post,
          reposted: !post.reposted,
          repostCount: Math.max(
            0,
            (post.repostCount ?? 0) + (post.reposted ? -1 : 1),
          ),
        }
      : post,
  );
}

export function appendSocialComment(
  posts: SocialPost[],
  postId: string,
  comment: SocialComment,
) {
  return posts.map((post) =>
    post.id === postId
      ? { ...post, comments: [...post.comments, comment] }
      : post,
  );
}

export function removeSocialComment(
  posts: SocialPost[],
  postId: string,
  commentId: string,
) {
  return posts.map((post) =>
    post.id === postId
      ? {
          ...post,
          comments: post.comments.filter((comment) => comment.id !== commentId),
        }
      : post,
  );
}

export function togglePinnedSocialPost(
  posts: SocialPost[],
  postId: string,
  maxPinned = 3,
) {
  const target = posts.find((post) => post.id === postId);
  if (!target || target.visibility !== "public") return null;
  if (target.pinned)
    return posts.map((post) =>
      post.id === postId ? { ...post, pinned: false } : post,
    );
  if (posts.filter((post) => post.pinned).length >= maxPinned) return null;
  return posts.map((post) =>
    post.id === postId ? { ...post, pinned: true } : post,
  );
}

const cleanHandle = (value: string) =>
  value.trim().toLowerCase().replace(/^@/, "");

export function canViewSocialPost(
  post: SocialPost,
  { profileId, friendHandles }: { profileId: string; friendHandles: string[] },
) {
  const mine = cleanHandle(post.authorHandle) === cleanHandle(profileId);
  const visibility = post.visibility ?? "public";
  if (visibility === "only_me") return mine;
  if (visibility === "friends")
    return (
      mine ||
      friendHandles.some(
        (item) => cleanHandle(item) === cleanHandle(post.authorHandle),
      )
    );
  return true;
}

export function rankSocialPosts({
  posts,
  interests,
  profileId,
  friendHandles,
}: {
  posts: SocialPost[];
  interests: string[];
  profileId: string;
  friendHandles: string[];
}) {
  const interestSet = new Set(interests.map((item) => item.toLowerCase()));
  return posts
    .filter((post) => canViewSocialPost(post, { profileId, friendHandles }))
    .map((post) => {
      const topics = post.topics ?? ["community"];
      const topicMatches = topics.filter((topic) =>
        interestSet.has(topic.toLowerCase()),
      ).length;
      const score =
        (post.pinned ? 1000 : 0) +
        (post.featured ? 100 : 0) +
        topicMatches * 24 +
        (post.saved ? 14 : 0) +
        (post.liked ? 9 : 0) +
        post.comments.length * 2 +
        (post.createdAtMs ?? 0) / 1_000_000_000_000;
      return { post, score };
    })
    .sort((left, right) => right.score - left.score)
    .map(({ post }) => post);
}

export function reinforceInterests(interests: string[], post: SocialPost) {
  return [...new Set([...(post.topics ?? ["community"]), ...interests])].slice(
    0,
    8,
  );
}

export const postVisibilityLabels: Record<
  PostVisibility,
  { label: string; icon: "public" | "people-outline" | "lock-outline" }
> = {
  public: { label: "الجميع داخل سراج", icon: "public" },
  friends: { label: "الأصدقاء فقط", icon: "people-outline" },
  only_me: { label: "أنا فقط", icon: "lock-outline" },
};

export const feedInterestOptions = [
  { id: "design", label: "تصميم" },
  { id: "technology", label: "تقنية" },
  { id: "community", label: "مجتمعات" },
  { id: "learning", label: "تعلّم" },
  { id: "creativity", label: "إبداع" },
] as const;

export function isOwner(role: UserRole) {
  return role === "owner";
}

export function isVerifiedAuthor(role?: UserRole) {
  return role === "owner";
}
