<div align="center">
  <img src="website/assets/icon.png" alt="شعار سراج — Lantern & Proof" width="96" height="96" />

  <h1>سراج · Siraj Messenger v4.0</h1>

  <p>
    <strong>تطبيق مراسلة عربي أصلي (Arabic-First RTL) مبني بالكامل بلغة <code>Kotlin</code> و<code>Jetpack Compose Material 3</code></strong><br />
    حجم <strong>2.31 MB</strong> فقط · سحابة مجانية فورية بـ <code>Supabase PostgreSQL + RLS</code> · غرف <code>LAN</code> تلقائية بدون إنترنت · خزينة <code>SHA-256</code>
  </p>

  <p>
    <a href="https://github.com/Moryjin/siraj/actions/workflows/ci.yml">
      <img src="https://github.com/Moryjin/siraj/actions/workflows/ci.yml/badge.svg" alt="Android Kotlin CI" />
    </a>
    <a href="https://github.com/Moryjin/siraj/releases/latest">
      <img src="https://img.shields.io/github/v/release/Moryjin/siraj?color=f59e0b&label=Release&style=flat" alt="Latest Release" />
    </a>
    <img src="https://img.shields.io/badge/APK-2.31%20MB%20(-96.4%25)-10b981?style=flat" alt="APK 2.31 MB" />
    <img src="https://img.shields.io/badge/Kotlin-2.1.20-7f52ff?logo=kotlin&logoColor=white&style=flat" alt="Kotlin 2.1.20" />
    <img src="https://img.shields.io/badge/Jetpack%20Compose-Material%203-4285f4?logo=jetpackcompose&logoColor=white&style=flat" alt="Jetpack Compose Material 3" />
    <img src="https://img.shields.io/badge/Cloud-Supabase%20RLS-3ecf8e?logo=supabase&logoColor=white&style=flat" alt="Supabase PostgreSQL RLS" />
    <a href="LICENSE">
      <img src="https://img.shields.io/badge/License-MIT-0f766e?style=flat" alt="MIT License" />
    </a>
  </p>

  <p>
    <a href="https://github.com/Moryjin/siraj/releases/latest"><strong>⬇️ تحميل تطبيق الأندرويد (APK · 2.31 MB)</strong></a>
    &nbsp;·&nbsp;
    <a href="https://moryjin.github.io/siraj/"><strong>🌐 الموقع التعريفي المباشر</strong></a>
    &nbsp;·&nbsp;
    <a href="README_EN.md"><strong>🇬🇧 English README</strong></a>
    &nbsp;·&nbsp;
    <a href="https://github.com/Moryjin/siraj/tree/archive/expo-v3"><strong>📦 أرشيف Expo v3</strong></a>
  </p>

  <br />
  <img src="docs/images/siraj-v4-hero-banner.png" alt="سراج v4.0 — بانر تطبيق المراسلة العربي الأصلي بلغة Kotlin" width="100%" />
</div>

<br />

<div dir="rtl" align="right">

## ✨ لماذا سراج `v4.0`؟

انتقل **سراج** في الإصدار `v4.0` من حزمة `Expo / React Native` إلى **تطبيق أندرويد أصلي 100% بلغة `Kotlin 2.1` و`Jetpack Compose Material 3`**، فاختفت طبقة الجسر الثقيلة وتضاعفت السلاسة وهبط حجم التطبيق بنسبة **96.4%**:

| المعيار | الجيل السابق (`Expo v3.1`) | سراج الجديد (`Kotlin Native v4.0`) | التحسّن |
| :--- | :--- | :--- | :--- |
| **حجم ملف `APK` النهائي** | `63.56 MB` | **`2.31 MB`** (`R8` + `ShrinkResources`) | **أصغر بـ 27× (`-96.4%`)** |
| **دعم العربية و`RTL`** | حلول التفافية ضد عكس `RN` | **أصلي 100%** (`LayoutDirection.Rtl` + 6 خطوط مدمجة) | **صفر أخطاء محاذاة** |
| **سلاسة الواجهة والأداء** | جسر `JS / Hermes` | **أصلي `120 Hz`** عبر `Jetpack Compose M3` | **استجابة فورية وذاكرة أقل** |
| **الاكتشاف المحلي `LAN`** | إدخال `IP` يدوياً | **اكتشاف تلقائي `Android NsdManager` (`_siraj._tcp.`)** | **اتصال بضغطة واحدة** |
| **البيانات التجريبية** | كانت موجودة في `v2` | **صفر بيانات وهمية** (محادثاتك الحقيقية وملاحظاتك فقط) | **تطبيق قائم بنفسه 100%** |
| **زمن البناء في `GitHub Actions`** | `~12` دقيقة + `Node/pnpm` | **`~4` دقائق** بـ `Gradle 8.13` فقط مجاناً | **بناء أسرع بـ 3×** |

