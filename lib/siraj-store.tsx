import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  PropsWithChildren,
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
import type { CoreMessageBinding } from "@/siraj-core/src";

export type AppLanguage = "ar" | "en" | "fr" | "tr" | "es";
export type AppTheme = "light" | "dark" | "amoled";
export type UserRole = "owner" | "member";
export type PostVisibility = "public" | "friends" | "only_me";

export type Profile = {
  name: string;
  id: string;
  email: string;
  avatarUri?: string;
  created: boolean;
  nameChangedAt?: number;
  idChangedAt?: number;
  level: number;
  xp: number;
  xpToNext: number;
  role: UserRole;
};

export type MediaMessage = {
  uri: string;
  type: "image" | "video" | "audio";
  name?: string;
  quality?: string;
};

export type ChatMessage = {
  id: string;
  sender: "me" | "them";
  text?: string;
  createdAt: string;
  status?: "sent" | "read";
  media?: MediaMessage;
  replyTo?: { id: string; text: string; sender: "me" | "them" };
  reactions?: string[];
  saved?: boolean;
  pinned?: boolean;
  expiresAt?: number;
  /** Versioned, content-free message metadata from Siraj Core. */
  core?: CoreMessageBinding;
};

export type Chat = {
  id: string;
  name: string;
  handle: string;
  avatarColor: string;
  lastMessage: string;
  updatedAt: string;
  unread: number;
  hidden?: boolean;
  verified?: boolean;
  muted?: boolean;
  disappearingSeconds?: number;
  messages: ChatMessage[];
};

export type Group = {
  id: string;
  name: string;
  description: string;
  memberCount: number;
  memberLimit: number;
  role: "owner" | "admin" | "member";
  color: string;
  joinPolicy: "open" | "approval";
};

export type SocialComment = {
  id: string;
  author: string;
  text: string;
  createdAt: string;
  mine?: boolean;
  authorRole?: UserRole;
};

export type SocialPost = {
  id: string;
  authorName: string;
  authorHandle: string;
  authorColor: string;
  createdAt: string;
  createdAtMs: number;
  text?: string;
  imageUri?: string;
  visibility: PostVisibility;
  topics: string[];
  authorRole: UserRole;
  featured?: boolean;
  pinned?: boolean;
  liked: boolean;
  saved: boolean;
  reposted?: boolean;
  repostCount?: number;
  comments: SocialComment[];
};

export type SocialStatus = {
  id: string;
  authorName: string;
  authorColor: string;
  authorRole: UserRole;
  text?: string;
  imageUri?: string;
  createdAtMs: number;
  expiresAtMs: number;
};

export type ScheduledPost = {
  id: string;
  scheduledAt: number;
  text?: string;
  imageUri?: string;
  visibility: PostVisibility;
  topics: string[];
};

export type ScheduledMessage = {
  id: string;
  chatId: string;
  scheduledAt: number;
  text?: string;
  media?: MediaMessage;
  replyTo?: ChatMessage["replyTo"];
};

export type CallKind = "audio" | "video";
export type CallStatus = "connecting" | "active";
export type CallLog = {
  id: string;
  chatId: string;
  kind: CallKind;
  startedAtMs: number;
  durationSeconds: number;
  outcome: "completed" | "cancelled";
};
export type ActiveCall = {
  chatId: string;
  kind: CallKind;
  startedAtMs: number;
  status: CallStatus;
};
export type BrowserHistoryEntry = {
  url: string;
  title: string;
  visitedAtMs: number;
};
export type BrowserFavorite = { url: string; title: string; addedAtMs: number };
export type VideoQualityPreference = "auto" | "data-saver" | "high";

