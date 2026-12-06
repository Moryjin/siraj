import type { SupabaseClient } from "@supabase/supabase-js";

import { SIRAJ_CORE_PROTOCOL_VERSION } from "../siraj-core/src";
import type { ChatMessage } from "./store/types";

export type RemoteMessageRow = {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string | null;
  media_url?: string | null;
  media_type?: "image" | "video" | "audio" | null;
  core_envelope_id?: string | null;
  expires_at?: string | null;
  created_at: string;
};

export type RemoteConversationSummary = {
  conversation_id: string;
  kind: "direct" | "group";
  peer_id: string | null;
  peer_siraj_id: string | null;
  peer_display_name: string | null;
  peer_verified: boolean;
  last_message_body: string | null;
  last_message_at: string;
};

export type DirectChatStartResult = {
  conversationId: string;
  peerSirajId: string;
  peerDisplayName: string;
  peerVerified: boolean;
};

export type SendRemoteMessageInput = {
  conversationId: string;
  senderId: string;
  text: string;
  envelopeId?: string;
};

export type SyncActionResult<T = undefined> =
  | { synced: true; data: T }
  | { synced: false; reason: "offline_or_unconfigured" | "error"; error?: string };

export const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isCloudConversationId(id: string): boolean {
  return UUID_PATTERN.test(id);
}

