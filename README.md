<div align="center">
  <img src="website/assets/icon.png" alt="شعار سراج — Lantern & Proof" width="104" height="104" />

  <h1>سراج · Siraj Messenger v5.0</h1>

  <p>
    <strong>منصّة مراسلة عربية أصلية (Arabic-First RTL + English LTR) مبنية بالكامل بلغة <code>Kotlin 2.1</code> و<code>Jetpack Compose Material 3</code> عبر 6 وحدات <code>Gradle</code> معيارية</strong><br />
    حجم <strong>~2.64 MB</strong> فقط · قاعدة <code>Room SQLite + DataStore</code> · تشفير محلي <code>Keystore AES-256-GCM + PBKDF2 120k</code> · طابور <code>WorkManager</code> · سحابة <code>Supabase RLS</code> · غرف <code>LAN NSD</code> بدون إنترنت
  </p>

  <p>
    <a href="https://github.com/Moryjin/siraj/actions/workflows/ci.yml">
      <img src="https://github.com/Moryjin/siraj/actions/workflows/ci.yml/badge.svg" alt="Android Kotlin Multi-Module CI" />
    </a>
    <a href="https://github.com/Moryjin/siraj/releases/latest">
      <img src="https://img.shields.io/github/v/release/Moryjin/siraj?color=f59e0b&label=Release&style=flat" alt="Latest Release" />
    </a>
    <img src="https://img.shields.io/badge/APK-2.64%20MB%20(-95.8%25)-10b981?style=flat" alt="APK 2.64 MB" />
    <img src="https://img.shields.io/badge/Modules-6%20Kotlin%20Gradle-7f52ff?logo=kotlin&logoColor=white&style=flat" alt="6 Kotlin Modules" />
    <img src="https://img.shields.io/badge/Storage-Room%20SQLite%20%2B%20DataStore-3b82f6?style=flat" alt="Room + DataStore" />
    <img src="https://img.shields.io/badge/Security-Keystore%20AES--256--GCM%20%2B%20PBKDF2-f59e0b?style=flat" alt="Keystore AES-256-GCM" />
    <a href="LICENSE">
      <img src="https://img.shields.io/badge/License-MIT-0f766e?style=flat" alt="MIT License" />
    </a>
  </p>

  <p>
    <a href="https://github.com/Moryjin/siraj/releases/latest"><strong>⬇️ تحميل الإصدار الكامل v5.0.0 للأندرويد (APK)</strong></a>
    &nbsp;·&nbsp;
    <a href="https://moryjin.github.io/siraj/"><strong>🌐 الموقع التعريفي المباشر</strong></a>
    &nbsp;·&nbsp;
    <a href="README_EN.md"><strong>🇬🇧 English README</strong></a>
    &nbsp;·&nbsp;
    <a href="FEATURE_STATUS.md"><strong>📊 حالة المزايا الصريحة</strong></a>
    &nbsp;·&nbsp;
    <a href="https://github.com/Moryjin/siraj/tree/archive/expo-v3"><strong>📦 أرشيف Expo v3</strong></a>
  </p>

  <br />
  <img src="docs/images/siraj-v5-hero-banner.png" alt="سراج v5.0 — بانر تطبيق المراسلة العربي الأصلي متعدد الوحدات بلغة Kotlin" width="100%" />
</div>

<br />

<div dir="rtl" align="right">

## 🚀 قفزة `Siraj v5.0` — مقارنة الأجيال

تطوّر **سراج** من نموذج `Expo / React Native` ثقيل (`63.56 MB`) إلى **تطبيق أندرويد أصلي كامل متعدد الوحدات (`6 Modules`)** يجمع سرعة `Jetpack Compose` وصلابة `Room SQLite` وتشفير `Android Keystore` بحجم لا يتجاوز **2.64 MB**:

