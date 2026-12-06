package com.app.sirajmessenger.data.local

import java.security.MessageDigest
import java.security.SecureRandom

object VaultCrypto {
    private val random = SecureRandom()

    fun isValidPin(pin: String): Boolean = Regex("^\\d{4,8}$").matches(pin)

    fun hashPin(pin: String, saltHex: String? = null): String {
        val salt = saltHex ?: ByteArray(16).also { random.nextBytes(it) }.toHex()
        val digest = MessageDigest.getInstance("SHA-256")
            .digest("$salt:$pin:siraj-vault-v4".toByteArray(Charsets.UTF_8))
            .toHex()
        return "v4\$$salt\$$digest"
    }

    fun verifyPin(pin: String, storedRecord: String?): Boolean {
        if (storedRecord.isNullOrBlank()) return false
        val parts = storedRecord.split('$')
        if (parts.size != 3 || parts[0] != "v4") return false
        val expected = hashPin(pin, parts[1])
        return constantTimeEquals(expected, storedRecord)
    }

    private fun constantTimeEquals(a: String, b: String): Boolean {
        if (a.length != b.length) return false
        var diff = 0
        for (i in a.indices) {
            diff = diff or (a[i].code xor b[i].code)
        }
        return diff == 0
    }

    private fun ByteArray.toHex(): String = joinToString("") { "%02x".format(it) }
}

class VaultPinLockout(
    private val maxAttempts: Int = 5,
    private val lockDurationMs: Long = 30_000L,
) {
    private var failedAttempts = 0
    private var lockedUntilMs = 0L

    data class Status(
        val locked: Boolean,
        val remainingSeconds: Long,
        val attemptsLeft: Int,
    )

    fun getStatus(nowMs: Long = System.currentTimeMillis()): Status {
        if (nowMs < lockedUntilMs) {
            val secs = ((lockedUntilMs - nowMs) + 999L) / 1000L
            return Status(locked = true, remainingSeconds = secs.coerceAtLeast(1L), attemptsLeft = 0)
        }
        if (lockedUntilMs != 0L && nowMs >= lockedUntilMs) {
            failedAttempts = 0
            lockedUntilMs = 0L
        }
        return Status(
            locked = false,
            remainingSeconds = 0L,
            attemptsLeft = (maxAttempts - failedAttempts).coerceAtLeast(0),
        )
    }

    fun recordSuccess() {
        failedAttempts = 0
        lockedUntilMs = 0L
    }

    fun recordFailure(nowMs: Long = System.currentTimeMillis()): Status {
        failedAttempts += 1
        if (failedAttempts >= maxAttempts) {
            lockedUntilMs = nowMs + lockDurationMs
            return getStatus(nowMs)
        }
        return getStatus(nowMs)
    }
}
