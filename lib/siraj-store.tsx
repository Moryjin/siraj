import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  type PropsWithChildren,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  nextMessageExpiry,
  pruneExpiredMessages,
  toggleReaction,
} from "@/lib/chat-tools";
import { getSirajPalette, type SirajPalette } from "@/lib/design-tokens";
import { wipeSirajLocalArtifacts } from "@/lib/emergency-wipe";
import { canChangeId, canChangeName } from "@/lib/profile-change-limits";
import { createChatCoreBinding } from "@/lib/siraj-core-bridge";
import {
  appendSocialComment,
  createSocialComment,
  createSocialPost,
  reinforceInterests,
  removeSocialComment,
  togglePinnedSocialPost,
  toggleSocialPostFlag,
  toggleSocialPostRepost,
} from "@/lib/social";
import { createEmptySirajState, starterState, STORAGE_KEY } from "@/lib/store/defaults";
import { copy, languageOptions } from "@/lib/store/i18n";
import {
  applyBlockHandle,
  applyDeleteChat,
  applySafetyReport,
  applySendMessage,
  applySetChatHidden,
  applyUnblockHandle,
  applyUpsertCloudChat,
  applyUpsertRemoteMessage,
  computeTotalUnread,
  ensureSelfNotesChat,
  normalizeHandle,
  purgeLegacyDemoData,
} from "@/lib/store/reducers";
import type {
  ActiveCall,
  AppLanguage,
  AppTheme,
  BrowserFavorite,
  BrowserHistoryEntry,
  CallKind,
  CallLog,
  CallStatus,
  Chat,
  ChatMessage,
  Group,
  MediaMessage,
  PostVisibility,
  Profile,
  SafetyReport,
  ScheduledMessage,
  ScheduledPost,
  SirajState,
  SocialComment,
  SocialPost,
  SocialStatus,
  UserRole,
  VideoQualityPreference,
} from "@/lib/store/types";

export { languageOptions };
export type {
  ActiveCall,
  AppLanguage,
  AppTheme,
  BrowserFavorite,
  BrowserHistoryEntry,
  CallKind,
  CallLog,
  CallStatus,
  Chat,
  ChatMessage,
  Group,
  MediaMessage,
  PostVisibility,
  Profile,
  SafetyReport,
  ScheduledMessage,
  ScheduledPost,
  SirajState,
  SocialComment,
  SocialPost,
  SocialStatus,
  UserRole,
  VideoQualityPreference,
};