| المعيار | الجيل القديم (`Expo v3.1`) | الجيل الرابع (`Kotlin v4.0`) | الجيل الخامس الكامل (`Siraj v5.0`) |
| :--- | :--- | :--- | :--- |
| **حجم ملف `APK` النهائي** | `63.56 MB` | `2.31 MB` | **`~2.64 MB`** (مع `Room` + `DataStore` + `WorkManager` + 6 وحدات!) |
| **البنية البرمجية** | JS/TS أحادي | وحدة `:app` واحدة | **6 وحدات `Gradle` مستقلة** (`model`, `common`, `security`, `database`, `ui`, `app`) |
| **التخزين المحلي** | `AsyncStorage` | ملف `JSON` واحد | **`Room SQLite` (6 جداول مفهرسة + `outbox_queue`) + `Jetpack DataStore`** |
| **حماية الخزينة والتوكنات** | `SHA-256` بسيط | `SharedPreferences` | **`Android Keystore AES-256-GCM` + `PBKDF2 120k` + قفل دائم + `FLAG_SECURE`** |
| **النسخ الاحتياطي** | `JSON` نصّي | `JSON` نصّي | **نسخ احتياطي مشفّر بكلمة مرور (`AES-256-GCM`) + استعادة متوافقة** |
| **تجربة المحادثة** | أساسية | ردود وتفاعلات | **تجميع فقاعات، سحب أفقي للرد، تعديل، حذف سحابي، تحويل، مسودات، تثبيت، بحث شامل** |
| **المزامنة غير المتصلة** | لا يوجد | تسقط عند انقطاع النت | **طابور `Room Outbox` + `WorkManager` تلقائي + إعادة اتصال `WebSocket` تلقائية** |
| **الهوية والسمات** | عربية `RTL` | 3 سمات | **3 سمات (`فاتح/داكن/AMOLED`) + 4 ألوان تمييز + تبديل `العربية RTL / English LTR`** |

---

## ✨ أبرز المزايا الجاهزة والعاملة فعلياً في `v5.0.0`

- **💬 تجربة محادثة أصلية فائقة السلاسة:**
  - **السحب الأفقي للرد (`Swipe-to-Reply`)** بحركة نابضية، وتجميع تلقائي للفقاعات المتتالية، وفواصل تواريخ (`اليوم` / `أمس`).
  - **تعديل الرسائل** بوسم `(معدّلة)`، **حذف سحابي ومحلي (`DELETE`)**، **تحويل الرسائل** بين المحادثات، **حفظ المسودات تلقائياً**، **شريط الرسائل المثبّتة**، **البحث الشامل (`GlobalSearchScreen`)** والبحث داخل المحادثة مع عزل محادثات الخزينة تلقائياً.
- **☁️ حساب سحابي بالبريد الإلكتروني بدون رقم هاتف:**
  - تسجيل ودخول عبر `Supabase Auth` (تأكيد مزدوج بالرمز الرقمي `OTP` أو بضغطة واحدة عبر رابط التفعيل + **استعادة كلمة المرور عبر البريد**).
  - مراسلة فورية عبر `WebSocket Realtime` مع **إعادة اتصال تلقائية (`Exponential Backoff`)** وطابور **`WorkManager`** يُرسل الرسائل المعلّقة فور عودة الإنترنت.
  - لا نطلب رقم هاتفك لحماية خصوصيتك وإبقاء الخدمة مجانية 100%؛ تعرّف على أصدقائك بـ `@siraj_id` أو بطاقة `QR` (`siraj://add/...`).
- **🔐 أمان محلي معزّز بمعايير قياسية:**
  - تشفير توكنات الجلسة بمفتاح العتاد `Android Keystore AES-256-GCM`.
  - خزينة خاصة برمز `PIN` مجزّأ بـ `PBKDF2WithHmacSHA256` (`120,000` دورة) وقفل محاولات دائم عبر إعادة التشغيل.
  - تفعيل حقيقي لحماية الشاشة `WindowManager.LayoutParams.FLAG_SECURE` + نسخ احتياطية مشفّرة بـ `AES-256-GCM`.
- **📡 غرف `LAN` بدون إنترنت + اكتشاف تلقائي (`NSD`):**
  - أنشئ غرفة على نفس شبكة `Wi-Fi` بكود `SIRAJ-XXXX` وتظهر تلقائياً للأجهزة القريبة عبر `Android NsdManager` (`_siraj._tcp.`) أو بمسح رمز `QR` (`siraj://lan?...`) مع دعم الروابط العميقة المباشرة.

> **⚠️ شفافية هندسية كاملة:** لا ندّعي اكتمال ما لم يُختبر بعد! التشفير الطرفي المتقدم (`E2EE` بـ `X3DH / Double Ratchet`)، ومشاركة الوسائط والصوتيات، والبلوتوث/`Wi-Fi Direct`، والمكالمات (`WebRTC`)، والمجموعات المتقدمة مجدولة بوضوح في [ROADMAP.md](ROADMAP.md) و[FEATURE_STATUS.md](FEATURE_STATUS.md).

