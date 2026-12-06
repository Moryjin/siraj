package com.app.sirajmessenger.data.qr

import com.google.zxing.BarcodeFormat
import com.google.zxing.EncodeHintType
import com.google.zxing.qrcode.QRCodeWriter
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel
import java.net.URLDecoder
import java.net.URLEncoder
import java.util.Locale

data class QrMatrix(
    val size: Int,
    val bits: BooleanArray,
) {
    fun get(x: Int, y: Int): Boolean = bits[y * size + x]
}

sealed class ParsedSirajInvite {
    data class Handle(val handle: String) : ParsedSirajInvite()
    data class LanRoom(val host: String, val port: Int, val code: String) : ParsedSirajInvite()
}

object QrCodeUtils {
    fun generateMatrix(payload: String): QrMatrix {
        val text = payload.trim().ifBlank { "siraj://" }
        val hints = mapOf(
            EncodeHintType.ERROR_CORRECTION to ErrorCorrectionLevel.M,
            EncodeHintType.MARGIN to 1,
            EncodeHintType.CHARACTER_SET to "UTF-8",
        )
        val matrix = QRCodeWriter().encode(text, BarcodeFormat.QR_CODE, 0, 0, hints)
        val size = matrix.width
        val bits = BooleanArray(size * size)
        for (y in 0 until size) {
            for (x in 0 until size) {
                bits[y * size + x] = matrix.get(x, y)
            }
        }
        return QrMatrix(size = size, bits = bits)
    }

    fun buildHandleInviteUri(handle: String): String {
        val clean = handle.trim().trimStart('@').lowercase(Locale.ROOT).ifBlank { "siraj" }
        return "siraj://add/${URLEncoder.encode(clean, "UTF-8")}"
    }

    fun buildLanInviteUri(hostIp: String, port: Int, roomCode: String): String {
        val encHost = URLEncoder.encode(hostIp.trim(), "UTF-8")
        val encCode = URLEncoder.encode(roomCode.trim().uppercase(Locale.ROOT), "UTF-8")
        return "siraj://lan?host=$encHost&port=$port&code=$encCode"
    }

    fun parseInvite(raw: String): ParsedSirajInvite? {
        val trimmed = raw.trim()
        if (trimmed.isEmpty()) return null

        if (trimmed.lowercase(Locale.ROOT).startsWith("siraj://add/")) {
            val rest = trimmed.substringAfter("siraj://add/").substringBefore('?').substringBefore('#')
            val decoded = runCatching { URLDecoder.decode(rest, "UTF-8") }.getOrDefault(rest)
            val clean = decoded.trim().trimStart('@').lowercase(Locale.ROOT)
            return if (clean.length >= 2) ParsedSirajInvite.Handle("@$clean") else null
        }

        if (trimmed.lowercase(Locale.ROOT).startsWith("siraj://lan?")) {
            val query = trimmed.substringAfter('?')
            val params = query.split('&').mapNotNull { pair ->
                val idx = pair.indexOf('=')
                if (idx <= 0) null
                else pair.substring(0, idx) to runCatching {
                    URLDecoder.decode(pair.substring(idx + 1), "UTF-8")
                }.getOrDefault(pair.substring(idx + 1))
            }.toMap()
            val host = params["host"]?.trim().orEmpty()
            val code = params["code"]?.trim()?.uppercase(Locale.ROOT).orEmpty()
            val port = params["port"]?.toIntOrNull() ?: 41234
            return if (host.isNotBlank() && code.isNotBlank()) {
                ParsedSirajInvite.LanRoom(host = host, port = port, code = code)
            } else null
        }

        val direct = trimmed.trimStart('@').lowercase(Locale.ROOT)
        if (Regex("^[a-z0-9._-]{2,32}$").matches(direct)) {
            return ParsedSirajInvite.Handle("@$direct")
        }
        return null
    }
}
