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
}
