# Siraj — Security & Cryptography Plan (`SECURITY_PLAN.md`)

> **Core Rule:** Never invent custom encryption algorithms. Never expose private keys or secrets in logs, source code, or unencrypted backups. Never claim E2EE is complete until audited protocol libraries pass test vectors and security review.

---

## 1. Threat Model

Siraj protects users against:
1. **Local Device Compromise / Shoulder Surfing:** Unauthorized access to vaulted conversations, screenshots, unencrypted local token theft, and brute-force PIN guessing.
2. **Untrusted Network / MITM:** Passive eavesdropping on Wi-Fi/cellular networks and rogue peers on local Wi-Fi LANs.
3. **Cloud Backend Compromise / Cross-Tenant Leakage:** Unauthorized SQL access to other users' conversations, privilege escalation via `SECURITY DEFINER` RPCs, and API abuse.
4. **Backup Leakage & Tampering:** Exposure of conversation history if a backup file is shared or stored in cloud drives.

---

## 2. Implemented & Immediate Milestone 2 Hardening

| Control | Current (`v4.0.1`) | Milestone 2 Upgrade (`v5.0-foundation`) | Standard Used |
| :--- | :--- | :--- | :--- |
| **Vault PIN KDF** | 1-round salted `SHA-256` | **`PBKDF2WithHmacSHA256`** (`120,000` iterations, 16-byte `SecureRandom` salt, constant-time compare) + automatic upgrade of legacy `v4$` hashes | NIST SP 800-132 / OWASP |
| **Brute-Force Lockout** | In-memory only (resets on restart) | **Persistent DataStore lockout** with exponential cooldown across restarts | OWASP Mobile MASVS-AUTH |
| **Local Session Tokens** | Plain `SharedPreferences` | **Android Keystore AES-256-GCM** wrapped encryption (`KeyGenParameterSpec`, `PURPOSE_ENCRYPT|DECRYPT`, `BLOCK_MODE_GCM`, `ENCRYPTION_PADDING_NONE`) | Android Keystore System |
| **Local Backups** | Plaintext JSON + FNV checksum | **Password-Encrypted Backups (`AES-256-GCM` + `PBKDF2WithHmacSHA256` 120k + 96-bit IV + 128-bit GCM tag)** with backward-compatible verified plaintext import | NIST SP 800-38D |
| **Screenshot Prevention** | Not enforced in `MainActivity` | **Real `WindowManager.LayoutParams.FLAG_SECURE`** controlled by persisted privacy setting (enabled by default in Vault & Privacy mode) | Android WindowManager |
| **Cloud Authorization** | Supabase RLS on all 7 tables + `anon` revoked on `SECURITY DEFINER` RPCs | Preserved + extended for new tables (`user_devices`, `e2ee_prekeys`, `groups`) | PostgreSQL RLS |
| **Client Secrets Hygiene** | Zero `service_role` or private keys in repo (`allowBackup="false"`) | Preserved + ProGuard strips verbose debug logs in release builds | OWASP MASVS-STORAGE |

---

## 3. Milestone 6: True End-to-End Encryption (E2EE) Roadmap

Siraj **does not claim E2EE** in `v4.0.x` or Milestone 2. True E2EE will be delivered in **Milestone 6** with:
1. **Protocol Selection:** Standard **X3DH + Double Ratchet** (or MLS for groups) using an independently audited library (e.g., `libsignal-android` / Vodozemac JNI bindings) — zero custom cryptographic primitives.
2. **Key Lifecycle:**
   - Per-device Curve25519 identity keypair generated on-device; private key never leaves Android Keystore / encrypted keystore DB.
   - Signed prekeys rotated periodically + one-time prekeys replenished automatically.
   - Safety number / QR fingerprint verification screen for out-of-band identity verification.
3. **Encrypted Local Database:** Migrate Room SQLite to **SQLCipher** (`net.zetetic:sqlcipher-android`) with database passphrase wrapped by Android Keystore.
4. **Encrypted Media:** Random per-attachment 256-bit AES-GCM key + SHA-256 digest encrypted inside the E2EE message envelope; cloud storage holds only ciphertext blobs.
5. **Encrypted LAN / Offline Transport (Milestone 8):** Ephemeral X25519 key agreement authenticated by peer identity / room PAKE + AES-256-GCM framing with monotonic nonces for replay protection.
6. **Verification Gate:** Known-answer protocol test vectors, replay/tamper negative tests, zero-leakage log audit, and explicit security review before flipping E2EE status to `REAL`.