type SirajContextValue = {
  state: SirajState;
  hydrated: boolean;
  isDark: boolean;
  isRTL: boolean;
  t: (key: keyof typeof copy.ar) => string;
  setProfile: (profile: Partial<Profile>) => void;
  setLanguage: (language: AppLanguage) => void;
  setTheme: (theme: AppTheme) => void;
  setVideoQuality: (quality: VideoQualityPreference) => void;
  setPreference: (
    key:
      | "notificationsEnabled"
      | "readReceipts"
      | "autoCompressImages"
      | "reduceMotion"
      | "compactLayout",
    value: boolean,
  ) => void;
  setDefaultPostVisibility: (visibility: PostVisibility) => void;
  setFeedInterests: (interests: string[]) => void;
  addFriend: (handle: string) => Chat | null;
  openSelfNotes: () => Chat;
  deleteChat: (chatId: string) => void;
  setChatHidden: (chatId: string, hidden: boolean) => void;
  blockHandle: (handle: string) => boolean;
  unblockHandle: (handle: string) => void;
  submitSafetyReport: (targetHandle: string, reason: string) => boolean;
  restoreStateSnapshot: (snapshot: SirajState) => void;
  sendMessage: (
    chatId: string,
    message: Omit<ChatMessage, "id" | "sender" | "createdAt" | "status" | "expiresAt">,
  ) => void;
  upsertCloudChat: (incoming: {
    id: string;
    name: string;
    handle: string;
    verified?: boolean;
    lastMessage?: string;
    updatedAt?: string;
  }) => void;
  upsertRemoteMessage: (
    chatId: string,
    message: ChatMessage,
    fallbackChat?: Partial<Pick<Chat, "name" | "handle" | "avatarColor">>,
  ) => void;
  toggleMessageReaction: (chatId: string, messageId: string, emoji: string) => void;
  toggleMessageSaved: (chatId: string, messageId: string) => void;
  toggleMessagePinned: (chatId: string, messageId: string) => void;
  setChatMuted: (chatId: string, muted: boolean) => void;
  markChatUnread: (chatId: string) => void;
  markChatRead: (chatId: string) => void;
  setChatDisappearingSeconds: (chatId: string, seconds?: number) => void;
  scheduleMessage: (
    chatId: string,
    draft: Omit<ScheduledMessage, "id" | "chatId" | "scheduledAt">,
    scheduledAt: number,
  ) => boolean;
  schedulePost: (
    draft: Omit<ScheduledPost, "id" | "scheduledAt">,
    scheduledAt: number,
  ) => boolean;
  cancelScheduledItem: (kind: "post" | "message", id: string) => void;
  startCall: (chatId: string, kind: CallKind) => void;
  setActiveCallStatus: (status: CallStatus) => void;
  endActiveCall: (outcome?: CallLog["outcome"]) => void;
  recordBrowserVisit: (entry: Pick<BrowserHistoryEntry, "url" | "title">) => void;
  toggleBrowserFavorite: (entry: Pick<BrowserFavorite, "url" | "title">) => void;
  clearBrowserHistory: () => void;
  createGroup: (
    name: string,
    description: string,
    joinPolicy: Group["joinPolicy"],
  ) => Group | null;
  addPost: (
    draft: Pick<SocialPost, "text" | "imageUri"> &
      Partial<Pick<SocialPost, "visibility" | "topics">>,
  ) => SocialPost | null;
  addStatus: (draft: Pick<SocialStatus, "text" | "imageUri">) => SocialStatus | null;
  togglePostLike: (postId: string) => void;
  togglePostSaved: (postId: string) => void;
  togglePostRepost: (postId: string) => void;
  addPostComment: (postId: string, text: string) => void;
  deletePost: (postId: string) => boolean;
  deletePostComment: (postId: string, commentId: string) => boolean;
  togglePostFeatured: (postId: string) => boolean;
  togglePostPinned: (postId: string) => boolean;
  setFloatingChat: (chatId?: string) => void;
  wipeLocalData: () => Promise<void>;
};

const SirajContext = createContext<SirajContextValue | null>(null);

