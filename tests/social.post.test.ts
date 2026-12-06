import { describe, expect, it } from "vitest";

import {
  appendSocialComment,
  canViewSocialPost,
  createSocialComment,
  createSocialPost,
  isVerifiedAuthor,
  rankSocialPosts,
  removeSocialComment,
  togglePinnedSocialPost,
  toggleSocialPostFlag,
  toggleSocialPostRepost,
} from "../lib/social";
import type { Profile } from "../lib/siraj-store";

const profile: Profile = {
  name: "سارة أحمد",
  id: "sara",
  email: "sara@example.com",
  created: true,
  level: 1,
  xp: 0,
  xpToNext: 100,
  role: "owner",
};

describe("منشورات سراج المحلية", () => {
  it("ينشئ منشوراً نصياً أو صورياً ويرفض المنشور الفارغ", () => {
    expect(
      createSocialPost({
        profile,
        language: "ar",
        draft: { text: "   " },
        defaultVisibility: "public",
        now: 10,
      }),
    ).toBeNull();
    const post = createSocialPost({
      profile,
      language: "ar",
      draft: {
        text: "  تجربة منشور  ",
        imageUri: "file://photo.jpg",
        visibility: "friends",
        topics: ["design"],
      },
      defaultVisibility: "public",
      now: 10,
    });
    expect(post).toMatchObject({
      id: "post-10",
      authorName: "سارة أحمد",
      authorHandle: "@sara",
      text: "تجربة منشور",
      imageUri: "file://photo.jpg",
      visibility: "friends",
      topics: ["design"],
      liked: false,
      saved: false,
    });
  });

  it("يبدل الإعجاب والحفظ ويضيف تعليقاً منظفاً للنص", () => {
    const post = createSocialPost({
      profile,
      language: "ar",
      draft: { text: "فكرة" },
      defaultVisibility: "public",
      now: 20,
    });
    if (!post) throw new Error("expected post");
    const liked = toggleSocialPostFlag([post], post.id, "liked");
    const saved = toggleSocialPostFlag(liked, post.id, "saved");
    const comment = createSocialComment({
      profile,
      language: "ar",
      text: "  تعليق مفيد  ",
      now: 21,
    });
    if (!comment) throw new Error("expected comment");
    const updated = appendSocialComment(saved, post.id, comment);
    expect(updated[0]).toMatchObject({
      liked: true,
      saved: true,
      comments: [{ text: "تعليق مفيد", mine: true, authorRole: "owner" }],
    });
    expect(
      createSocialComment({ profile, language: "ar", text: " ", now: 22 }),
    ).toBeNull();
  });

  it("يبدل إعادة النشر ويضبط العداد بلا قيم سالبة", () => {
    const post = createSocialPost({
      profile,
      language: "ar",
      draft: { text: "فكرة قابلة للمشاركة" },
      defaultVisibility: "public",
      now: 25,
    });
    if (!post) throw new Error("expected post");
    const reposted = toggleSocialPostRepost([post], post.id);
    expect(reposted[0]).toMatchObject({ reposted: true, repostCount: 1 });
    const restored = toggleSocialPostRepost(reposted, post.id);
    expect(restored[0]).toMatchObject({ reposted: false, repostCount: 0 });
  });

  it("يخفي المنشور الخاص ويرتّب المنشورات المطابقة لاهتمامات المستخدم أولاً", () => {
    const privatePost = createSocialPost({
      profile,
      language: "ar",
      draft: { text: "خاص", visibility: "only_me", topics: ["design"] },
      defaultVisibility: "public",
      now: 30,
    });
    const technologyPost = createSocialPost({
      profile: { ...profile, id: "lina" },
      language: "ar",
      draft: { text: "تقنية", visibility: "public", topics: ["technology"] },
      defaultVisibility: "public",
      now: 40,
    });
    const designPost = createSocialPost({
      profile: { ...profile, id: "omar" },
      language: "ar",
      draft: { text: "تصميم", visibility: "public", topics: ["design"] },
      defaultVisibility: "public",
      now: 35,
    });
    if (!privatePost || !technologyPost || !designPost)
      throw new Error("expected posts");
    expect(
      canViewSocialPost(privatePost, { profileId: "lina", friendHandles: [] }),
    ).toBe(false);
    expect(
      rankSocialPosts({
        posts: [technologyPost, privatePost, designPost],
        interests: ["design"],
        profileId: "sara",
        friendHandles: [],
      }).map((post) => post.id),
    ).toEqual([designPost.id, privatePost.id, technologyPost.id]);
  });

  it("يمنح شارة التوثيق لحساب المالك فقط", () => {
    expect(isVerifiedAuthor("owner")).toBe(true);
    expect(isVerifiedAuthor("member")).toBe(false);
    expect(isVerifiedAuthor()).toBe(false);
  });

  it("يثبّت المنشور العام فقط في أعلى الموجز ويحترم حد التثبيت", () => {
    const first = createSocialPost({
      profile,
      language: "ar",
      draft: { text: "الأول", visibility: "public" },
      defaultVisibility: "public",
      now: 60,
    });
    const second = createSocialPost({
      profile: { ...profile, id: "lina", role: "member" },
      language: "ar",
      draft: { text: "الثاني", visibility: "public" },
      defaultVisibility: "public",
      now: 80,
    });
    const privatePost = createSocialPost({
      profile,
      language: "ar",
      draft: { text: "خاص", visibility: "only_me" },
      defaultVisibility: "public",
      now: 90,
    });
    if (!first || !second || !privatePost) throw new Error("expected posts");
    const pinned = togglePinnedSocialPost(
      [first, second, privatePost],
      first.id,
    );
    if (!pinned) throw new Error("expected pinned posts");
    expect(
      rankSocialPosts({
        posts: pinned,
        interests: [],
        profileId: "sara",
        friendHandles: [],
      })[0].id,
    ).toBe(first.id);
    expect(
      togglePinnedSocialPost(pinned, first.id)?.find(
        (post) => post.id === first.id,
      )?.pinned,
    ).toBe(false);
    expect(togglePinnedSocialPost(pinned, privatePost.id)).toBeNull();
    expect(togglePinnedSocialPost(pinned, second.id, 1)).toBeNull();
  });

  it("يحذف تعليقاً محدداً دون المساس بالتعليقات الأخرى", () => {
    const post = createSocialPost({
      profile,
      language: "ar",
      draft: { text: "فكرة" },
      defaultVisibility: "public",
      now: 100,
    });
    const firstComment = createSocialComment({
      profile,
      language: "ar",
      text: "الأول",
      now: 101,
    });
    const secondComment = createSocialComment({
      profile,
      language: "ar",
      text: "الثاني",
      now: 102,
    });
    if (!post || !firstComment || !secondComment)
      throw new Error("expected post and comments");
    const withComments = appendSocialComment(
      appendSocialComment([post], post.id, firstComment),
      post.id,
      secondComment,
    );
    expect(
      removeSocialComment(
        withComments,
        post.id,
        firstComment.id,
      )[0].comments.map((comment) => comment.id),
    ).toEqual([secondComment.id]);
  });
});
