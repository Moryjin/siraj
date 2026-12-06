package com.app.sirajmessenger.data.local

import android.content.Context
import com.app.sirajmessenger.data.model.SirajState
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.encodeToString
import java.io.File

class SirajStorage(context: Context) {
    private val appContext = context.applicationContext
    private val stateFile = File(appContext.filesDir, "siraj_state_v4.json")
    private val prefs = appContext.getSharedPreferences("siraj_secure_prefs_v4", Context.MODE_PRIVATE)

    suspend fun loadState(): SirajState = withContext(Dispatchers.IO) {
        if (!stateFile.exists()) return@withContext SirajState()
        try {
            val raw = stateFile.readText(Charsets.UTF_8)
            LocalBackupEngine.json.decodeFromString<SirajState>(raw)
        } catch (_: Exception) {
            SirajState()
        }
    }

    suspend fun saveState(state: SirajState) = withContext(Dispatchers.IO) {
        val tmp = File(appContext.filesDir, "siraj_state_v4.json.tmp")
        tmp.writeText(LocalBackupEngine.json.encodeToString(state), Charsets.UTF_8)
        tmp.renameTo(stateFile)
    }

    fun saveVaultPin(pin: String) {
        prefs.edit().putString(KEY_VAULT_PIN, VaultCrypto.hashPin(pin)).apply()
    }

    fun hasVaultPin(): Boolean = !prefs.getString(KEY_VAULT_PIN, null).isNullOrBlank()

    fun verifyVaultPin(pin: String): Boolean =
        VaultCrypto.verifyPin(pin, prefs.getString(KEY_VAULT_PIN, null))

    fun saveCloudSession(accessToken: String, refreshToken: String, userId: String, email: String) {
        prefs.edit()
            .putString(KEY_ACCESS_TOKEN, accessToken)
            .putString(KEY_REFRESH_TOKEN, refreshToken)
            .putString(KEY_USER_ID, userId)
            .putString(KEY_USER_EMAIL, email)
            .apply()
    }

    fun loadCloudSession(): CloudSessionTokens? {
        val access = prefs.getString(KEY_ACCESS_TOKEN, null) ?: return null
        val refresh = prefs.getString(KEY_REFRESH_TOKEN, null) ?: return null
        val uid = prefs.getString(KEY_USER_ID, null) ?: return null
        val email = prefs.getString(KEY_USER_EMAIL, null).orEmpty()
        return CloudSessionTokens(access, refresh, uid, email)
    }

    fun clearCloudSession() {
        prefs.edit()
            .remove(KEY_ACCESS_TOKEN)
            .remove(KEY_REFRESH_TOKEN)
            .remove(KEY_USER_ID)
            .remove(KEY_USER_EMAIL)
            .apply()
    }

    fun saveCustomSupabaseConfig(url: String, key: String) {
        prefs.edit()
            .putString(KEY_CUSTOM_SUPA_URL, url.trim().trimEnd('/'))
            .putString(KEY_CUSTOM_SUPA_KEY, key.trim())
            .apply()
    }

    fun loadCustomSupabaseConfig(): Pair<String, String>? {
        val url = prefs.getString(KEY_CUSTOM_SUPA_URL, null)
        val key = prefs.getString(KEY_CUSTOM_SUPA_KEY, null)
        return if (!url.isNullOrBlank() && !key.isNullOrBlank()) url to key else null
    }

    fun clearCustomSupabaseConfig() {
        prefs.edit()
            .remove(KEY_CUSTOM_SUPA_URL)
            .remove(KEY_CUSTOM_SUPA_KEY)
            .apply()
    }

    suspend fun wipeAllLocalData() = withContext(Dispatchers.IO) {
        prefs.edit().clear().commit()
        if (stateFile.exists()) stateFile.delete()
        appContext.cacheDir.listFiles()?.forEach { it.deleteRecursively() }
    }

    data class CloudSessionTokens(
        val accessToken: String,
        val refreshToken: String,
        val userId: String,
        val email: String,
    )

    companion object {
        private const val KEY_VAULT_PIN = "vault_pin_hash"
        private const val KEY_ACCESS_TOKEN = "cloud_access_token"
        private const val KEY_REFRESH_TOKEN = "cloud_refresh_token"
        private const val KEY_USER_ID = "cloud_user_id"
        private const val KEY_USER_EMAIL = "cloud_user_email"
        private const val KEY_CUSTOM_SUPA_URL = "custom_supabase_url"
        private const val KEY_CUSTOM_SUPA_KEY = "custom_supabase_key"
    }
}