export function SirajProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<SirajState>(starterState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => {
        if (!stored) return;
        const parsed = purgeLegacyDemoData(
          JSON.parse(stored) as Partial<SirajState>,
        );
        setState((previous) => ({
          ...previous,
          ...parsed,
          profile: { ...previous.profile, ...parsed.profile },
          chats: Array.isArray(parsed.chats)
            ? pruneExpiredMessages(
                parsed.chats.map((chat) => ({
                  ...chat,
                  messages: chat.messages.map((message) => ({
                    ...message,
                    reactions: message.reactions ?? [],
                  })),
                })),
                Date.now(),
              ).chats
            : previous.chats,
          groups: Array.isArray(parsed.groups) ? parsed.groups : previous.groups,
          posts: Array.isArray(parsed.posts)
            ? parsed.posts.map((post) => ({
                ...post,
                visibility: post.visibility ?? "public",
                topics: post.topics?.length ? post.topics : ["community"],
                createdAtMs: post.createdAtMs ?? 0,
                authorRole: post.authorRole ?? "member",
              }))
            : previous.posts,
          statuses:
            parsed.statuses?.filter((status) => status.expiresAtMs > Date.now()) ??
            previous.statuses,
          blockedHandles: Array.isArray(parsed.blockedHandles)
            ? parsed.blockedHandles
            : previous.blockedHandles,
          reports: Array.isArray(parsed.reports)
            ? parsed.reports
            : previous.reports,
          defaultPostVisibility:
            parsed.defaultPostVisibility ?? previous.defaultPostVisibility,
          feedInterests: parsed.feedInterests?.length
            ? parsed.feedInterests
            : previous.feedInterests,
          scheduledPosts:
            parsed.scheduledPosts?.filter((item) => item.scheduledAt > Date.now()) ?? [],
          scheduledMessages:
            parsed.scheduledMessages?.filter((item) => item.scheduledAt > Date.now()) ?? [],
          callLogs: parsed.callLogs ?? previous.callLogs,
          browserHistory: parsed.browserHistory?.slice(0, 50) ?? previous.browserHistory,
          browserFavorites: parsed.browserFavorites?.slice(0, 30) ?? previous.browserFavorites,
          videoQuality: parsed.videoQuality ?? previous.videoQuality,
          activeCall: undefined,
        }));
      })
      .catch(() => undefined)
      .finally(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (hydrated) {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => undefined);
    }
  }, [hydrated, state]);

  useEffect(() => {
    if (!hydrated) return;
    const releaseDueItems = () =>
      setState((previous) => {
        const now = Date.now();
        const pruned = pruneExpiredMessages(previous.chats, now);
        const duePosts = previous.scheduledPosts.filter((item) => item.scheduledAt <= now);
        const dueMessages = previous.scheduledMessages.filter((item) => item.scheduledAt <= now);
        if (!pruned.changed && !duePosts.length && !dueMessages.length) return previous;

        const releasedPosts = duePosts
          .map((item) =>
            createSocialPost({
              profile: previous.profile,
              language: previous.language,
              draft: item,
              defaultVisibility: previous.defaultPostVisibility,
              now,
            }),
          )
          .filter((item): item is SocialPost => Boolean(item));

        const chats = pruned.chats.map((chat) => {
          const messages = dueMessages
            .filter((item) => item.chatId === chat.id)
            .map((item) => {
              const expiresAt = nextMessageExpiry(now, chat.disappearingSeconds);
              return {
                id: `message-${item.id}`,
                sender: "me" as const,
                text: item.text,
                media: item.media,
                replyTo: item.replyTo,
                createdAt: "الآن",
                status: "sent" as const,
                reactions: [],
                expiresAt,
                core: createChatCoreBinding({
                  chatId: chat.id,
                  senderIdentityId: previous.profile.id,
                  mediaType: item.media?.type,
                  text: item.text,
                  expiresAtMs: expiresAt,
                }),
              };
            });
          return messages.length
            ? {
                ...chat,
                messages: [...chat.messages, ...messages],
                lastMessage: messages.at(-1)?.text ?? "وسائط",
                updatedAt: "الآن",
                unread: 0,
              }
            : chat;
        });

        return {
          ...previous,
          posts: [...releasedPosts, ...previous.posts],
          chats,
          scheduledPosts: previous.scheduledPosts.filter((item) => item.scheduledAt > now),
          scheduledMessages: previous.scheduledMessages.filter((item) => item.scheduledAt > now),
        };
      });

    releaseDueItems();
    const timer = setInterval(releaseDueItems, 30_000);
    return () => clearInterval(timer);
  }, [hydrated]);

  const value = useMemo<SirajContextValue>(() => {
    const setProfile = (profile: Partial<Profile>) => {
      setState((previous) => {
        const now = Date.now();
        const nextProfile: Profile = { ...previous.profile, ...profile };
        if (profile.name !== undefined && profile.name !== previous.profile.name) {
          if (!canChangeName(previous.profile, now)) nextProfile.name = previous.profile.name;
          else nextProfile.nameChangedAt = now;
        }
        if (profile.id !== undefined && profile.id !== previous.profile.id) {
          if (!canChangeId(previous.profile, now)) nextProfile.id = previous.profile.id;
          else nextProfile.idChangedAt = now;
        }
        return { ...previous, profile: nextProfile };
      });
    };

    const setLanguage = (language: AppLanguage) =>
      setState((previous) => ({ ...previous, language }));
    const setTheme = (theme: AppTheme) => setState((previous) => ({ ...previous, theme }));
    const setVideoQuality = (videoQuality: VideoQualityPreference) =>
      setState((previous) => ({ ...previous, videoQuality }));
    const setPreference = (
      key:
        | "notificationsEnabled"
        | "readReceipts"
        | "autoCompressImages"
        | "reduceMotion"
        | "compactLayout",
      preference: boolean,
    ) => setState((previous) => ({ ...previous, [key]: preference }));
    const setDefaultPostVisibility = (defaultPostVisibility: PostVisibility) =>
      setState((previous) => ({ ...previous, defaultPostVisibility }));
    const setFeedInterests = (feedInterests: string[]) =>
      setState((previous) => ({
        ...previous,
        feedInterests: [...new Set(feedInterests)].slice(0, 8),
      }));

    const addFriend = (rawHandle: string) => {
      const handle = rawHandle.trim().replace(/^@?/, "@").toLowerCase();
      if (handle.length < 3) return null;
      const existing = state.chats.find((chat) => chat.handle.toLowerCase() === handle);
      if (existing) return existing;
      const displayName = handle
        .slice(1)
        .replace(/[._-]/g, " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
      const chat: Chat = {
        id: `friend-${Date.now()}`,
        name: displayName,
        handle,
        avatarColor: "#0F766E",
        lastMessage:
          state.language === "ar" ? "أصبح صديقك على سراج" : "You are now connected on Siraj",
        updatedAt: state.language === "ar" ? "الآن" : "now",
        unread: 0,
        messages: [],
      };
      setState((previous) => ({ ...previous, chats: [chat, ...previous.chats] }));
      return chat;
    };

    const openSelfNotes = () => {
      const ensured = ensureSelfNotesChat(state);
      setState((previous) => ensureSelfNotesChat(previous).state);
      return ensured.chat;
    };

    const deleteChat = (chatId: string) =>
      setState((previous) => applyDeleteChat(previous, chatId));

    const setChatHidden = (chatId: string, hidden: boolean) =>
      setState((previous) => applySetChatHidden(previous, chatId, hidden));

    const blockHandle = (rawHandle: string) => {
      const normalized = normalizeHandle(rawHandle);
      if (normalized.length < 3) return false;
      setState((previous) => applyBlockHandle(previous, normalized));
      return true;
    };

    const unblockHandle = (rawHandle: string) =>
      setState((previous) => applyUnblockHandle(previous, rawHandle));

    const submitSafetyReport = (targetHandle: string, reason: string) => {
      const normalized = normalizeHandle(targetHandle);
      if (normalized.length < 3 || reason.trim().length < 3) return false;
      setState((previous) => applySafetyReport(previous, normalized, reason, Date.now()));
      return true;
    };

    const restoreStateSnapshot = (snapshot: SirajState) => {
      const cleaned = purgeLegacyDemoData(snapshot);
      setState({
        ...starterState,
        ...cleaned,
        profile: { ...starterState.profile, ...cleaned.profile },
        blockedHandles: cleaned.blockedHandles ?? [],
        reports: cleaned.reports ?? [],
        activeCall: undefined,
      });
    };

    const sendMessage: SirajContextValue["sendMessage"] = (chatId, draft) => {
      setState((previous) => applySendMessage(previous, chatId, draft, Date.now()));
    };

    const upsertCloudChat: SirajContextValue["upsertCloudChat"] = (incoming) => {
      setState((previous) => applyUpsertCloudChat(previous, incoming));
    };

    const upsertRemoteMessage: SirajContextValue["upsertRemoteMessage"] = (
      chatId,
      message,
      fallbackChat,
    ) => {
      setState((previous) =>
        applyUpsertRemoteMessage(previous, chatId, message, fallbackChat),
      );
    };

    const updateMessage = (
      chatId: string,
      messageId: string,
      update: (message: ChatMessage) => ChatMessage,
    ) =>
      setState((previous) => ({
        ...previous,
        chats: previous.chats.map((chat) =>
          chat.id === chatId
            ? {
                ...chat,
                messages: chat.messages.map((message) =>
                  message.id === messageId ? update(message) : message,
                ),
              }
            : chat,
        ),
      }));

    const toggleMessageReaction = (chatId: string, messageId: string, emoji: string) =>
      updateMessage(chatId, messageId, (message) => ({
        ...message,
        reactions: toggleReaction(message.reactions, emoji),
      }));
    const toggleMessageSaved = (chatId: string, messageId: string) =>
      updateMessage(chatId, messageId, (message) => ({ ...message, saved: !message.saved }));
    const toggleMessagePinned = (chatId: string, messageId: string) =>
      updateMessage(chatId, messageId, (message) => ({ ...message, pinned: !message.pinned }));
    const setChatMuted = (chatId: string, muted: boolean) =>
      setState((previous) => ({
        ...previous,
        chats: previous.chats.map((chat) => (chat.id === chatId ? { ...chat, muted } : chat)),
      }));
    const markChatUnread = (chatId: string) =>
      setState((previous) => ({
        ...previous,
        chats: previous.chats.map((chat) =>
          chat.id === chatId ? { ...chat, unread: Math.max(chat.unread, 1) } : chat,
        ),
      }));
    const markChatRead = (chatId: string) =>
      setState((previous) => ({
        ...previous,
        chats: previous.chats.map((chat) => (chat.id === chatId ? { ...chat, unread: 0 } : chat)),
      }));
    const setChatDisappearingSeconds = (chatId: string, disappearingSeconds?: number) =>
      setState((previous) => ({
        ...previous,
        chats: previous.chats.map((chat) =>
          chat.id === chatId ? { ...chat, disappearingSeconds } : chat,
        ),
      }));

    const scheduleMessage: SirajContextValue["scheduleMessage"] = (
      chatId,
      draft,
      scheduledAt,
    ) => {
      if ((!draft.text?.trim() && !draft.media) || scheduledAt <= Date.now()) return false;
      setState((previous) => ({
        ...previous,
        scheduledMessages: [
          ...previous.scheduledMessages,
          {
            ...draft,
            text: draft.text?.trim(),
            id: `scheduled-message-${Date.now()}`,
            chatId,
            scheduledAt,
          },
        ].sort((left, right) => left.scheduledAt - right.scheduledAt),
      }));
      return true;
    };

    const schedulePost: SirajContextValue["schedulePost"] = (draft, scheduledAt) => {
      if ((!draft.text?.trim() && !draft.imageUri) || scheduledAt <= Date.now()) return false;
      setState((previous) => ({
        ...previous,
        scheduledPosts: [
          ...previous.scheduledPosts,
          { ...draft, text: draft.text?.trim(), id: `scheduled-post-${Date.now()}`, scheduledAt },
        ].sort((left, right) => left.scheduledAt - right.scheduledAt),
      }));
      return true;
    };

    const cancelScheduledItem = (kind: "post" | "message", id: string) =>
      setState((previous) =>
        kind === "post"
          ? { ...previous, scheduledPosts: previous.scheduledPosts.filter((item) => item.id !== id) }
          : {
              ...previous,
              scheduledMessages: previous.scheduledMessages.filter((item) => item.id !== id),
            },
      );

    const startCall = (chatId: string, kind: CallKind) =>
      setState((previous) => ({
        ...previous,
        activeCall: { chatId, kind, startedAtMs: Date.now(), status: "connecting" },
      }));
    const setActiveCallStatus = (status: CallStatus) =>
      setState((previous) =>
        previous.activeCall
          ? { ...previous, activeCall: { ...previous.activeCall, status } }
          : previous,
      );
    const endActiveCall = (outcome: CallLog["outcome"] = "completed") =>
      setState((previous) => {
        if (!previous.activeCall) return previous;
        const durationSeconds = Math.max(
          0,
          Math.floor((Date.now() - previous.activeCall.startedAtMs) / 1000),
        );
        const callLog: CallLog = {
          id: `call-${Date.now()}`,
          chatId: previous.activeCall.chatId,
          kind: previous.activeCall.kind,
          startedAtMs: previous.activeCall.startedAtMs,
          durationSeconds,
          outcome,
        };
        const kindLabel = callLog.kind === "video" ? "مكالمة فيديو" : "مكالمة صوتية";
        const durationLabel = `${Math.floor(durationSeconds / 60)}:${(durationSeconds % 60).toString().padStart(2, "0")}`;
        const text =
          outcome === "completed" ? `${kindLabel} انتهت · ${durationLabel}` : `${kindLabel} أُلغيت`;
        const chats = previous.chats.map((chat) =>
          chat.id === callLog.chatId
            ? {
                ...chat,
                messages: [
                  ...chat.messages,
                  {
                    id: `call-message-${callLog.id}`,
                    sender: "me" as const,
                    text,
                    createdAt: "الآن",
                    status: "sent" as const,
                    reactions: [],
                  },
                ],
                lastMessage: text,
                updatedAt: "الآن",
              }
            : chat,
        );
        return {
          ...previous,
          chats,
          activeCall: undefined,
          callLogs: [callLog, ...previous.callLogs].slice(0, 50),
        };
      });

    const createGroup: SirajContextValue["createGroup"] = (name, description, joinPolicy) => {
      const trimmedName = name.trim();
      if (trimmedName.length < 3) return null;
      const group: Group = {
        id: `group-${Date.now()}`,
        name: trimmedName,
        description: description.trim() || "مجتمع جديد على سراج",
        memberCount: 1,
        memberLimit: 1000,
        role: "owner",
        color: "#D97706",
        joinPolicy,
      };
      setState((previous) => ({ ...previous, groups: [group, ...previous.groups] }));
      return group;
    };

    const addPost: SirajContextValue["addPost"] = (draft) => {
      const post = createSocialPost({
        profile: state.profile,
        language: state.language,
        draft,
        defaultVisibility: state.defaultPostVisibility,
        now: Date.now(),
      });
      if (!post) return null;
      setState((previous) => ({ ...previous, posts: [post, ...previous.posts] }));
      return post;
    };

    const addStatus: SirajContextValue["addStatus"] = (draft) => {
      const text = draft.text?.trim();
      if (!text && !draft.imageUri) return null;
      const now = Date.now();
      const status: SocialStatus = {
        id: `status-${now}`,
        authorName: state.profile.name || "مستخدم سراج",
        authorColor: "#D97706",
        authorRole: state.profile.role,
        text: text || undefined,
        imageUri: draft.imageUri,
        createdAtMs: now,
        expiresAtMs: now + 24 * 60 * 60 * 1000,
      };
      setState((previous) => ({
        ...previous,
        statuses: [status, ...previous.statuses.filter((item) => item.expiresAtMs > now)],
      }));
      return status;
    };

    const togglePostLike = (postId: string) =>
      setState((previous) => {
        const post = previous.posts.find((item) => item.id === postId);
        return {
          ...previous,
          posts: toggleSocialPostFlag(previous.posts, postId, "liked"),
          feedInterests: post
            ? reinforceInterests(previous.feedInterests, post)
            : previous.feedInterests,
        };
      });

    const togglePostSaved = (postId: string) =>
      setState((previous) => {
        const post = previous.posts.find((item) => item.id === postId);
        return {
          ...previous,
          posts: toggleSocialPostFlag(previous.posts, postId, "saved"),
          feedInterests: post
            ? reinforceInterests(previous.feedInterests, post)
            : previous.feedInterests,
        };
      });

    const togglePostRepost = (postId: string) =>
      setState((previous) => {
        const post = previous.posts.find((item) => item.id === postId);
        return {
          ...previous,
          posts: toggleSocialPostRepost(previous.posts, postId),
          feedInterests: post
            ? reinforceInterests(previous.feedInterests, post)
            : previous.feedInterests,
        };
      });

    const addPostComment = (postId: string, rawText: string) => {
      const comment = createSocialComment({
        profile: state.profile,
        language: state.language,
        text: rawText,
        now: Date.now(),
      });
      if (!comment) return;
      setState((previous) => ({
        ...previous,
        posts: appendSocialComment(previous.posts, postId, comment),
      }));
    };

    const deletePost = (postId: string) => {
      if (state.profile.role !== "owner") return false;
      setState((previous) => ({
        ...previous,
        posts: previous.posts.filter((post) => post.id !== postId),
      }));
      return true;
    };

    const deletePostComment = (postId: string, commentId: string) => {
      if (state.profile.role !== "owner") return false;
      setState((previous) => ({
        ...previous,
        posts: removeSocialComment(previous.posts, postId, commentId),
      }));
      return true;
    };

    const togglePostFeatured = (postId: string) => {
      if (state.profile.role !== "owner") return false;
      setState((previous) => ({
        ...previous,
        posts: previous.posts.map((post) =>
          post.id === postId ? { ...post, featured: !post.featured } : post,
        ),
      }));
      return true;
    };

    const togglePostPinned = (postId: string) => {
      if (state.profile.role !== "owner") return false;
      const nextPosts = togglePinnedSocialPost(state.posts, postId);
      if (!nextPosts) return false;
      setState((previous) => ({
        ...previous,
        posts: togglePinnedSocialPost(previous.posts, postId) ?? previous.posts,
      }));
      return true;
    };

    const setFloatingChat = (floatingChatId?: string) =>
      setState((previous) => ({ ...previous, floatingChatId }));

    const recordBrowserVisit = (entry: Pick<BrowserHistoryEntry, "url" | "title">) =>
      setState((previous) => ({
        ...previous,
        browserHistory: [
          { ...entry, visitedAtMs: Date.now() },
          ...previous.browserHistory.filter((item) => item.url !== entry.url),
        ].slice(0, 50),
      }));

    const toggleBrowserFavorite = (entry: Pick<BrowserFavorite, "url" | "title">) =>
      setState((previous) => {
        const exists = previous.browserFavorites.some((item) => item.url === entry.url);
        return {
          ...previous,
          browserFavorites: exists
            ? previous.browserFavorites.filter((item) => item.url !== entry.url)
            : [{ ...entry, addedAtMs: Date.now() }, ...previous.browserFavorites].slice(0, 30),
        };
      });

    const clearBrowserHistory = () =>
      setState((previous) => ({ ...previous, browserHistory: [] }));

    const wipeLocalData = async () => {
      await wipeSirajLocalArtifacts();
      setState(createEmptySirajState());
    };

    return {
      state,
      hydrated,
      isDark: state.theme !== "light",
      isRTL: state.language === "ar",
      t: (key) => copy[state.language][key],
      setProfile,
      setLanguage,
      setTheme,
      setVideoQuality,
      setPreference,
      setDefaultPostVisibility,
      setFeedInterests,
      addFriend,
      openSelfNotes,
      deleteChat,
      setChatHidden,
      blockHandle,
      unblockHandle,
      submitSafetyReport,
      restoreStateSnapshot,
      sendMessage,
      upsertCloudChat,
      upsertRemoteMessage,
      toggleMessageReaction,
      toggleMessageSaved,
      toggleMessagePinned,
      setChatMuted,
      markChatUnread,
      markChatRead,
      setChatDisappearingSeconds,
      scheduleMessage,
      schedulePost,
      cancelScheduledItem,
      startCall,
      setActiveCallStatus,
      endActiveCall,
      recordBrowserVisit,
      toggleBrowserFavorite,
      clearBrowserHistory,
      createGroup,
      addPost,
      addStatus,
      togglePostLike,
      togglePostSaved,
      togglePostRepost,
      addPostComment,
      deletePost,
      deletePostComment,
      togglePostFeatured,
      togglePostPinned,
      setFloatingChat,
      wipeLocalData,
    };
  }, [hydrated, state]);

  return <SirajContext.Provider value={value}>{children}</SirajContext.Provider>;
}

export function useSiraj() {
  const context = useContext(SirajContext);
  if (!context) throw new Error("useSiraj must be used inside SirajProvider");
  return context;
}

export function useSirajColors(): SirajPalette {
  const { state } = useSiraj();
  return getSirajPalette(state.theme);
}

export function useSirajUnreadCount(): number {
  const { state } = useSiraj();
  return useMemo(() => computeTotalUnread(state.chats), [state.chats]);
}
