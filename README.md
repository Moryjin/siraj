<div align="center">
  <img src="website/assets/icon.png" alt="شعار سراج — Lantern & Proof" width="104" height="104" />

  <h1>سراج · Siraj Messenger v6.2.0</h1>

  <p>
    <strong>تطبيق مراسلة عربي (Arabic-First RTL + English LTR) مبني بلغة <code>Kotlin 2.1.20</code> و<code>Jetpack Compose Material 3</code> عبر 6 وحدات <code>Gradle</code></strong><br />
    انتقالات شاشة سلسة تدعم RTL · واجهة مستخدم صافية · تشفير طرفي محصّن بـ <code>Google Tink</code> (مع <code>SirajMediaCipher</code> للمرفقات وحذف فوري لـ <code>OPK</code>) · غرف قريبة بدون إنترنت (<code>Wi-Fi</code> و<code>Bluetooth</code>) · مكالمات صوتية موقّعة · ومساعد ذكي اختياري معزول
  </p>

  <p>
    <a href="https://github.com/Moryjin/siraj/actions/workflows/ci.yml">
      <img src="https://github.com/Moryjin/siraj/actions/workflows/ci.yml/badge.svg" alt="Android Kotlin Multi-Module CI" />
    </a>
    <a href="https://github.com/Moryjin/siraj/releases/latest">
      <img src="https://img.shields.io/github/v/release/Moryjin/siraj?color=f59e0b&label=Release&style=flat" alt="Latest Release" />
    </a>
    <img src="https://img.shields.io/badge/Version-v6.2.0-f59e0b?style=flat" alt="Version v6.2.0" />
    <img src="https://img.shields.io/badge/Modules-6%20Kotlin%20Gradle-7f52ff?logo=kotlin&logoColor=white&style=flat" alt="6 Kotlin Modules" />
    <img src="https://img.shields.io/badge/Crypto-Tink%20Primitives%20(In%20Hardening)-d97706?style=flat" alt="Tink Primitives In Hardening" />
    <img src="https://img.shields.io/badge/Calls-WebRTC%20Audio%20(Beta)-3b82f6?style=flat" alt="WebRTC Audio Beta" />
    <a href="LICENSE">
      <img src="https://img.shields.io/badge/License-MIT-0f766e?style=flat" alt="MIT License" />
    </a>
  </p>

  <p>
    <a href="https://github.com/Moryjin/siraj/releases/latest"><strong>⬇️ صفحة الإصدارات (v6.2.0 APK + AAB)</strong></a>
    &nbsp;·&nbsp;
    <a href="https://moryjin.github.io/siraj/"><strong>🌐 الموقع التعريفي (معاينة واجهة ثابتة)</strong></a>
    &nbsp;·&nbsp;
    <a href="README_EN.md"><strong>🇬🇧 English README</strong></a>
    &nbsp;·&nbsp;
    <a href="FEATURE_STATUS.md"><strong>📊 مصفوفة الحالة</strong></a>
    &nbsp;·&nbsp;
    <a href="docs/SELF_HOSTING_DEPLOYMENT.md"><strong>🐳 دليل الاستضافة الذاتية</strong></a>
  </p>

  <br />
  <img src="docs/images/siraj-v5-hero-banner.png" alt="سراج v6.2.0 — بانر تطبيق المراسلة العربي الأصلي بلغة Kotlin" width="100%" />
</div>

<br />

<div dir="rtl" align="right">

> **بيان الشفافية والحدود الحالية (`v6.2.0`):**
> أُغلقت في `v6.2.0` جميع بنود التحصين الحرجة (تخزين `Keystore` fail-closed، قفل خزينة تصاعدي بزمن رتيب، حذف فوري لمفاتيح `OPK`، منع السقوط الصامت لنص خام في `send`/`edit`، مانع إعادة تشغيل مستمر في قاعدة البيانات، تشفير بايتات المرفقات `SirajMediaCipher AES-256-GCM`، توقيع `Ed25519` لإشارات مكالمات `DTLS` مع `ForegroundService` و`AudioFocus` و`ICE restart`، وتمرير مفتاح `Gemini` في `x-goog-api-key` header). ومع ذلك تبقى الحدود التالية موثّقة بشفافية:
> 1. **حدود التشفير (`SirajE2eeProtocol`):** يعتمد حالياً مصافحة `X3DH` أحادية الطلقة مع اشتقاق `HKDF` متماثل ولا يضم بعد `Double Ratchet` (`Post-Compromise Security`)؛ كما أن رسائل المجموعات والقصص والمنشورات تُنقل عبر `TLS` فقط، وقاعدة `Room` المحلية غير مشفّرة بـ `SQLCipher` بعد. راجع [`SECURITY_PLAN.md`](SECURITY_PLAN.md).
> 2. **المكالمات:** تدعم حالياً **الصوت فقط** (`VideoTrack` غير منفّذ بعد) وتحتاج خادم `TURN` مخصص في الشبكات المقيدة ولا تدعم الرنين عبر دفع سحابي والتطبيق مغلق بالكامل.
> 3. **الاستضافة الذاتية (`deploy/docker-compose.yml`):** حزمة أولية (`PostgreSQL 15` + `GoTrue` + `PostgREST` + `Coturn`) ولا تتضمن بعد `supabase/realtime` أو `supabase/storage-api` أو بوابة `Kong`/`Nginx`.
> 4. **حماية الشاشة:** منع لقطات الشاشة (`FLAG_SECURE`) اختياري من الإعدادات، وكشف محاولات الالتقاط يعمل على `Android 14+` محلياً فقط دون إرسال أي بيانات عبر الشبكة.