export function formatRemoteTimestamp(iso?: string | null): string {
  if (!iso) return "الآن";
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return "الآن";
  return new Date(ms).toLocaleTimeString("ar-SA", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function mapRemoteMessageToChatMessage(
  row: RemoteMessageRow,
  currentUserId: string,
): ChatMessage {
  const createdAtMs = Date.parse(row.created_at) || Date.now();
  const formattedTime = formatRemoteTimestamp(row.created_at);

  return {
    id: row.id,
    sender: row.sender_id === currentUserId ? "me" : "them",
    text: row.body ?? undefined,
    createdAt: formattedTime,
    status: row.sender_id === currentUserId ? "sent" : "read",
    media:
      row.media_url && row.media_type
        ? { uri: row.media_url, type: row.media_type }
        : undefined,
    expiresAt: row.expires_at ? Date.parse(row.expires_at) || undefined : undefined,
    reactions: [],
    core: row.core_envelope_id
      ? {
          protocolVersion: SIRAJ_CORE_PROTOCOL_VERSION,
          envelopeId: row.core_envelope_id,
          createdAtMs,
          deliveryState: "accepted",
        }
      : undefined,
  };
}

export function createRealtimeMessagingService(client: SupabaseClient | null) {
  if (!client) {
    return {
      mode: "local" as const,
      async sendMessage(
        _input: SendRemoteMessageInput,
      ): Promise<SyncActionResult<RemoteMessageRow>> {
        return { synced: false, reason: "offline_or_unconfigured" };
      },
      async findOrStartDirectChat(
        _sirajHandle: string,
      ): Promise<SyncActionResult<DirectChatStartResult>> {
        return { synced: false, reason: "offline_or_unconfigured" };
      },
      async listConversations(): Promise<
        SyncActionResult<RemoteConversationSummary[]>
      > {
        return { synced: false, reason: "offline_or_unconfigured" };
      },
      async fetchMessages(
        _conversationId: string,
      ): Promise<SyncActionResult<ChatMessage[]>> {
        return { synced: false, reason: "offline_or_unconfigured" };
      },
      subscribeConversation(
        _conversationId: string,
        _onMessage: (message: ChatMessage) => void,
      ): () => void {
        return () => undefined;
      },
    };
  }

  return {
    mode: "realtime" as const,

    async sendMessage(
      input: SendRemoteMessageInput,
    ): Promise<SyncActionResult<RemoteMessageRow>> {
      try {
        if (!isCloudConversationId(input.conversationId)) {
          return { synced: false, reason: "offline_or_unconfigured" };
        }
        const {
          data: { user },
        } = await client.auth.getUser();
        if (!user) {
          return { synced: false, reason: "offline_or_unconfigured" };
        }

        const { data, error } = await client
          .from("messages")
          .insert({
            conversation_id: input.conversationId,
            sender_id: user.id,
            body: input.text,
            core_envelope_id: input.envelopeId ?? null,
          })
          .select("*")
          .single();

        if (error || !data) {
          return { synced: false, reason: "error", error: error?.message };
        }

        return { synced: true, data: data as RemoteMessageRow };
      } catch (error) {
        return {
          synced: false,
          reason: "error",
          error: error instanceof Error ? error.message : "sync_failed",
        };
      }
    },

    async findOrStartDirectChat(
      sirajHandle: string,
    ): Promise<SyncActionResult<DirectChatStartResult>> {
      try {
        const {
          data: { user },
        } = await client.auth.getUser();
        if (!user) {
          return { synced: false, reason: "offline_or_unconfigured" };
        }

        const { data, error } = await client.rpc(
          "start_direct_chat_with_handle",
          {
            target_siraj_id: sirajHandle,
          },
        );
        if (error) {
          return { synced: false, reason: "error", error: error.message };
        }
        const row = Array.isArray(data) ? data[0] : data;
        if (row && typeof row.conversation_id === "string") {
          return {
            synced: true,
            data: {
              conversationId: row.conversation_id,
              peerSirajId: row.peer_siraj_id ?? sirajHandle.replace(/^@+/, ""),
              peerDisplayName:
                row.peer_display_name ?? sirajHandle.replace(/^@+/, ""),
              peerVerified: Boolean(row.peer_verified),
            },
          };
        }

        // Backward-compatible fallback for older RPC signatures
        const fallback = await client.rpc(
          "find_or_create_direct_conversation",
          {
            target_siraj_id: sirajHandle,
          },
        );
        if (fallback.error || typeof fallback.data !== "string") {
          return {
            synced: false,
            reason: "error",
            error: fallback.error?.message,
          };
        }
        const clean = sirajHandle.replace(/^@+/, "");
        return {
          synced: true,
          data: {
            conversationId: fallback.data,
            peerSirajId: clean,
            peerDisplayName: clean,
            peerVerified: false,
          },
        };
      } catch (error) {
        return {
          synced: false,
          reason: "error",
          error: error instanceof Error ? error.message : "lookup_failed",
        };
      }
    },

    async listConversations(): Promise<
      SyncActionResult<RemoteConversationSummary[]>
    > {
      try {
        const {
          data: { user },
        } = await client.auth.getUser();
        if (!user) {
          return { synced: false, reason: "offline_or_unconfigured" };
        }
        const { data, error } = await client.rpc("list_my_conversations");
        if (error) {
          return { synced: false, reason: "error", error: error.message };
        }
        return {
          synced: true,
          data: Array.isArray(data)
            ? (data as RemoteConversationSummary[])
            : [],
        };
      } catch (error) {
        return {
          synced: false,
          reason: "error",
          error: error instanceof Error ? error.message : "list_failed",
        };
      }
    },

    async fetchMessages(
      conversationId: string,
    ): Promise<SyncActionResult<ChatMessage[]>> {
      try {
        if (!isCloudConversationId(conversationId)) {
          return { synced: false, reason: "offline_or_unconfigured" };
        }
        const {
          data: { user },
        } = await client.auth.getUser();
        if (!user) {
          return { synced: false, reason: "offline_or_unconfigured" };
        }
        const { data, error } = await client
          .from("messages")
          .select("*")
          .eq("conversation_id", conversationId)
          .order("created_at", { ascending: true })
          .limit(80);

        if (error) {
          return { synced: false, reason: "error", error: error.message };
        }
        const rows = Array.isArray(data) ? (data as RemoteMessageRow[]) : [];
        return {
          synced: true,
          data: rows.map((row) => mapRemoteMessageToChatMessage(row, user.id)),
        };
      } catch (error) {
        return {
          synced: false,
          reason: "error",
          error: error instanceof Error ? error.message : "fetch_failed",
        };
      }
    },

    subscribeConversation(
      conversationId: string,
      onMessage: (message: ChatMessage) => void,
    ): () => void {
      if (!isCloudConversationId(conversationId)) {
        return () => undefined;
      }
      let currentUserId = "";
      void client.auth.getUser().then(({ data }) => {
        currentUserId = data.user?.id ?? "";
      });

      const channel = client
        .channel(`siraj-conv-${conversationId}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "messages",
            filter: `conversation_id=eq.${conversationId}`,
          },
          (payload) => {
            const row = payload.new as RemoteMessageRow;
            if (!row?.id) return;
            onMessage(mapRemoteMessageToChatMessage(row, currentUserId));
          },
        )
        .subscribe();

      return () => {
        void client.removeChannel(channel);
      };
    },
  };
}
