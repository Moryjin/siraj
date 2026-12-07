<div align="center">
  <img src="website/assets/icon.png" alt="شعار سراج — Lantern & Proof" width="104" height="104" />

  <h1>سراج · Siraj Messenger v6.2.0</h1>

  <p>
    <strong>تطبيق مراسلة عربي (Arabic-First RTL + English LTR) مبني بلغة <code>Kotlin 2.1.20</code> و<code>Jetpack Compose Material 3</code> عبر 6 وحدات <code>Gradle</code></strong><br />
    بنيت طبقة التشفير الأولية على بدائيات <code>Google Tink 1.15.0</code> · وسائط وصوتيات <code>MediaRecorder</code> · غرف <code>Wi-Fi LAN</code> و<code>Bluetooth RFCOMM</code> · مجموعات · مجتمع وقصص 24 ساعة · مكالمات صوتية <code>WebRTC</code> · مساعد ذكاء اصطناعي معزول اختياري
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

> **⚠️ بيان الشفافية والحدود الحالية (`v6.2.0` — قيد التحصين الأمني):**
> لا يدّعي المشروع حالياً شهادة تشفير طرفي كامل (`E2EE`) ولا جاهزية إنتاجية نهائية قبل إغلاق البنود الموثّقة أدناه:
> 1. **حدود التشفير (`SirajE2eeProtocol`):** يستخدم بدائيات `Google Tink 1.15.0` (`X25519`, `Ed25519`, `HKDF-SHA256`, `AES-256-GCM`) في مصافحة `X3DH` أحادية الطلقة مع اشتقاق `HKDF` متماثل لرسائل `1:1` عند توفر حزمة مفاتيح الطرف الآخر، **لكنه حالياً** بلا `Double Ratchet` ولا يحذف مفاتيح `OPK` الخاصة بعد فك التشفير (`C-04` — ما يعني عدم تحقق `Forward Secrecy` ولا `Post-Compromise Security`)، كما يتراجع صامتاً إلى نص خام عند تعذّر جلب الحزمة ولا يشفّر تعديل الرسائل (`editMessage`)، ورسائل المجموعات والقصص والمنشورات تُنقل عبر `TLS` فقط، وقاعدة `Room` المحلية غير مشفّرة (`SQLCipher` غير مفعّل). راجع تفاصيل حدود البروتوكول في [`SECURITY_PLAN.md`](SECURITY_PLAN.md).
> 2. **الوسائط (`siraj-media`) والمهاجرات:** بايتات الصور والمذكرات الصوتية والملفات تُرفع حالياً دون تشفير طرفي؛ وقد أُعدّ مهاجر التحصين الإضافي [`0011_security_rls_hardening.sql`](supabase/migrations/0011_security_rls_hardening.sql) (متطابق حرفياً في `siraj` و`siraj-reborn`، مع ملف [`rollback`](supabase/migrations/rollback/0011_security_rls_hardening.rollback.sql) ودليل المهاجرات [`supabase/migrations/README.md`](supabase/migrations/README.md) ومصفوفة الاختبار [`docs/RLS_TEST_MATRIX_0011.md`](docs/RLS_TEST_MATRIX_0011.md)) لتقييد القراءة بعضوية المحادثة قبل الانتقال لاحقاً لتشفير بايتات المرفقات.
> 3. **المكالمات (`WebRTC`):** تدعم حالياً **الصوت فقط** (`createAudioTrack`) ولا تحتوي على مسار فيديو (`VideoTrack` غير منفّذ بعد)؛ كما تفتقر حالياً إلى خادم `TURN` افتراضي، والرنين والتطبيق مغلق (`Foreground Service` / `Telecom` / دفع)، وتوقيع بصمة `DTLS` في التشوير.
> 4. **الاستضافة الذاتية (`deploy/docker-compose.yml`):** حزمة أولية (`PostgreSQL 15` + `GoTrue` + `PostgREST` + `Coturn`) **غير كافية وحدها لتشغيل جميع ميزات التطبيق** لأنها لا تتضمن بعد `supabase/realtime` ولا `supabase/storage-api` ولا بوابة موحّدة (`Kong`/`Nginx`).
> 5. **حماية الشاشة والردود الساخرة:** `FLAG_SECURE` مفعّل اختيارياً، بينما كشف محاولات السكرين شوت (`ScreenCaptureCallback`) يعمل على **`Android 14+` فقط** ويعرض **بطاقة محلية واحدة** من أصل `100` جملة عربية بعد أكثر من `3` محاولات دون إرسال أي شيء عبر الشبكة.