---

## الحالة الفعلية للوحدات والمزايا في `Siraj v6.2.0`

| المحور | التنفيذ المثبت في الكود | القيود المعروفة حالياً |
| :--- | :--- | :--- |
| **البنية والتخزين** | 6 وحدات `Gradle` + `Room SQLite v4` + `DataStore` + `WorkManager Outbox` + تخزين أسرار `Keystore` fail-closed + اختبارات ترقية حقيقية | قاعدة `Room` غير مشفّرة بـ `SQLCipher` بعد. |
| **التصميم والحركة واللغات** | نظام `:core:ui`، `3` مظاهر × `4` ألوان، خطوط عربية مدمجة، انتقالات تنقّل سلسة تدعم `RTL`، استجابة لمسية للأزرار، وواجهة مستخدم خالية من المصطلحات التقنية | — |
| **الهوية والأجهزة** | تسجيل بالبريد (`Supabase Auth` — `OTP` + رابط تفعيل + استعادة كلمة مرور)، `user_devices`، وتبديل الخادم من الإعدادات | يتصل افتراضياً بسحابة سراج القابلة للتبديل. |
| **المراسلة الحية (`1:1`)** | `Realtime WebSocket`، سحب للرد، تعديل/حذف مشفّر، تحويل، مسودات، تفاعلات، إيصالات قراءة، وبحث شامل | الخادم يرى البيانات الوصفية (`من يراسل من`، الأوقات، الأحجام). |
| **طبقة التشفير** | بدائيات `Google Tink` (`X25519` + `Ed25519` + `HKDF-SHA256` + `AES-256-GCM`)، حذف `OPK`، منع سقوط صامت لنص خام، مانع إعادة تشغيل مستمر، أرقام أمان بـ `keyChangedWarning`، وخزينة `PBKDF2 120k` بقفل تصاعدي رتيب | بلا `Double Ratchet` بعد (`Post-Compromise Security` مخطط لاحقاً). |
| **الوسائط والصوتيات** | تشفير طرفي للبايتات (`SirajMediaCipher AES-256-GCM`) قبل الرفع + سياسة `Storage RLS` (`0011`) + ضغط صور وتسجيل صوتي | مرفقات المجموعات والقصص تعتمد نقل `TLS`. |
| **غرف الشبكة المحلية والبلوتوث** | غرف `Wi-Fi` المحلية والبلوتوث المباشر مع تشفير `SirajLanAead` واكتشاف تلقائي وطابور تخزين وإرسال | يتطلب اختباراً ميدانياً دورياً عبر أجهزة أندرويد مختلفة. |
| **المجموعات والمجتمع** | مجموعات محمية بمهاجر `0011`، موجز منشورات، تعليقات، قصص `24` ساعة، ومتابعة | نصوص المجموعات والقصص غير مشفّرة طرفياً. |
| **مكالمات الصوت** | `WebRTC` صوتي بـ `DTLS-SRTP` + توقيع `Ed25519` لبصمة الإشارة + `SirajCallForegroundService` + `AudioFocus` + معالجة `glare` و`ICE restart` | صوت فقط (لا `VideoTrack`)، ويُنصح بخادم `TURN` للشبكات المقيدة. |
| **الذكاء الاصطناعي المعزول** | `SirajAiEngine` معطّل افتراضياً، معزول عن المحادثات والخزينة (`OpenAI` / `Gemini` عبر `x-goog-api-key` header / `Ollama` محلي) | — |
| **الاستضافة الذاتية والمهاجرات** | قالب `deploy/docker-compose.yml` + سكربت [`scripts/apply_migrations.sh`](scripts/apply_migrations.sh) المرقّم والآمن ضد إعادة التشغيل (`siraj_schema_migrations`) | `docker-compose.yml` ينقصه `Realtime` و`Storage` وبوابة `Kong`/`Nginx`؛ راجع `0001..0009` + `0011`. |

---

## البناء والاختبار للمطورين (`JDK 17` + `Android SDK 35`)

</div>

```bash
git clone https://github.com/Moryjin/siraj.git
cd siraj

# تشغيل اختبارات الوحدة عبر الوحدات الخمس
./gradlew :core:model:test :core:common:test :core:security:testDebugUnitTest :core:database:testDebugUnitTest :app:testDebugUnitTest

# بناء حزمة APK المضغوطة وحزمة AAB
./gradlew :app:assembleRelease :app:bundleRelease
```

<div dir="rtl" align="right">

## الوثائق والترخيص

- [خطة الأمان وحدود البروتوكول (`SECURITY_PLAN.md`)](SECURITY_PLAN.md) · [دليل المهاجرات والترقيم (`supabase/migrations/README.md`)](supabase/migrations/README.md) · [مصفوفة اختبار مهاجر الأمان `0011`](docs/RLS_TEST_MATRIX_0011.md) · [دليل الاستضافة الذاتية](docs/SELF_HOSTING_DEPLOYMENT.md) · [حالة المزايا (`FEATURE_STATUS.md`)](FEATURE_STATUS.md) · [خارطة الطريق (`ROADMAP.md`)](ROADMAP.md) · [البنية المعمارية (`ARCHITECTURE.md`)](ARCHITECTURE.md)
- النسخة الأرشيفية السابقة من `Expo / TypeScript` محفوظة على الفرع [`archive/expo-v3`](https://github.com/Moryjin/siraj/tree/archive/expo-v3).
- مرخّص بموجب رخصة [MIT](LICENSE) — حرّ ومفتوح المصدر، وخالٍ من الإعلانات ومكتبات التتبع و`Google Play Services` / `Firebase`.

</div>