---

## 🧭 البنية المعمارية متعددة الوحدات (`6 Gradle Modules`)

</div>

```mermaid
flowchart TD
    APP[":app\nMainActivity (FLAG_SECURE + DeepLinks)\nSirajViewModel · Screens · WorkManager Outbox"]

    APP --> UI[":core:ui\nSirajTheme (3 Modes × 4 Accents)\nArabic RTL / English LTR · Design System"]
    APP --> DB[":core:database\nRoom SQLite (6 Tables + Outbox)\nJetpack DataStore · Auto v4 Migration"]
    APP --> SEC[":core:security\nAndroid Keystore AES-256-GCM\nPBKDF2 120k · Encrypted Backups"]
    APP --> COM[":core:common\nZXing QR Matrix · siraj:// Parser"]
    APP --> MOD[":core:model\nPure Kotlin Domain Models (KMP-Ready)"]
    APP --> CLOUD[("Supabase PostgreSQL + RLS\nAuth OTP/Link/Recover · Realtime WS")]
    APP --> LAN["LanRoomEngine\nTCP Sockets + Android NSD (_siraj._tcp.)"]

    UI --> MOD
    UI --> COM
    DB --> MOD
    DB --> SEC
    SEC --> MOD
    COM --> MOD
```

<div dir="rtl" align="right">

---

## ⚡ البناء والاختبار للمطورين (`Gradle 8.13` + `JDK 17`)

</div>

```bash
git clone https://github.com/Moryjin/siraj.git
cd siraj

# تشغيل اختبارات الوحدة لجميع الوحدات الست (JVM + Android)
./gradlew :core:model:test :core:common:test :core:security:testDebugUnitTest :core:database:testDebugUnitTest :app:testDebugUnitTest

# بناء حزمة Android Release APK المصغّرة بـ R8 (~2.64 MB)
./gradlew :app:assembleRelease
```

<div dir="rtl" align="right">

> 💡 **تريد التجربة الفورية على هاتفك؟** حمّل أحدث ملف `APK` جاهز مباشرة من [صفحة الإصدارات (Releases)](https://github.com/Moryjin/siraj/releases/latest) لأجهزة `Android 7.0+`.

---

## 📚 خريطة الوثائق الهندسية الكاملة

| الوثيقة | المحتوى |
| :--- | :--- |
| 🔍 [PROJECT_AUDIT.md](PROJECT_AUDIT.md) | التدقيق الفني الكامل للمستودع والعلل التي تم كشفها وإصلاحها |
| 🧭 [ARCHITECTURE.md](ARCHITECTURE.md) | المعمارية متعددة الوحدات وتصميم قاعدة `Room` والتدفق |
| 🗺️ [ROADMAP.md](ROADMAP.md) | خارطة الـ 16 مرحلة من التأسيس حتى المنصة الكاملة |
| 📊 [FEATURE_STATUS.md](FEATURE_STATUS.md) | الحالة الحقيقية الصريحة لكل ميزة (`REAL` / `PARTIAL` / `NOT IMPLEMENTED`) |
| 🔐 [SECURITY_PLAN.md](SECURITY_PLAN.md) | نموذج التهديدات والتشفير القياسي وخطة `E2EE` المستقبلية |
| 🎨 [UI_DESIGN_GUIDE.md](UI_DESIGN_GUIDE.md) | دليل نظام التصميم *«السراج واليقين»* والخطوط والسمات |
| 🗄️ [supabase/migrations/](supabase/migrations/0004_harden_rls_and_outbox_idempotency.sql) | مهاجرات `PostgreSQL` وسياسات `RLS` المحصّنة (`0001`–`0004`) |
| 📦 [archive/expo-v3](https://github.com/Moryjin/siraj/tree/archive/expo-v3) | أرشيف النسخة التاريخية (`Expo / TypeScript v3.1`) محفوظ بالكامل |

---

## ⚖️ الترخيص

مشروع عربي مفتوح المصدر من ليبيا · تطوير **عبدالعظيم الشريقي** · مرخّص تحت رخصة [MIT](LICENSE).

</div>