---

## الحالة الفعلية للوحدات والمزايا في `Siraj v6.2.0`

| المحور | التنفيذ المثبت في الكود | القيود المعروفة حالياً |
| :--- | :--- | :--- |
| **البنية والتخزين** | 6 وحدات `Gradle` (`:core:model`, `:core:common`, `:core:security`, `:core:database`, `:core:ui`, `:app`) + `Room SQLite v3` + `DataStore` + `WorkManager Outbox` | قاعدة `Room` غير مشفّرة (`SQLCipher` غير مضاف)؛ `SirajStorage` قد يسقط لنص خام إن تعثر `AndroidKeyStore`. |
| **التصميم واللغات** | نظام تصميم `:core:ui`، `3` سمات (`فاتح`/`داكن`/`AMOLED`) × `4` ألوان تمييز، خطوط عربية مدمجة، `Arabic RTL` + `English LTR` | — |
| **الهوية والأجهزة** | تسجيل بالبريد (`Supabase Auth` — `OTP` + رابط تفعيل + استعادة كلمة مرور)، `user_devices`، وتبديل خادم `Supabase` من الإعدادات | يتصل افتراضياً بخادم `Supabase` مضمّن قابل للتغيير من الإعدادات. |
| **المراسلة الحية (`1:1`)** | `Realtime WebSocket` (`INSERT`/`UPDATE`/`DELETE` + `typing`)، سحب للرد، تعديل/حذف سحابي، تحويل، مسودات، تفاعلات، إيصالات قراءة، وبحث | تعديل الرسائل يرسل نصاً خاماً حالياً؛ الخادم يرى البيانات الوصفية (`من يراسل من`، الأوقات، الأحجام). |
| **طبقة التشفير الأولية** | بدائيات `Google Tink 1.15.0` (`X25519` + `Ed25519` + `HKDF-SHA256` + `AES-256-GCM`) + أرقام أمان من `60` رقماً + خزينة `PBKDF2 120k` + نسخ احتياطية مشفّرة | مصافحة `X3DH` بلا `Double Ratchet` واشتقاق متماثل فقط ومفاتيح `OPK` لا تُحذف بعد فك التشفير (لا `Forward Secrecy` حقيقياً؛ انظر `SECURITY_PLAN.md`)، سقوط صامت لنص خام، `ReplayWindowTracker` في الذاكرة فقط، وقفل الخزينة ثابت (`30` ثانية). |
| **الوسائط والصوتيات** | ضغط صور `BitmapFactory`، تسجيل/تشغيل صوت `MediaRecorder`/`MediaPlayer`، مرفقات عبر `FileProvider`، ورفع إلى `Supabase Storage` | بايتات المرفقات غير مشفّرة طرفياً حالياً؛ يتطلب تطبيق مهاجر `0011` لتقييد `Storage RLS`. |
| **غرف الشبكة المحلية والبلوتوث** | غرف `Wi-Fi LAN` (`TCP` + `NsdManager`) ونقل `Bluetooth Classic RFCOMM` باستخدام `SirajLanAead` وطابور تخزين وإرسال | اشتقاق المفتاح من كود الغرفة عبر `HKDF` أحادي دون إبطاء (`KDF`)؛ يتطلب اختباراً ميدانياً على جهازين فعليين. |
| **المجموعات والمجتمع** | مجموعات (`0008`)، موجز منشورات، تعليقات، قصص `24` ساعة، ومتابعة | نصوصها غير مشفّرة طرفياً؛ يتطلب تطبيق مهاجر `0011` لسد ثغرات تصعيد `role` وانتحال `author_handle` وتعليقات المتابعين. |
| **مكالمات الصوت (`WebRTC`)** | `stream-webrtc-android` (مسار صوتي عبر `DTLS-SRTP` + تشوير `SDP`/`ICE` عبر `Supabase Realtime Broadcast` + `STUN` افتراضي) | صوت فقط (لا `VideoTrack`)، لا رنين والتطبيق مغلق، لا `TURN` افتراضي، لا `ICE restart`/`glare`، والتشوير غير موقّع. |
| **الذكاء الاصطناعي المعزول** | `SirajAiEngine` معطّل افتراضياً (`enabled = false`)، معزول عن المحادثات والخزينة (`OpenAI-compatible` / `Gemini` / `Ollama` محلي) | مفتاح `Gemini` يُمرَّر حالياً ضمن `URL` (مخطط لنقله إلى `Header`). |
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