type SirajState = {
  profile: Profile;
  language: AppLanguage;
  theme: AppTheme;
  chats: Chat[];
  groups: Group[];
  posts: SocialPost[];
  statuses: SocialStatus[];
  scheduledPosts: ScheduledPost[];
  scheduledMessages: ScheduledMessage[];
  callLogs: CallLog[];
  browserHistory: BrowserHistoryEntry[];
  browserFavorites: BrowserFavorite[];
  videoQuality: VideoQualityPreference;
  activeCall?: ActiveCall;
  floatingChatId?: string;
  defaultPostVisibility: PostVisibility;
  feedInterests: string[];
  notificationsEnabled: boolean;
  readReceipts: boolean;
  autoCompressImages: boolean;
  reduceMotion: boolean;
  compactLayout: boolean;
};

const STORAGE_KEY = "siraj.local.state.v1";

const starterState: SirajState = {
  profile: {
    name: "",
    id: "",
    email: "",
    created: false,
    level: 4,
    xp: 340,
    xpToNext: 500,
    role: "owner",
  },
  language: "ar",
  theme: "light",
  notificationsEnabled: true,
  readReceipts: true,
  autoCompressImages: true,
  reduceMotion: false,
  compactLayout: false,
  videoQuality: "auto",
  browserHistory: [],
  browserFavorites: [],
  defaultPostVisibility: "public",
  feedInterests: ["design", "technology", "community"],
  chats: [
    {
      id: "lina",
      name: "لينا الحربي",
      handle: "@lina",
      avatarColor: "#F1A6B3",
      lastMessage: "وصلت الصورة، تصميمها جميل جداً",
      updatedAt: "10:42",
      unread: 2,
      verified: true,
      messages: [
        {
          id: "l1",
          sender: "them",
          text: "مرحباً، كيف تسير الواجهة الجديدة؟",
          createdAt: "10:37",
          status: "read",
        },
        {
          id: "l2",
          sender: "me",
          text: "تتقدم بشكل ممتاز، أراجع تفاصيل الخصوصية الآن.",
          createdAt: "10:39",
          status: "read",
        },
        {
          id: "l3",
          sender: "them",
          text: "وصلت الصورة، تصميمها جميل جداً",
          createdAt: "10:42",
          status: "read",
        },
      ],
    },
    {
      id: "omar",
      name: "عمر ناصر",
      handle: "@omar",
      avatarColor: "#8DA9E8",
      lastMessage: "سنفتح المجموعة مساءً",
      updatedAt: "09:18",
      unread: 0,
      messages: [
        {
          id: "o1",
          sender: "them",
          text: "سنفتح المجموعة مساءً",
          createdAt: "09:18",
          status: "read",
        },
      ],
    },
    {
      id: "vault",
      name: "مساحة خاصة",
      handle: "@private",
      avatarColor: "#5B5CE2",
      lastMessage: "هذه المحادثة مخفية داخل القفل",
      updatedAt: "أمس",
      unread: 0,
      hidden: true,
      messages: [
        {
          id: "v1",
          sender: "them",
          text: "هذه المحادثة مخفية داخل القفل",
          createdAt: "أمس",
          status: "read",
        },
      ],
    },
  ],
  groups: [
    {
      id: "siraj-design",
      name: "مجتمع سراج للمصممين",
      description: "مساحة لمشاركة الأفكار والملفات والفرص الإبداعية.",
      memberCount: 248,
      memberLimit: 1000,
      role: "admin",
      color: "#6D72F2",
      joinPolicy: "approval",
    },
    {
      id: "product-lab",
      name: "مختبر المنتج",
      description: "نقاشات سريعة لتطوير التجربة والمنتج.",
      memberCount: 87,
      memberLimit: 1000,
      role: "member",
      color: "#44BFA3",
      joinPolicy: "open",
    },
  ],
  posts: [
    {
      id: "post-welcome",
      authorName: "فريق سراج",
      authorHandle: "@siraj",
      authorColor: "#5B5CE2",
      createdAt: "الآن",
      createdAtMs: 1000,
      text: "أهلاً بك في مساحة سراج. شارك فكرة، صورة، أو لحظة صغيرة، واختر ما تحفظه لنفسك وما تضعه في النقاش.",
      visibility: "public",
      topics: ["community", "learning"],
      authorRole: "owner",
      featured: true,
      liked: false,
      saved: false,
      comments: [
        {
          id: "comment-welcome",
          author: "لينا الحربي",
          text: "بداية جميلة وهادئة.",
          createdAt: "الآن",
        },
      ],
    },
    {
      id: "post-design",
      authorName: "لينا الحربي",
      authorHandle: "@lina",
      authorColor: "#F1A6B3",
      createdAt: "منذ قليل",
      createdAtMs: 900,
      text: "التفاصيل الصغيرة هي التي تجعل الواجهة أقرب إلى الناس.",
      visibility: "public",
      topics: ["design", "creativity"],
      authorRole: "member",
      liked: false,
      saved: false,
      comments: [],
    },
    {
      id: "post-community",
      authorName: "مازن علي",
      authorHandle: "@mazen",
      authorColor: "#44BFA3",
      createdAt: "منذ ساعة",
      createdAtMs: 800,
      text: "ما الميزة الصغيرة التي تتمنى وجودها في تطبيقات المراسلة لتجعل يومك أسهل؟",
      visibility: "public",
      topics: ["community", "technology"],
      authorRole: "member",
      liked: false,
      saved: false,
      comments: [],
    },
  ],
  statuses: [],
  scheduledPosts: [],
  scheduledMessages: [],
  callLogs: [],
};

