package com.app.sirajmessenger

import com.app.sirajmessenger.data.cloud.CloudErrorTranslator
import com.app.sirajmessenger.data.lan.LanRoomEngine
import com.app.sirajmessenger.data.local.BackupParseResult
import com.app.sirajmessenger.data.local.LocalBackupEngine
import com.app.sirajmessenger.data.local.VaultCrypto
import com.app.sirajmessenger.data.local.VaultPinLockout
import com.app.sirajmessenger.data.model.ChatMessage
import com.app.sirajmessenger.data.model.ChatThread
import com.app.sirajmessenger.data.model.SirajState
import com.app.sirajmessenger.data.model.UserProfile
import com.app.sirajmessenger.data.model.isUuid
import com.app.sirajmessenger.data.model.isValidSirajId
import com.app.sirajmessenger.data.model.normalizeSirajHandle
import com.app.sirajmessenger.data.qr.ParsedSirajInvite
import com.app.sirajmessenger.data.qr.QrCodeUtils
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class SirajCoreUnitTest {

    @Test
    fun starterStateHasZeroDemoData() {
        val state = SirajState()
        assertTrue(state.chats.isEmpty())
        assertTrue(state.posts.isEmpty())
        assertTrue(state.blockedHandles.isEmpty())
        assertEquals(1, state.profile.level)
        assertEquals(0, state.profile.xp)
    }

    @Test
    fun vaultCryptoHashesVerifiesAndLocksOut() {
        assertTrue(VaultCrypto.isValidPin("2580"))
        assertFalse(VaultCrypto.isValidPin("12"))
        assertFalse(VaultCrypto.isValidPin("abcd"))

        val hash1 = VaultCrypto.hashPin("2580")
        val hash2 = VaultCrypto.hashPin("2580")
        assertTrue(hash1.startsWith("v5$"))
        assertFalse(hash1 == hash2) // Unique random salt every time
        assertTrue(VaultCrypto.verifyPin("2580", hash1))
        assertFalse(VaultCrypto.verifyPin("9999", hash1))

        val lockout = VaultPinLockout(maxAttempts = 3, baseLockDurationMs = 30_000L)
        val t0 = 1_000_000L
        assertFalse(lockout.recordFailure(t0).locked)
        assertFalse(lockout.recordFailure(t0).locked)
        val locked = lockout.recordFailure(t0)
        assertTrue(locked.locked)
        assertEquals(30L, locked.remainingSeconds)
        assertFalse(lockout.getStatus(t0 + 31_000L).locked)
    }

    @Test
    fun localBackupRoundTripsAndRejectsTampering() {
        val original = SirajState(
            profile = UserProfile(name = "موري", sirajId = "mori", email = "mori@example.com", onboarded = true),
            chats = listOf(
                ChatThread(
                    id = "c1",
                    name = "ملاحظاتي الخاصة",
                    handle = "@notes",
                    lastMessage = "مرحباً بكوتلين",
                    messages = listOf(
                        ChatMessage(id = "m1", fromMe = true, text = "مرحباً بكوتلين", createdAtLabel = "22:00"),
                    ),
                ),
            ),
        )

        val exported = LocalBackupEngine.exportJson(original, exportedAtMs = 1700000000000L)
        val parsed = LocalBackupEngine.importJson(exported)
        assertTrue(parsed is BackupParseResult.Success)
        val success = parsed as BackupParseResult.Success
        assertEquals("موري", success.state.profile.name)
        assertEquals(1, success.stats.chats)
        assertEquals(1, success.stats.messages)

        val tampered = exported.replace("مرحباً بكوتلين", "نص معدّل")
        assertTrue(LocalBackupEngine.importJson(tampered) is BackupParseResult.Failure)
    }

    @Test
    fun qrCodeMatrixAndInviteParsersWork() {
        val handleUri = QrCodeUtils.buildHandleInviteUri("@Mori.Dev")
        assertEquals("siraj://add/mori.dev", handleUri)
        assertEquals(ParsedSirajInvite.Handle("@mori.dev"), QrCodeUtils.parseInvite(handleUri))

        val lanUri = QrCodeUtils.buildLanInviteUri("192.168.1.44", 41234, "siraj-9k2a")
        assertEquals(
            ParsedSirajInvite.LanRoom("192.168.1.44", 41234, "SIRAJ-9K2A"),
            QrCodeUtils.parseInvite(lanUri),
        )

        val matrix = QrCodeUtils.generateMatrix(handleUri)
        assertTrue(matrix.size >= 21)
    }

    @Test
    fun identifiersAndCloudErrorTranslationsAreClean() {
        assertEquals("@sara.ali", normalizeSirajHandle("  @@Sara.Ali  "))
        assertTrue(isValidSirajId("sara.ali"))
        assertFalse(isValidSirajId("سارة"))
        assertTrue(isUuid("550e8400-e29b-41d4-a716-446655440000"))
        assertFalse(isUuid("siraj-self-notes"))
        assertTrue(LanRoomEngine.generateRoomCode().matches(Regex("^SIRAJ-[A-Z0-9]{4}$")))
        assertTrue(CloudErrorTranslator.translate("Invalid login credentials").contains("غير صحيحة"))
    }
}
