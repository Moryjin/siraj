package com.app.sirajmessenger.data.model

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class SirajModelValidatorsTest {

    @Test
    fun handleAndUuidValidatorsEnforceFormat() {
        assertEquals("@mori.ly", normalizeSirajHandle(" @@Mori.Ly "))
        assertEquals("", normalizeSirajHandle("@"))
        assertTrue(isValidSirajId("ahmed_99"))
        assertFalse(isValidSirajId("أحمد"))
        assertFalse(isValidSirajId("-bad"))
        assertTrue(isUuid("123e4567-e89b-12d3-a456-426614174000"))
        assertFalse(isUuid("not-a-uuid"))
    }

    @Test
    fun defaultStateIsCleanAndSecureByDefault() {
        val state = SirajState()
        assertEquals(SIRAJ_SCHEMA_VERSION, state.schemaVersion)
        assertTrue(state.screenshotProtectionEnabled)
        assertEquals(AppLanguage.ARABIC, state.language)
        assertEquals(SirajAccentPreset.AMBER, state.accentPreset)
        assertTrue(state.chats.isEmpty())
        assertTrue(state.posts.isEmpty())
    }

    @Test
    fun mediaWireCodecRoundTripsAndStripsLocalPath() {
        val original = MediaAttachment(
            type = MediaAttachmentType.AUDIO,
            fileName = "voice_01.m4a",
            mimeType = "audio/mp4",
            sizeBytes = 24_576L,
            localPath = "/data/user/0/private/voice_01.m4a",
            remoteUrl = "https://example.supabase.co/storage/v1/object/sign/siraj-media/voice_01.m4a",
            durationSec = 14,
            waveform = listOf(15, 45, 80, 60),
        )
        val wire = SirajMediaWireCodec.encode(original, caption = "ملاحظة سريعة")
        assertTrue(wire.startsWith(SirajMediaWireCodec.PREFIX))
        assertFalse(wire.contains("/data/user/0/private"))

        val (caption, decoded) = SirajMediaWireCodec.decode(wire)
        assertEquals("ملاحظة سريعة", caption)
        assertEquals(MediaAttachmentType.AUDIO, decoded?.type)
        assertEquals(14, decoded?.durationSec)
        assertEquals(null, decoded?.localPath)
        assertEquals("24 KB", SirajMediaWireCodec.formatBytes(24_576L))
    }

    @Test
    fun groupRbacEnforcesRoleHierarchy() {
        assertTrue(GroupRbac.canManageMembers(GroupRole.OWNER))
        assertTrue(GroupRbac.canManageMembers(GroupRole.ADMIN))
        assertFalse(GroupRbac.canManageMembers(GroupRole.MODERATOR))
        assertFalse(GroupRbac.canManageMembers(GroupRole.MEMBER))

        assertTrue(GroupRbac.canPinAnnouncement(GroupRole.MODERATOR))
        assertFalse(GroupRbac.canPinAnnouncement(GroupRole.MEMBER))

        assertTrue(GroupRbac.canPromoteTo(GroupRole.OWNER, GroupRole.ADMIN))
        assertFalse(GroupRbac.canPromoteTo(GroupRole.OWNER, GroupRole.OWNER))
        assertTrue(GroupRbac.canPromoteTo(GroupRole.ADMIN, GroupRole.MODERATOR))
        assertFalse(GroupRbac.canPromoteTo(GroupRole.ADMIN, GroupRole.ADMIN))
    }

    @Test
    fun spoilerParserHandlesValidAndUnclosedDelimiters() {
        val valid = SirajSpoilerParser.parse("||مفاجأة سراج السرية||")
        assertTrue(valid.isSpoiler)
        assertEquals("مفاجأة سراج السرية", valid.content)

        val unclosed = SirajSpoilerParser.parse("||نص غير مغلق")
        assertFalse(unclosed.isSpoiler)
        assertEquals("||نص غير مغلق", unclosed.content)

        val empty = SirajSpoilerParser.parse("||||")
        assertFalse(empty.isSpoiler)

        assertEquals("||سر||", SirajSpoilerParser.wrapAsSpoiler("سر"))
        assertEquals("||سر||", SirajSpoilerParser.wrapAsSpoiler("||سر||"))
    }

    @Test
    fun chatFolderFilterAndPipSnapMathMaintainBounds() {
        val chats = listOf(
            ChatThread(id = "1", name = "مجموعة الأصدقاء", handle = "@group1", isGroup = true, unreadCount = 2),
            ChatThread(id = "2", name = "عمر", handle = "@omar", isGroup = false, unreadCount = 0, muted = true),
            ChatThread(id = "3", name = "محظور", handle = "@bad", isGroup = false, unreadCount = 5),
        )
        val blocked = setOf("@bad")
        assertEquals(1, SirajChatFolderFilter.filter(chats, SirajChatFolder.GROUPS.id, blocked, "").size)
        assertEquals(1, SirajChatFolderFilter.filter(chats, SirajChatFolder.UNREAD.id, blocked, "").size)
        assertEquals(1, SirajChatFolderFilter.filter(chats, SirajChatFolder.MUTED.id, blocked, "").size)
        assertEquals(2, SirajChatFolderFilter.filter(chats, SirajChatFolder.ALL.id, blocked, "").size)

        val snapped = SirajPipSnapMath.snapToNearestCorner(
            x = -200f, y = 2000f,
            containerWidth = 400f, containerHeight = 800f,
            pipWidth = 100f, pipHeight = 140f,
            marginX = 16f, topSafeY = 72f, bottomSafeY = 140f,
        )
        assertEquals(16f, snapped.x, 0.01f)
        assertEquals(520f, snapped.y, 0.01f)
    }
}