const copy = {
  ar: {
    chats: "المحادثات",
    groups: "المجتمعات",
    assistant: "المساعد",
    settings: "الإعدادات",
    search: "ابحث في محادثاتك",
    newMessage: "رسالة جديدة",
    addFriend: "إضافة صديق",
    private: "مشفّر محلياً ومساحة خاصة قابلة للقفل",
    save: "حفظ",
    cancel: "إلغاء",
    send: "إرسال",
    dark: "المظهر الداكن",
    language: "اللغة",
    privacy: "الخصوصية والأمان",
    profile: "الملف الشخصي",
    media: "الوسائط",
    videos: "الفيديو",
    social: "من أجلك",
  },
  en: {
    chats: "Chats",
    groups: "Communities",
    assistant: "Assistant",
    settings: "Settings",
    search: "Search your chats",
    newMessage: "New message",
    addFriend: "Add friend",
    private: "Private space with a local lock",
    save: "Save",
    cancel: "Cancel",
    send: "Send",
    dark: "Dark appearance",
    language: "Language",
    privacy: "Privacy & security",
    profile: "Profile",
    media: "Media",
    videos: "Videos",
    social: "For You",
  },
  fr: {
    chats: "Discussions",
    groups: "Communautés",
    assistant: "Assistant",
    settings: "Réglages",
    search: "Rechercher",
    newMessage: "Nouveau message",
    addFriend: "Ajouter un ami",
    private: "Espace privé protégé",
    save: "Enregistrer",
    cancel: "Annuler",
    send: "Envoyer",
    dark: "Mode sombre",
    language: "Langue",
    privacy: "Confidentialité",
    profile: "Profil",
    media: "Médias",
    videos: "Vidéos",
    social: "Pour vous",
  },
  tr: {
    chats: "Sohbetler",
    groups: "Topluluklar",
    assistant: "Asistan",
    settings: "Ayarlar",
    search: "Sohbetlerde ara",
    newMessage: "Yeni mesaj",
    addFriend: "Arkadaş ekle",
    private: "Kilitlenebilir özel alan",
    save: "Kaydet",
    cancel: "İptal",
    send: "Gönder",
    dark: "Koyu görünüm",
    language: "Dil",
    privacy: "Gizlilik",
    profile: "Profil",
    media: "Medya",
    videos: "Videolar",
    social: "Sana özel",
  },
  es: {
    chats: "Chats",
    groups: "Comunidades",
    assistant: "Asistente",
    settings: "Ajustes",
    search: "Buscar chats",
    newMessage: "Nuevo mensaje",
    addFriend: "Añadir amigo",
    private: "Espacio privado protegido",
    save: "Guardar",
    cancel: "Cancelar",
    send: "Enviar",
    dark: "Modo oscuro",
    language: "Idioma",
    privacy: "Privacidad",
    profile: "Perfil",
    media: "Medios",
    videos: "Vídeos",
    social: "Para ti",
  },
} as const;

