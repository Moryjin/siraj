package com.app.sirajmessenger.data.local

import com.app.sirajmessenger.data.model.SIRAJ_SCHEMA_VERSION
import com.app.sirajmessenger.data.model.SirajBackupEnvelope
import com.app.sirajmessenger.data.model.SirajBackupStats
import com.app.sirajmessenger.data.model.SirajState
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json

sealed class BackupParseResult {
    data class Success(
        val state: SirajState,
        val stats: SirajBackupStats,
        val exportedAtMs: Long,
    ) : BackupParseResult()

    data class Failure(val error: String) : BackupParseResult()
}

object LocalBackupEngine {
    val json = Json {
        ignoreUnknownKeys = true
        encodeDefaults = true
        prettyPrint = true
    }

    private val compactJson = Json {
        ignoreUnknownKeys = true
        encodeDefaults = true
        prettyPrint = false
    }

    fun computeChecksum(payload: String): String {
        var h1 = 0x811c9dc5.toInt()
        var h2 = 0x9e3779b9.toInt()
        for (i in payload.indices) {
            val code = payload[i].code
            h1 = (h1 xor code) * 0x01000193
            h2 = (h2 xor (code + ((i + 1) and 0xff))) * 0x85ebca6b.toInt()
        }
        return "%08x%08x".format(h1, h2)
    }

    fun computeStats(state: SirajState): SirajBackupStats = SirajBackupStats(
        chats = state.chats.size,
        messages = state.chats.sumOf { it.messages.size },
        posts = state.posts.size,
    )

    fun exportJson(state: SirajState, exportedAtMs: Long = System.currentTimeMillis()): String {
        val normalized = state.copy(schemaVersion = SIRAJ_SCHEMA_VERSION)
        val payload = compactJson.encodeToString(normalized)
        val envelope = SirajBackupEnvelope(
            format = "siraj-backup",
            version = SIRAJ_SCHEMA_VERSION,
            exportedAtMs = exportedAtMs,
            stats = computeStats(normalized),
            checksum = computeChecksum(payload),
            data = normalized,
        )
        return json.encodeToString(envelope)
    }

    fun importJson(raw: String): BackupParseResult {
        val envelope = try {
            json.decodeFromString<SirajBackupEnvelope>(raw)
        } catch (_: Exception) {
            return BackupParseResult.Failure("الملف ليس نسخة احتياطية صالحة بصيغة سراج JSON.")
        }

        if (envelope.format != "siraj-backup") {
            return BackupParseResult.Failure("صيغة الملف غير مدعومة كنسخة احتياطية من سراج.")
        }

        val recomputed = computeChecksum(compactJson.encodeToString(envelope.data))
        if (envelope.checksum.isNotBlank() && envelope.checksum != recomputed) {
            return BackupParseResult.Failure("فشل التحقق من سلامة الملف؛ ربما يكون تالفاً أو معدّلاً.")
        }

        val cleanState = envelope.data.copy(schemaVersion = SIRAJ_SCHEMA_VERSION)
        return BackupParseResult.Success(
            state = cleanState,
            stats = computeStats(cleanState),
            exportedAtMs = envelope.exportedAtMs,
        )
    }
}
