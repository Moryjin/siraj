package com.app.sirajmessenger

import com.app.sirajmessenger.data.ai.SirajAiEngine
import com.app.sirajmessenger.data.calls.SirajCallEngine
import com.app.sirajmessenger.data.local.LocalBackupEngine
import com.app.sirajmessenger.data.model.AiAssistantConfig
import com.app.sirajmessenger.data.model.AiProviderType
import com.app.sirajmessenger.data.model.SirajState
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class SirajCallsAiUnitTest {

    @Test
    fun parsesWebRtcRealtimeCallSignalsAndIgnoresOwnEcho() {
        val frame = """
            {
              "event": "broadcast",
              "payload": {
                "event": "webrtc_signal",
                "payload": {
                  "kind": "offer",
                  "senderId": "peer-user-2",
                  "callType": "VIDEO",
                  "sdp": "v=0\r\no=- 123 2 IN IP4 127.0.0.1"
                }
              }
            }
        """.trimIndent()

        val parsed = SirajCallEngine.parseRealtimeCallSignal(frame, myUserId = "my-user-1")
        assertNotNull(parsed)
        assertEquals("offer", parsed?.kind)
        assertEquals("VIDEO", parsed?.callType)
        assertTrue(parsed?.sdp.orEmpty().startsWith("v=0"))

        // Own echo must be ignored
        assertNull(SirajCallEngine.parseRealtimeCallSignal(frame, myUserId = "peer-user-2"))
        assertEquals("02:05", SirajCallEngine.formatCallDuration(125))
    }

    @Test
    fun buildsAndParsesAllThreeIsolatedAiProviders() {
        val openaiReq = SirajAiEngine.buildRequestJson(AiProviderType.OPENAI_COMPATIBLE, "gpt-4o-mini", "مرحبا")
        assertTrue(openaiReq.contains("gpt-4o-mini"))
        val openaiReply = SirajAiEngine.parseReply(
            AiProviderType.OPENAI_COMPATIBLE,
            """{"choices":[{"message":{"role":"assistant","content":"أهلاً بك في سراج"}}]}""",
        )
        assertEquals("أهلاً بك في سراج", openaiReply)

        val geminiUrl = SirajAiEngine.buildEndpointUrl(
            AiAssistantConfig(enabled = true, provider = AiProviderType.GEMINI, baseUrl = "", modelName = "gemini-2.0-flash"),
            apiKey = "TEST_KEY",
        )
        assertTrue(geminiUrl.contains("gemini-2.0-flash:generateContent?key=TEST_KEY"))
        val geminiReply = SirajAiEngine.parseReply(
            AiProviderType.GEMINI,
            """{"candidates":[{"content":{"parts":[{"text":"ملخص جاهز"}]}}]}""",
        )
        assertEquals("ملخص جاهز", geminiReply)

        val ollamaReply = SirajAiEngine.parseReply(
            AiProviderType.OLLAMA_LOCAL,
            """{"message":{"role":"assistant","content":"رد محلي من Ollama"}}""",
        )
        assertEquals("رد محلي من Ollama", ollamaReply)
    }

    @Test
    fun aiAssistantIsDisabledByDefaultAndNeverStoresSecretKeysInBackupState() {
        val state = SirajState()
        assertFalse(state.aiConfig.enabled)
        val exported = LocalBackupEngine.exportJson(state)
        assertFalse(exported.contains("sk-"))
        assertFalse(exported.contains("apiKey"))
    }
}
