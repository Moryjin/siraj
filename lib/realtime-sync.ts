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

export type SendRemoteMessageInput = {
  conversationId: string;
  senderId: string;
  text: string;
  envelopeId?: string;
};

export type SyncActionResult<T = undefined> =
  | { synced: true; data: T }
  | { synced: false; reason: "offline_or_unconfigured" | "error"; error?: string };

export function mapRemoteMessageToChatMessage(
  row: RemoteMessageRow,
  currentUserId: string,
): ChatMessage {
  const createdAtMs = Date.parse(row.created_at) || Date.now();
  const formattedTime = new Date(createdAtMs).toLocaleTimeString("ar-SA", {
    hour: "2-digit",
    minute: "2-digit",
  });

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
      ): Promise<SyncActionResult<{ conversationId: string }>> {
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
    ): Promise<SyncActionResult<{ conversationId: string }>> {
      try {
        const { data, error } = await client.rpc("find_or_create_direct_conversation", {
          target_siraj_id: sirajHandle,
        });
        if (error || typeof data !== "string") {
          return { synced: false, reason: "error", error: error?.message };
        }
        return { synced: true, data: { conversationId: data } };
      } catch (error) {
        return {
          synced: false,
          reason: "error",
          error: error instanceof Error ? error.message : "lookup_failed",
        };
      }
    },

    subscribeConversation(
      conversationId: string,
      onMessage: (message: ChatMessage) => void,
    ): () => void {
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