export const languageOptions: {
  id: AppLanguage;
  label: string;
  nativeLabel: string;
  rtl: boolean;
}[] = [
  { id: "ar", label: "العربية", nativeLabel: "العربية", rtl: true },
  { id: "en", label: "English", nativeLabel: "English", rtl: false },
  { id: "fr", label: "Français", nativeLabel: "Français", rtl: false },
  { id: "tr", label: "Türkçe", nativeLabel: "Türkçe", rtl: false },
  { id: "es", label: "Español", nativeLabel: "Español", rtl: false },
];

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
  sendMessage: (
    chatId: string,
    message: Omit<
      ChatMessage,
      "id" | "sender" | "createdAt" | "status" | "expiresAt"
    >,
  ) => void;
  toggleMessageReaction: (
    chatId: string,
    messageId: string,
    emoji: string,
  ) => void;
  toggleMessageSaved: (chatId: string, messageId: string) => void;
  toggleMessagePinned: (chatId: string, messageId: string) => void;
  setChatMuted: (chatId: string, muted: boolean) => void;
  markChatUnread: (chatId: string) => void;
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
  recordBrowserVisit: (
    entry: Pick<BrowserHistoryEntry, "url" | "title">,
  ) => void;
  toggleBrowserFavorite: (
    entry: Pick<BrowserFavorite, "url" | "title">,
  ) => void;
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
  addStatus: (
    draft: Pick<SocialStatus, "text" | "imageUri">,
  ) => SocialStatus | null;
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

const SirajContext = createContext<SirajContextValue | undefined>(undefined);

function createEmptySirajState(): SirajState {
  return {
    ...starterState,
    profile: { ...starterState.profile },
    chats: [],
    groups: [],
    posts: [],
    statuses: [],
    scheduledPosts: [],
    scheduledMessages: [],
    callLogs: [],
    browserHistory: [],
    browserFavorites: [],
    feedInterests: [],
    activeCall: undefined,
    floatingChatId: undefined,
  };
}

