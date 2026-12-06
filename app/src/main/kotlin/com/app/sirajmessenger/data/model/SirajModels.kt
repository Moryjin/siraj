package com.app.sirajmessenger.data.model

import kotlinx.serialization.Serializable

const val SIRAJ_SCHEMA_VERSION = 4
const val SELF_NOTES_CHAT_ID = "siraj-self-notes"

@Serializable
enum class AppThemeMode {
    LIGHT,
    DARK,
    AMOLED,
}

@Serializable
data class UserProfile(
    val name: String = "",
    val sirajId: String = "",
    val email: String = "",
    val onboarded: Boolean = false,
    val level: Int = 1,
    val xp: Int = 0,
    val xpToNext: Int = 100,
)

@Serializable
data class ReplyReference(
    val id: String,
    val text: String,
    val fromMe: Boolean,
)

@Serializable
data class ChatMessage(
    val id: String,
    val fromMe: Boolean,
    val text: String,
    val createdAtLabel: String,
    val createdAtMs: Long = System.currentTimeMillis(),
    val replyTo: ReplyReference? = null,
    val reactions: List<String> = emptyList(),
    val saved: Boolean = false,
    val pinned: Boolean = false,
    val expiresAtMs: Long? = null,
)

@Serializable
data class ChatThread(
    val id: String,
    val name: String,
    val handle: String,
    val avatarColorHex: Long = 0xFF0F766EL,
    val lastMessage: String = "",
    val updatedAtLabel: String = "الآن",
    val unreadCount: Int = 0,
    val verified: Boolean = false,
    val muted: Boolean = false,
    val hidden: Boolean = false,
    val disappearingSeconds: Long? = null,
    val isCloud: Boolean = false,
    val messages: List<ChatMessage> = emptyList(),
)

@Serializable
data class CommunityPost(
    val id: String,
    val authorName: String,
    val authorHandle: String,
    val text: String,
    val createdAtLabel: String = "الآن",
    val createdAtMs: Long = System.currentTimeMillis(),
    val liked: Boolean = false,
    val saved: Boolean = false,
    val likesCount: Int = 0,
)

@Serializable
data class SafetyReport(
    val id: String,
    val targetHandle: String,
    val reason: String,
    val createdAtMs: Long,
)

@Serializable
data class SirajState(
    val schemaVersion: Int = SIRAJ_SCHEMA_VERSION,
    val profile: UserProfile = UserProfile(),
    val themeMode: AppThemeMode = AppThemeMode.DARK,
    val readReceipts: Boolean = true,
    val notificationsEnabled: Boolean = true,
    val chats: List<ChatThread> = emptyList(),
    val posts: List<CommunityPost> = emptyList(),
    val blockedHandles: List<String> = emptyList(),
    val reports: List<SafetyReport> = emptyList(),
)

@Serializable
data class SirajBackupStats(
    val chats: Int,
    val messages: Int,
    val posts: Int,
)

@Serializable
data class SirajBackupEnvelope(
    val format: String = "siraj-backup",
    val version: Int = SIRAJ_SCHEMA_VERSION,
    val exportedAtMs: Long,
    val stats: SirajBackupStats,
    val checksum: String,
    val data: SirajState,
)

fun normalizeSirajHandle(raw: String): String {
    val cleaned = raw.trim().trimStart('@').lowercase().replace(Regex("[^a-z0-9._-]"), "")
    return if (cleaned.length >= 2) "@$cleaned" else ""
}

fun isValidSirajId(raw: String): Boolean {
    val clean = raw.trim().trimStart('@').lowercase()
    return Regex("^[a-z0-9][a-z0-9._-]{1,31}$").matches(clean)
}

fun isUuid(value: String): Boolean =
    Regex("^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$")
        .matches(value)