---

## 💌 المراسلة السحابية وتأكيد الحساب (بالبريد الإلكتروني دون رقم هاتف)

يعمل سراج فوراً بعد التثبيت بطريقتين — **سحابياً عبر الإنترنت** أو **مستقلاً تماماً على جهازك + شبكة `Wi-Fi` المحلية**:

1. **فتح حساب بالبريد الإلكتروني فقط (بدون رقم هاتف):**
   - لا يطلب سراج رقم هاتفك لحماية خصوصيتك ولإبقاء التطبيق مجانياً 100% (بوابات رسائل `SMS` العالمية مثل `Twilio` مدفوعة وتكشف رقمك الشخصي).
   - بدلاً من الرقم، تختار معرّفك الفريد `@siraj_id` (مثل `@ahmed.ly`) وتشاركه عبر بطاقة `QR` (`siraj://add/...`).
2. **تأكيد مرن بمسارين (`v4.0.1`):**
   - **تأكيد برمز البريد (`OTP`):** أدخل الرمز الرقمي المرسل إلى بريدك لتفعيل الحساب فوراً.
   - **تأكيد عبر رابط الرسالة (بضغطة واحدة):** إن وصلتك رسالة تحتوي رابط التفعيل، اضغط الرابط في بريدك ثم اضغط زر **«أكّدت بريدي عبر الرابط في الرسالة — دخول الآن»** داخل التطبيق لتدخل مباشرة دون أي تعثر.
3. **مراسلة فورية حقيقية عبر `Supabase PostgreSQL` + `RLS`:**
   - إرسال واستقبال فوري عبر `WebSocket Realtime` + دوال `RPC` محمية بصلاحيات على مستوى الصف (`Row-Level Security`) بحيث لا يقرأ أي مستخدم سوى محادثاته فقط.
   - مزوّد بمهمة `GitHub Actions` مجدولة ([supabase-keepalive.yml](.github/workflows/supabase-keepalive.yml)) تبقي الخادم السحابي نشطاً تلقائياً، مع إمكانية ربط خادمك الخاص من الإعدادات.

---

## 🛡️ المزايا الأساسية في `v4.0`

- **🎨 هوية بصرية عربية أصيلة (`Lantern & Proof`):** ثلاث سمات أصلية (**فاتح**، **داكن**، و**`AMOLED`**) مع خطوط `Readex Pro` و`IBM Plex Sans Arabic` مدمجة داخل التطبيق وشريط تنقل عائم أنيق.
- **📡 غرف `LAN` بدون إنترنت + اكتشاف تلقائي:** أنشئ غرفة على نفس شبكة `Wi-Fi` بكود انضمام، وتظهر الغرفة تلقائياً للأجهزة القريبة عبر `Android NsdManager` (`_siraj._tcp.`) أو عبر مسح رمز `QR` (`siraj://lan?...`).
- **🔐 خزينة خاصة محصّنة (`VaultSecurity`):** قفل محادثاتك الحساسة برمز `PIN` مملّح ومجزّأ بـ `SHA-256` مع قفل مؤقت ضد التخمين، إضافةً إلى منع التقاط الشاشة (`FLAG_SECURE`) وقائمة حظر فورية.
- **💾 نسخ احتياطي واستعادة محلية (`SAF JSON`):** صدّر ملفاتك ومحادثاتك كملف `JSON` موثّق ببصمة تحقق (`Checksum`) واستعده في أي وقت دون الاعتماد على سحابة طرف ثالث.
- **📱 بطاقة `QR` ذكية:** أنشئ رمز `QR` لمعرّفك أو لغرفة الـ `LAN` مباشرة داخل التطبيق عبر `ZXing Core`.

---

## 🧭 البنية المعمارية (`Kotlin Native`)

</div>

