<div align="center">
  <img src="website/assets/icon.png" alt="شعار سراج — Lantern & Proof" width="104" height="104" />

  <h1>سراج · Siraj Messenger v6.0</h1>

  <p>
    <strong>منصّة تواصل وشبكة اجتماعية عربية أصلية (Arabic-First RTL + English LTR) مبنية بالكامل بلغة <code>Kotlin 2.1</code> و<code>Jetpack Compose Material 3</code> عبر 6 وحدات <code>Gradle</code> معيارية</strong><br />
    تشفير <code>Google Tink E2EE (X25519 + Ed25519 + HKDF + AES-256-GCM)</code> · وسائط وصوتيات <code>MediaRecorder</code> · غرف <code>Wi-Fi LAN AEAD</code> + <code>Bluetooth RFCOMM</code> · مجموعات <code>RBAC</code> · مجتمع وقصص 24 ساعة · مكالمات <code>WebRTC</code> · مساعد ذكاء اصطناعي معزول · استضافة ذاتية <code>Docker Compose</code>
  </p>

  <p>
    <a href="https://github.com/Moryjin/siraj/actions/workflows/ci.yml">
      <img src="https://github.com/Moryjin/siraj/actions/workflows/ci.yml/badge.svg" alt="Android Kotlin Multi-Module CI" />
    </a>
    <a href="https://github.com/Moryjin/siraj/releases/latest">
      <img src="https://img.shields.io/github/v/release/Moryjin/siraj?color=f59e0b&label=Release&style=flat" alt="Latest Release" />
    </a>
    <img src="https://img.shields.io/badge/Roadmap-16%2F16%20Milestones-10b981?style=flat" alt="16/16 Milestones" />
    <img src="https://img.shields.io/badge/Modules-6%20Kotlin%20Gradle-7f52ff?logo=kotlin&logoColor=white&style=flat" alt="6 Kotlin Modules" />
    <img src="https://img.shields.io/badge/Crypto-Tink%20X25519%20%2B%20AES--GCM-f59e0b?style=flat" alt="Tink E2EE" />
    <img src="https://img.shields.io/badge/Calls-WebRTC%20SDK-3b82f6?style=flat" alt="WebRTC SDK" />
    <a href="LICENSE">
      <img src="https://img.shields.io/badge/License-MIT-0f766e?style=flat" alt="MIT License" />
    </a>
  </p>

  <p>
    <a href="https://github.com/Moryjin/siraj/releases/latest"><strong>⬇️ تحميل الإصدار الكامل v6.0.0 للأندرويد (APK + AAB)</strong></a>
    &nbsp;·&nbsp;
    <a href="https://moryjin.github.io/siraj/"><strong>🌐 الموقع التعريفي المباشر</strong></a>
    &nbsp;·&nbsp;
    <a href="README_EN.md"><strong>🇬🇧 English README</strong></a>
    &nbsp;·&nbsp;
    <a href="FEATURE_STATUS.md"><strong>📊 مصفوفة الشفافية</strong></a>
    &nbsp;·&nbsp;
    <a href="docs/SELF_HOSTING_DEPLOYMENT.md"><strong>🐳 الاستضافة الذاتية</strong></a>
  </p>

  <br />
  <img src="docs/images/siraj-v5-hero-banner.png" alt="سراج v6.0 — بانر تطبيق المراسلة العربي الأصلي متعدد الوحدات بلغة Kotlin" width="100%" />
</div>

<br />

<div dir="rtl" align="right">

## 🌟 كل ما تتضمّنه المنصّة في الإصدار `Siraj v6.0.0` (المراحل `M1` → `M16`)

