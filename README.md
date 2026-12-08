<div align="center">
  <img src="website/assets/icon.png" alt="شعار سراج — Siraj" width="112" height="112" />

  <h1>سراج · Siraj Messenger</h1>

  <p>
    <strong>إصدار «الزجاج السائل v8.0» · تصميم <code>Apple Liquid Glass</code> (مظلم ونهاري) · 100% خالٍ من الذكاء الاصطناعي (<code>Zero-AI</code>) · شريط تابلت تكيّفي · توقيع دائم <code>RSA-2048</code></strong><br />
    تشفير محصّن بـ <code>Google Tink</code> (مع <code>SirajMediaCipher</code> للمرفقات وحذف فوري لـ <code>OPK</code>) · غرف قريبة بدون إنترنت (<code>Wi-Fi</code> و<code>Bluetooth</code>) · مكالمات صوتية موقّعة · وبوابة فحص <code>Zero-AI</code> آلية في <code>CI</code>
  </p>

  <p>
    <a href="https://github.com/Moryjin/siraj/releases/latest">
      <img src="https://img.shields.io/badge/Download_APK-v8.0.0-D97706?style=for-the-badge&logo=android&logoColor=white" alt="Download APK v8.0.0" />
    </a>
    <a href="https://moryjin.github.io/siraj/">
      <img src="https://img.shields.io/badge/Website-Liquid_Glass_Live-0B1021?style=for-the-badge&logo=githubpages&logoColor=F59E0B" alt="Live Showcase" />
    </a>
    <a href="https://github.com/Moryjin/siraj/actions/workflows/ci.yml">
      <img src="https://img.shields.io/github/actions/workflow/status/Moryjin/siraj/ci.yml?branch=main&style=for-the-badge&label=Kotlin%20CI&color=10B981" alt="Android Kotlin CI" />
    </a>
    <img src="https://img.shields.io/badge/Zero_AI-100%25_Pure_Privacy-22C55E?style=for-the-badge" alt="Zero AI" />
    <img src="https://img.shields.io/badge/Signing-Official_RSA--2048-F59E0B?style=for-the-badge" alt="Official Permanent Signing" />
    <a href="LICENSE">
      <img src="https://img.shields.io/badge/License-MIT-0F766E?style=for-the-badge" alt="MIT License" />
    </a>
  </p>

  <p>
    <a href="https://github.com/Moryjin/siraj/releases/latest"><strong>تحميل الإصدار v8.0.0 (APK + AAB موقّع)</strong></a>
    &nbsp;·&nbsp;
    <a href="https://moryjin.github.io/siraj/"><strong>الموقع التفاعلي</strong></a>
    &nbsp;·&nbsp;
    <a href="README_EN.md"><strong>English README</strong></a>
    &nbsp;·&nbsp;
    <a href="SECURITY_PLAN.md"><strong>خطة الأمان</strong></a>
    &nbsp;·&nbsp;
    <a href="docs/SELF_HOSTING_DEPLOYMENT.md"><strong>الاستضافة الذاتية</strong></a>
  </p>

  <br />
  <img src="docs/images/siraj-v8-showcase.png" alt="سراج v8.0.0 — لقطات حقيقية لوضعي الزجاج السائل المظلم والنهاري والتابلت" width="100%" />
</div>

<br />

<div dir="rtl" align="right">

> **بيان الشفافية والحدود الحالية (`v8.0.0` — 100% خالٍ من `AI`):**
> أُزيلت في `v8.0.0` جميع مكوّنات الذكاء الاصطناعي نهائياً مع بوابة تحقق آلي داخل `CI`، وبقيت جميع بنود التحصين الأمنية مغلقة ومثبتة (`Keystore` fail-closed، قفل خزينة تصاعدي، حذف فوري لمفاتيح `OPK`، منع السقوط الصامت لنص خام، مانع إعادة تشغيل مستمر، تشفير المرفقات `SirajMediaCipher AES-256-GCM`، وتوقيع `Ed25519` لإشارات مكالمات `DTLS` مع توقيع رسمي دائم `RSA-2048`). ومع ذلك تبقى الحدود التالية موثّقة بشفافية:
> 1. **حدود التشفير (`SirajE2eeProtocol`):** يعتمد حالياً مصافحة `X3DH` أحادية الطلقة مع اشتقاق `HKDF` متماثل ولا يضم بعد `Double Ratchet` (`Post-Compromise Security`)؛ كما أن رسائل المجموعات والقصص والمنشورات تُنقل عبر `TLS` فقط، وقاعدة `Room` المحلية غير مشفّرة بـ `SQLCipher` بعد. راجع [`SECURITY_PLAN.md`](SECURITY_PLAN.md).
> 2. **المكالمات:** تدعم حالياً **الصوت فقط** (`VideoTrack` غير منفّذ بعد) وتحتاج خادم `TURN` مخصص في الشبكات المقيدة ولا تدعم الرنين عبر دفع سحابي والتطبيق مغلق بالكامل.
> 3. **الاستضافة الذاتية (`deploy/docker-compose.yml`):** حزمة أولية (`PostgreSQL 15` + `GoTrue` + `PostgREST` + `Coturn`) ولا تتضمن بعد `supabase/realtime` أو `supabase/storage-api` أو بوابة `Kong`/`Nginx`.
> 4. **حماية الشاشة:** منع لقطات الشاشة (`FLAG_SECURE`) اختياري من الإعدادات، وكشف محاولات الالتقاط يعمل على `Android 14+` محلياً فقط دون إرسال أي بيانات عبر الشبكة.

---

## الجديد في `Siraj v8.0.0` (إصدار الزجاج السائل · 100% Zero-AI)

- **حذف شامل بنسبة `100%` للذكاء الاصطناعي (`Zero-AI`)**: إزالة كاملة لمحرك وشاشات ومفاتيح وإعدادات الذكاء الاصطناعي مع بوابة تحقق آلي دائمة في `GitHub Actions CI` لضمان خصوصية مطلقة.
- **تصميم `Apple Liquid Glass` المزدوج (مظلم + نهاري)**: أسطح زجاجية متلألئة بحواف انكسار ضوئية وهالات محيطية متحركة وتباين `WCAG AA+` مع انتقال لوني سلس (`animateColorAsState`).
- **شريط تنقل تكيّفي للتابلت (`≥ 600dp NavigationRail`)**: تجربة أوسع وأكثر راحة على الشاشات الكبيرة مع حركات نابضية واستجابة لمسية دقيقة.
- **أيقونة استوديو جديدة كلياً وتوقيع دائم `RSA-2048`**: تحديثات مستقبلية سلسة بدون فقدان البيانات، ودعم شامل للمعماريات (`arm64-v8a` + `armeabi-v7a` + `x86_64`).
- **جميع مزايا `v7.0.0` الحركية**: رسائل مخفية `||Spoiler||` بغبار النجوم، مجلدات المحادثات، سحب للرد لمسي، نافذة `PiP` مغناطيسية، ورادار `LAN` محلي `60fps`.

---

## الحالة الفعلية للوحدات والمزايا في `Siraj v8.0.0`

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
| **سياسة `100% Zero-AI`** | إزالة كاملة لأي نماذج أو واجهات ذكاء اصطناعي مع بوابة فحص آلي في `CI` | — |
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