```mermaid
flowchart LR
    UI["Jetpack Compose M3\nNative RTL + 3 Themes"] --> VM["SirajViewModel\nStateFlow & Coroutines"]
    VM --> Cloud["SirajCloudClient\nOkHttp + Email OTP/Link\nSupabase Postgrest & Realtime WS"]
    VM --> LAN["LanRoomEngine\nTCP Sockets + Android NSD\n(_siraj._tcp. Auto Discovery)"]
    VM --> Local["SirajStorage & Vault\nSHA-256 PIN + SAF JSON Backup\nZXing QR Matrix"]
    Cloud --> DB[("Supabase PostgreSQL\nRLS Policies + RPCs")]
```

<div dir="rtl" align="right">

### هيكل الشيفرة المصدرية

</div>

```text
siraj/
├── app/src/main/kotlin/com/app/sirajmessenger/
│   ├── MainActivity.kt               # نقطة الدخول + FLAG_SECURE + RTL الأصلي
│   ├── SirajViewModel.kt             # إدارة الحالة السحابية والمحلية وغرف LAN
│   ├── data/
│   │   ├── cloud/SirajCloudClient.kt # Supabase Auth (Email OTP/Link) + RPC + WebSocket
│   │   ├── lan/LanRoomEngine.kt      # خادم وعميل TCP + اكتشاف NsdManager التلقائي
│   │   ├── local/                    # SirajStorage + VaultSecurity + LocalBackupEngine
│   │   ├── model/                    # نماذج المحادثات والرسائل وقواعد التحقق
│   │   └── qr/QrCodeUtils.kt         # توليد مصفوفات QR وقراءة روابط siraj://
│   └── ui/
│       ├── theme/SirajTheme.kt       # سمات Lantern & Proof (Light / Dark / AMOLED)
│       ├── components/               # الشريط العائم وبطاقة QR وشعار السراج
│       └── screens/                  # الترحيب، الحساب، المحادثات، LAN، الخزينة، النسخ
├── app/src/test/kotlin/              # اختبارات JUnit الأساسية
├── supabase/migrations/              # 3 ملفات SQL لقاعدة البيانات وسياسات RLS
├── website/                          # الموقع التعريفي الثابت (GitHub Pages)
└── .github/workflows/                # بناء CI تلقائي + نشر الموقع + Keep-Alive للسحابة
```

<div dir="rtl" align="right">

---

## ⚡ البناء والتشغيل للمطورين

لا تحتاج إلى `Node.js` أو `Expo` بعد اليوم — يكفي `JDK 17` و`Android SDK 35` (أو فتح المشروع مباشرة في `Android Studio`):

</div>

```bash
git clone https://github.com/Moryjin/siraj.git
cd siraj

# تشغيل اختبارات الوحدة (JUnit)
./gradlew testDebugUnitTest

# بناء حزمة Android Release APK المصغّرة بـ R8 (~2.31 MB)
./gradlew assembleRelease
```

<div dir="rtl" align="right">

> 💡 **تريد تجربة التطبيق فوراً دون بناء؟** حمّل أحدث ملف `APK` جاهز مباشرة من [صفحة الإصدارات (Releases)](https://github.com/Moryjin/siraj/releases/latest) وثبّته على أي جهاز أندرويد (`Android 7.0+`).

---

## 📚 المستندات والروابط

- 🚀 [ملاحظات إصدار سراج `v4.0.0` (الهجرة إلى Kotlin Native)](docs/RELEASE_NOTES_v4.0.0_AR.md)
- ☁️ [دليل قاعدة البيانات السحابية `Supabase` والمراسلة الفورية](docs/SUPABASE_REALTIME_AR.md)
- 📡 [توثيق المراسلة المحلية وغرف الشبكة](docs/LOCAL_MESSAGING.md)
- 🆓 [خيارات الاستضافة المجانية للسحابة والموقع](docs/FREE_HOSTING_OPTIONS_AR.md)
- 📜 [اتفاقية الاستخدام والخصوصية](docs/USER_AGREEMENT_AR.md)
- 🗄️ [مهاجرات قاعدة البيانات (`SQL Migrations`)](supabase/migrations/0002_siraj_profiles_and_inbox.sql)
- 📦 [أرشيف النسخة السابقة `Expo / TypeScript v3.1`](https://github.com/Moryjin/siraj/tree/archive/expo-v3)

---

## ⚖️ الترخيص

مشروع عربي مفتوح المصدر من ليبيا · تطوير **عبدالعظيم الشريقي** · مرخّص تحت رخصة [MIT](LICENSE).

</div>