| المحور | التنفيذ الهندسي الحقيقي | المرحلة |
| :--- | :--- | :---: |
| **البنية والتخزين** | 6 وحدات `Gradle` (`:core:model`, `:core:common`, `:core:security`, `:core:database`, `:core:ui`, `:app`) + `Room SQLite v3` (`Migration 1→2→3`) + `Jetpack DataStore` + `WorkManager Outbox` | `M1–M2` ✅ |
| **التصميم والهوية** | نظام تصميم مركزي `:core:ui`، 3 سمات (`فاتح/داكن/AMOLED`) × 4 ألوان تمييز، خطوط عربية مدمجة، `Arabic RTL` + `English LTR`، تخطيط متجاوب للأجهزة اللوحية (`760dp`) | `M3, M14` ✅ |
| **الهوية والأجهزة** | تسجيل بالبريد الإلكتروني (`OTP` + رابط تفعيل + استعادة كلمة المرور)، إدارة الجلسات متعددة الأجهزة (`user_devices`)، تسجيل خروج شامل، ومسح حساب ذاتي | `M4` ✅ |
| **المراسلة الحية** | `Realtime WebSocket` (`INSERT`/`UPDATE`/`DELETE` + مؤشر الكتابة `typing`)، سحب للرد، تعديل وحذف سحابي، تحويل، مسودات، تفاعلات، إيصالات قراءة، وبحث شامل | `M5` ✅ |
| **طبقة التشفير `E2EE`** | مكتبة `Google Tink 1.15.0` القياسية (`X25519` + `Ed25519` + `HKDF-SHA256` + `AES-256-GCM AEAD` + حماية ضد إعادة التشغيل) + أرقام أمان متناظرة من 60 رقمًا و`QR` + خزينة `PBKDF2 120k` + `FLAG_SECURE` | `M6` ✅ |
| **الوسائط والصوتيات** | ضغط صور `BitmapFactory`، تسجيل/تشغيل ملاحظات صوتية (`MediaRecorder`/`MediaPlayer` مع موجات صوتية)، مرفقات ملفات، كاش `LRU 60 MB`، `Supabase Storage`، وعارض صور بملء الشاشة | `M7` ✅ |
| **التواصل بدون إنترنت** | غرف `Wi-Fi LAN` مشفّرة بالكامل بـ `AES-256-GCM AEAD` + اكتشاف `NSD` + نقل `Bluetooth Classic RFCOMM` مشفّر بأذونات `Android 12+` + طابور تخزين وإرسال (`Store-and-Forward`) | `M8` ✅ |
| **المجموعات والصلاحيات** | مجموعات عامة وخاصة، صلاحيات `RBAC` (`مالك`/`مدير`/`مشرف`/`عضو`)، روابط ورموز `QR` (`siraj://group/...`)، وإعلانات مثبّتة (`0008_groups_and_social.sql`) | `M9` ✅ |
| **الشبكة الاجتماعية** | موجز منشورات سحابي ومحلي، تعليقات، قصص تختفي خلال 24 ساعة، متابعة/إلغاء متابعة، خصوصية الجمهور (`عام`/`للمتابعين`)، وإبلاغ فوري | `M10` ✅ |
| **مكالمات الصوت والفيديو** | `stream-webrtc-android` (`PeerConnectionFactory` + إشارات `SDP`/`ICE` عبر `Supabase Realtime` + تحكم `AudioManager`) + خوادم `STUN`/`TURN` قابلة للتخصيص + سجل مكالمات | `M11` ✅ |
| **الاستضافة الذاتية** | حزمة [docker-compose.yml](deploy/docker-compose.yml) (`PostgreSQL 15` + `PostgREST` + `GoTrue` + `Coturn TURN`) + سكربت [apply_migrations.sh](scripts/apply_migrations.sh) + دليل [SELF_HOSTING_DEPLOYMENT.md](docs/SELF_HOSTING_DEPLOYMENT.md) | `M12` ✅ |
| **الذكاء الاصطناعي المعزول** | مساعد اختياري معطّل افتراضيًا (`SirajAiEngine`) معزول تمامًا عن المحادثات والخزينة؛ يدعم `OpenAI-compatible` و `Gemini` و `Ollama` المحلي بمفاتيح مشفّرة في `Android Keystore` | `M13` ✅ |
| **الجودة والإصدار** | اختبارات وحدة متعددة الوحدات (`:core:model`, `:core:common`, `:core:security`, `:core:database`, `:app`) + بناء `Release APK` و `Play AAB` وخريطة `R8` تلقائيًا عبر `GitHub Actions` | `M15–M16` ✅ |

> **⚠️ شفافية هندسية كاملة (Honest Verification Boundaries):**
> 1. طبقة `E2EE` مبنية على خوارزميات `Google Tink` القياسية ومُختبرة باختبارات سلبية وإيجابية، لكنها تتطلب **تدقيقًا تشفيريًا خارجيًا مستقلاً** قبل ادعاء شهادة `E2EE` رسمية.
> 2. نقل `Bluetooth Classic RFCOMM` (`M8`) ومكالمات `WebRTC` (`M11`) مُنفّذة ومبنية بالـ SDKs الأصلية وتجتاز اختبارات الإشارات والوحدة، وتحتاج **اختبارًا ميدانيًا على هاتفي أندرويد فعليين** (مع خادم `TURN` للمكالمات عبر `NAT`).
> 3. لتفعيل جميع المزايا السحابية الجديدة على مشروع `Supabase` الخاص بك، طبّق ملفات المهاجرات في `supabase/migrations/0004..0009`.

---

## ⚡ البناء والاختبار للمطورين (`Gradle 8.13` + `JDK 17`)

</div>

```bash
git clone https://github.com/Moryjin/siraj.git
cd siraj

# تشغيل جميع اختبارات الوحدة عبر الوحدات الخمس
./gradlew :core:model:test :core:common:test :core:security:testDebugUnitTest :core:database:testDebugUnitTest :app:testDebugUnitTest

# بناء حزمة APK المضغوطة وحزمة Google Play AAB
./gradlew :app:assembleRelease :app:bundleRelease
```

<div dir="rtl" align="right">

## 📄 الوثائق والترخيص

- [خطة الـ 16 مرحلة (`ROADMAP.md`)](ROADMAP.md) · [حالة المزايا الصريحة (`FEATURE_STATUS.md`)](FEATURE_STATUS.md) · [دليل الاستضافة الذاتية](docs/SELF_HOSTING_DEPLOYMENT.md) · [خطة الأمان (`SECURITY_PLAN.md`)](SECURITY_PLAN.md) · [البنية المعمارية (`ARCHITECTURE.md`)](ARCHITECTURE.md)
- النسخة الأرشيفية السابقة من `Expo / TypeScript` محفوظة بالكامل على الفرع [`archive/expo-v3`](https://github.com/Moryjin/siraj/tree/archive/expo-v3).
- مرخّص بموجب رخصة [MIT](LICENSE) — حرّ ومفتوح المصدر.

</div>