export function SirajProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<SirajState>(starterState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => {
        if (!stored) return;
        const parsed = JSON.parse(stored) as Partial<SirajState>;
        setState((previous) => ({
          ...previous,
          ...parsed,
          profile: { ...previous.profile, ...parsed.profile },
          chats: parsed.chats?.length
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
          groups: parsed.groups?.length ? parsed.groups : previous.groups,
          posts: parsed.posts?.length
            ? parsed.posts.map((post) => ({
                ...post,
                visibility: post.visibility ?? "public",
                topics: post.topics?.length ? post.topics : ["community"],
                createdAtMs: post.createdAtMs ?? 0,
                authorRole: post.authorRole ?? "member",
              }))
            : previous.posts,
          statuses:
            parsed.statuses?.filter(
              (status) => status.expiresAtMs > Date.now(),
            ) ?? previous.statuses,
          defaultPostVisibility:
            parsed.defaultPostVisibility ?? previous.defaultPostVisibility,
          feedInterests: parsed.feedInterests?.length
            ? parsed.feedInterests
            : previous.feedInterests,
          scheduledPosts:
            parsed.scheduledPosts?.filter(
              (item) => item.scheduledAt > Date.now(),
            ) ?? [],
          scheduledMessages:
            parsed.scheduledMessages?.filter(
              (item) => item.scheduledAt > Date.now(),
            ) ?? [],
          callLogs: parsed.callLogs ?? previous.callLogs,
          browserHistory:
            parsed.browserHistory?.slice(0, 50) ?? previous.browserHistory,
          browserFavorites:
            parsed.browserFavorites?.slice(0, 30) ?? previous.browserFavorites,
          videoQuality: parsed.videoQuality ?? previous.videoQuality,
          activeCall: undefined,
        }));
      })
      .catch(() => undefined)
      .finally(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (hydrated) {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(
        () => undefined,
      );
    }
  }, [hydrated, state]);

  useEffect(() => {
    if (!hydrated) return;
    const releaseDueItems = () =>
      setState((previous) => {
        const now = Date.now();
        const pruned = pruneExpiredMessages(previous.chats, now);
        const duePosts = previous.scheduledPosts.filter(
          (item) => item.scheduledAt <= now,
        );
        const dueMessages = previous.scheduledMessages.filter(
          (item) => item.scheduledAt <= now,
        );
        if (!pruned.changed && !duePosts.length && !dueMessages.length)
          return previous;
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
              const expiresAt = nextMessageExpiry(
                now,
                chat.disappearingSeconds,
              );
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
          scheduledPosts: previous.scheduledPosts.filter(
            (item) => item.scheduledAt > now,
          ),
          scheduledMessages: previous.scheduledMessages.filter(
            (item) => item.scheduledAt > now,
          ),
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
        if (
          profile.name !== undefined &&
          profile.name !== previous.profile.name
        ) {
          if (!canChangeName(previous.profile, now))
            nextProfile.name = previous.profile.name;
          else nextProfile.nameChangedAt = now;
        }
        if (profile.id !== undefined && profile.id !== previous.profile.id) {
          if (!canChangeId(previous.profile, now))
            nextProfile.id = previous.profile.id;
          else nextProfile.idChangedAt = now;
        }
        return { ...previous, profile: nextProfile };
      });
    };
    const setLanguage = (language: AppLanguage) =>
      setState((previous) => ({ ...previous, language }));
    const setTheme = (theme: AppTheme) =>
      setState((previous) => ({ ...previous, theme }));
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
    ) => {
      setState((previous) => ({ ...previous, [key]: preference }));
    };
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
      const existing = state.chats.find(
        (chat) => chat.handle.toLowerCase() === handle,
      );
      if (existing) return existing;
      const displayName = handle
        .slice(1)
        .replace(/[._-]/g, " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
      const chat: Chat = {
        id: `friend-${Date.now()}`,
        name: displayName,
        handle,
        avatarColor: "#7FA5E5",
        lastMessage:
          state.language === "ar"
            ? "أصبح صديقك على سراج"
            : "You are now connected on Siraj",
        updatedAt: state.language === "ar" ? "الآن" : "now",
        unread: 0,
        messages: [],
      };
      setState((previous) => ({
        ...previous,
        chats: [chat, ...previous.chats],
      }));
      return chat;
    };
    const sendMessage = (
      chatId: string,
      draft: Omit<
        ChatMessage,
        "id" | "sender" | "createdAt" | "status" | "expiresAt"
      >,
    ) => {
      const targetChat = state.chats.find((chat) => chat.id === chatId);
      const now = Date.now();
      const expiresAt = nextMessageExpiry(now, targetChat?.disappearingSeconds);
      const message: ChatMessage = {
        ...draft,
        id: `message-${now}`,
        sender: "me",
        createdAt: "الآن",
        status: "sent",
        reactions: [],
        expiresAt,
        core: createChatCoreBinding({
          chatId,
          senderIdentityId: state.profile.id,
          mediaType: draft.media?.type,
          text: draft.text,
          expiresAtMs: expiresAt,
        }),
      };
      setState((previous) => {
        const exists = previous.chats.some((chat) => chat.id === chatId);
        const baseChat: Chat = {
          id: chatId,
          name:
            previous.groups.find((group) => group.id === chatId)?.name ??
            "محادثة جديدة",
          handle: "@siraj",
          avatarColor: "#5B5CE2",
          lastMessage: "",
          updatedAt: "الآن",
          unread: 0,
          messages: [],
        };
        const chats = (
          exists ? previous.chats : [baseChat, ...previous.chats]
        ).map((chat) => {
          if (chat.id !== chatId) return chat;
          const lastMessage =
            message.text ??
            (message.media?.type === "video"
              ? "فيديو"
              : message.media?.type === "audio"
                ? "رسالة صوتية"
                : "صورة");
          return {
            ...chat,
            messages: [...chat.messages, message],
            lastMessage,
            updatedAt: "الآن",
            unread: 0,
          };
        });
        return { ...previous, chats };
      });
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
    const toggleMessageReaction = (
      chatId: string,
      messageId: string,
      emoji: string,
    ) =>
      updateMessage(chatId, messageId, (message) => ({
        ...message,
        reactions: toggleReaction(message.reactions, emoji),
      }));
    const toggleMessageSaved = (chatId: string, messageId: string) =>
      updateMessage(chatId, messageId, (message) => ({
        ...message,
        saved: !message.saved,
      }));
    const toggleMessagePinned = (chatId: string, messageId: string) =>
      updateMessage(chatId, messageId, (message) => ({
        ...message,
        pinned: !message.pinned,
      }));
    const setChatMuted = (chatId: string, muted: boolean) =>
      setState((previous) => ({
        ...previous,
        chats: previous.chats.map((chat) =>
          chat.id === chatId ? { ...chat, muted } : chat,
        ),
      }));
    const markChatUnread = (chatId: string) =>
      setState((previous) => ({
        ...previous,
        chats: previous.chats.map((chat) =>
          chat.id === chatId
            ? { ...chat, unread: Math.max(chat.unread, 1) }
            : chat,
        ),
      }));
    const setChatDisappearingSeconds = (
      chatId: string,
      disappearingSeconds?: number,
    ) =>
      setState((previous) => ({
        ...previous,
        chats: previous.chats.map((chat) =>
          chat.id === chatId ? { ...chat, disappearingSeconds } : chat,
        ),
      }));
    const scheduleMessage = (
      chatId: string,
      draft: Omit<ScheduledMessage, "id" | "chatId" | "scheduledAt">,
      scheduledAt: number,
    ) => {
      if ((!draft.text?.trim() && !draft.media) || scheduledAt <= Date.now())
        return false;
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
    const schedulePost = (
      draft: Omit<ScheduledPost, "id" | "scheduledAt">,
      scheduledAt: number,
    ) => {
      if ((!draft.text?.trim() && !draft.imageUri) || scheduledAt <= Date.now())
        return false;
      setState((previous) => ({
        ...previous,
        scheduledPosts: [
          ...previous.scheduledPosts,
          {
            ...draft,
            text: draft.text?.trim(),
            id: `scheduled-post-${Date.now()}`,
            scheduledAt,
          },
        ].sort((left, right) => left.scheduledAt - right.scheduledAt),
      }));
      return true;
    };
    const cancelScheduledItem = (kind: "post" | "message", id: string) =>
      setState((previous) =>
        kind === "post"
          ? {
              ...previous,
              scheduledPosts: previous.scheduledPosts.filter(
                (item) => item.id !== id,
              ),
            }
          : {
              ...previous,
              scheduledMessages: previous.scheduledMessages.filter(
                (item) => item.id !== id,
              ),
            },
      );
    const startCall = (chatId: string, kind: CallKind) =>
      setState((previous) => ({
        ...previous,
        activeCall: {
          chatId,
          kind,
          startedAtMs: Date.now(),
          status: "connecting",
        },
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
        const kindLabel =
          callLog.kind === "video" ? "مكالمة فيديو" : "مكالمة صوتية";
        const durationLabel = `${Math.floor(durationSeconds / 60)}:${(durationSeconds % 60).toString().padStart(2, "0")}`;
        const text =
          outcome === "completed"
            ? `${kindLabel} انتهت · ${durationLabel}`
            : `${kindLabel} أُلغيت`;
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
    const createGroup = (
      name: string,
      description: string,
      joinPolicy: Group["joinPolicy"],
    ) => {
      const trimmedName = name.trim();
      if (trimmedName.length < 3) return null;
      const group: Group = {
        id: `group-${Date.now()}`,
        name: trimmedName,
        description: description.trim() || "مجتمع جديد على سراج",
        memberCount: 1,
        memberLimit: 1000,
        role: "owner",
        color: "#5B5CE2",
        joinPolicy,
      };
      setState((previous) => ({
        ...previous,
        groups: [group, ...previous.groups],
      }));
      return group;
    };
    const addPost = (
      draft: Pick<SocialPost, "text" | "imageUri"> &
        Partial<Pick<SocialPost, "visibility" | "topics">>,
    ) => {
      const post = createSocialPost({
        profile: state.profile,
        language: state.language,
        draft,
        defaultVisibility: state.defaultPostVisibility,
        now: Date.now(),
      });
      if (!post) return null;
      setState((previous) => ({
        ...previous,
        posts: [post, ...previous.posts],
      }));
      return post;
    };
    const addStatus = (draft: Pick<SocialStatus, "text" | "imageUri">) => {
      const text = draft.text?.trim();
      if (!text && !draft.imageUri) return null;
      const now = Date.now();
      const status: SocialStatus = {
        id: `status-${now}`,
        authorName: state.profile.name || "مستخدم سراج",
        authorColor: "#5B5CE2",
        authorRole: state.profile.role,
        text: text || undefined,
        imageUri: draft.imageUri,
        createdAtMs: now,
        expiresAtMs: now + 24 * 60 * 60 * 1000,
      };
      setState((previous) => ({
        ...previous,
        statuses: [
          status,
          ...previous.statuses.filter((item) => item.expiresAtMs > now),
        ],
      }));
      return status;
    };
    const togglePostLike = (postId: string) => {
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
    };
    const togglePostSaved = (postId: string) => {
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
    };
    const togglePostRepost = (postId: string) => {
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
    };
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
    const recordBrowserVisit = (
      entry: Pick<BrowserHistoryEntry, "url" | "title">,
    ) =>
      setState((previous) => {
        const historyEntry: BrowserHistoryEntry = {
          ...entry,
          visitedAtMs: Date.now(),
        };
        return {
          ...previous,
          browserHistory: [
            historyEntry,
            ...previous.browserHistory.filter((item) => item.url !== entry.url),
          ].slice(0, 50),
        };
      });
    const toggleBrowserFavorite = (
      entry: Pick<BrowserFavorite, "url" | "title">,
    ) =>
      setState((previous) => {
        const exists = previous.browserFavorites.some(
          (item) => item.url === entry.url,
        );
        return {
          ...previous,
          browserFavorites: exists
            ? previous.browserFavorites.filter((item) => item.url !== entry.url)
            : [
                { ...entry, addedAtMs: Date.now() },
                ...previous.browserFavorites,
              ].slice(0, 30),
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
      sendMessage,
      toggleMessageReaction,
      toggleMessageSaved,
      toggleMessagePinned,
      setChatMuted,
      markChatUnread,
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

  return (
    <SirajContext.Provider value={value}>{children}</SirajContext.Provider>
  );
}

export function useSiraj() {
  const context = useContext(SirajContext);
  if (!context) throw new Error("useSiraj must be used inside SirajProvider");
  return context;
}

export function useSirajColors() {
  const { state, isDark } = useSiraj();
  return state.theme === "amoled"
    ? {
        background: "#000000",
        surface: "#080808",
        elevated: "#121212",
        text: "#F7F7FA",
        muted: "#B2B5C0",
        border: "#252525",
        primary: "#A5A6FF",
        mint: "#5DE0C2",
        bubble: "#5657D5",
      }
    : isDark
      ? {
          background: "#111827",
          surface: "#1B2433",
          elevated: "#243145",
          text: "#F5F7FB",
          muted: "#9CA9BF",
          border: "#314057",
          primary: "#8586FF",
          mint: "#5DE0C2",
          bubble: "#5B5CE2",
        }
      : {
          background: "#F7F8FC",
          surface: "#FFFFFF",
          elevated: "#EEF1FA",
          text: "#18202F",
          muted: "#6C778A",
          border: "#E5E9F2",
          primary: "#5B5CE2",
          mint: "#27B895",
          bubble: "#5B5CE2",
        };
}
