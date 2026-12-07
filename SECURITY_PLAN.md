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
| **Brute-Force Lockout** | In-memory only (resets on restart) | **Persistent DataStore lockout** *(note: currently implemented with a fixed `30s` duration in `VaultPinLockout` rather than exponential backoff, using `System.currentTimeMillis()`; tracked in audit `M-03`)* | OWASP Mobile MASVS-AUTH |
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

---

<div dir="rtl" align="right">

## 4. حدود البروتوكول المعروفة (`Known Protocol Limitations — C-04`)

توثّق هذه الفقرة الحالة الفعلية المثبتة في الكود (`core/security/.../SirajE2eeProtocol.kt` و`app/.../SirajViewModel.kt`) لـ `Siraj v6.1.0` و`Siraj Reborn v1.1.0` دون أي ادعاءات تتجاوز الواقع:

1. **مصافحة `X3DH` أحادية الطلقة بدون `Double Ratchet`:**
   - يشتق `SirajE2eeProtocol.encryptMessage` سراً مشتركاً عبر `X25519` ضد `signedPreKey` الثابت للطرف الآخر (مع `OPK` اختياري) دون أي خطوة `DH Ratchet` دورية بين الرسائل.
2. **اشتقاق متماثل فقط (`Symmetric HKDF Chain Step`):**
   - تعتمد خطوة السلسلة الحالية (`deriveRatchetMessageKey(rootKey, chainIndex)`) على اشتقاق `HKDF-SHA256` متماثل من نفس `rootKey` دون تجديد غير متماثل للمفاتيح (`Asymmetric DH Ratchet`).
3. **مفاتيح `OPK` الخاصة لا تُحذف بعد فك التشفير (`C-04`):**
   - لا يحذف الكود (`SirajE2eeProtocol.kt:202-206`) المفتاح الخاص للـ `One-Time PreKey` من `oneTimePreKeyPrivs[opkId]` بعد فك التشفير، كما أن `peerBundleCache[peerHandle]` يعيد استخدام نفس الحزمة المخزّنة مؤقتاً طوال الجلسة.
4. **الأثر المباشر على `Forward Secrecy` و`Post-Compromise Security`:**
   - **لا توجد سرية أمامية حقيقية (`Forward Secrecy`):** إذا اختُرِق جهاز المستقبِل لاحقاً وكُشِفت مفاتيحه (`signedPreKey` ومفاتيح `OPK` غير المحذوفة)، فيمكن فك تشفير الرسائل المشفّرة السابقة التي سُجّلت على الخادم أو عبر الشبكة.
   - **لا يوجد تعافٍ تلقائي بعد الاختراق (`Post-Compromise Security`):** غياب `Double Ratchet` يعني أن اختراق حالة الجلسة لا يتعافى ذاتياً في الرسائل اللاحقة.
5. **حدود أمنية أخرى مرتبطة بالبروتوكول والتشغيل:**
   - **سقوط صامت لنص خام (`C-03`):** يتراجع `sendMessage` صامتاً إلى نص خام عند فشل جلب حزمة المفاتيح، و`editMessage` يرسل النص المعدَّل كنص خام.
   - **منع الإعادة في الذاكرة فقط:** `ReplayWindowTracker` محفوظ في `LinkedHashMap` بالذاكرة (`512` مدخلاً فقط) ويُمسح عند إعادة تشغيل التطبيق.
   - **الأسطح غير المشفّرة طرفياً:** المجموعات، بايتات المرفقات في `siraj-media`، القصص، المنشورات، التعليقات، وقاعدة `Room` المحلية (`SQLCipher` غير مضاف بعد).
   - **تشوير مكالمات `WebRTC` (`C-05`):** بصمات `DTLS` غير موقّعة حالياً وتُبث عبر `Realtime Broadcast` دون قنوات خاصة بـ `RLS`.
   - **حدّ معدل `claim_peer_e2ee_bundle` في مهاجر `0011`:** يحدّ من استنزاف `OPK` الصادر من حساب واحد لكل `(caller, peer)` (`10` طلبات / `10` دقائق)، **لكنه لا يمنع هجمات الاستنزاف الموزَّعة متعددة الحسابات (`Sybil attacks`)**.

</div>
