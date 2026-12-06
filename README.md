<div align="center">
  <img src="website/assets/icon.png" alt="شعار سراج" width="96" height="96" />

  <h1>سراج · Siraj</h1>

  <p><strong>نموذج أولي مفتوح المصدر لتجربة مراسلة عربية من اليمين إلى اليسار (Arabic-First RTL) مع اتصال محلي ونواة عقود مستقلة.</strong></p>

  <p>مشروع عربي من <strong>ليبيا</strong> · تطوير <strong>عبدالعظيم الشريقي</strong></p>

  <p>
    <a href="https://github.com/Moryjin/siraj/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Moryjin/siraj/ci.yml?branch=main&label=CI&style=flat-square" alt="CI Status" /></a>
    <a href="https://github.com/Moryjin/siraj/releases/latest"><img src="https://img.shields.io/badge/Android%20APK-v4.0.0%20Kotlin-d97706?style=flat-square&logo=android&logoColor=white" alt="Download Android APK" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-0f766e?style=flat-square" alt="MIT License" /></a>
    <img src="https://img.shields.io/badge/Kotlin-2.1%20Native-7F52FF?style=flat-square&logo=kotlin&logoColor=white" alt="Kotlin 2.1" />
    <img src="https://img.shields.io/badge/Jetpack%20Compose-Material%203-141933?style=flat-square&logo=jetpackcompose&logoColor=white" alt="Jetpack Compose" />
    <img src="https://img.shields.io/badge/Realtime-Supabase%20RLS-0f766e?style=flat-square&logo=supabase&logoColor=white" alt="Supabase Realtime" />
  </p>

  <p>
    <a href="https://github.com/Moryjin/siraj/releases/latest"><strong>📱 تحميل APK للأندرويد</strong></a> ·
    <a href="https://moryjin.github.io/siraj/"><strong>🌐 الموقع التعريفي</strong></a> ·
    <a href="#لماذا-سراج">المميزات</a> ·
    <a href="#البنية-المعمارية">البنية</a> ·
    <a href="#ابدأ-محلياً">التشغيل السريع</a> ·
    <a href="#خريطة-المستندات">الوثائق</a> ·
    <a href="README_EN.md">English</a>
  </p>
</div>

---

> [!IMPORTANT]
> **Prototype · نموذج أولي مفتوح المصدر للتعلم والبناء**
>
> **سراج ليس منتج مراسلة نهائياً ولا يهدف لمنافسة التطبيقات القائمة.** لا يدّعي تشفيراً طرفياً كاملاً أو مزامنة إنتاجية قبل اكتمال طبقة الخادم والمراجعة الأمنية المستقلة. الهدف هو تقديم أساس عربي عملي ونظيف يمكن دراسته أو البناء عليه أو إعادة استخدام أجزائه بحرية تحت رخصة `MIT`.

<div align="center">
  <img src="docs/images/siraj-website-preview.webp" alt="معاينة واجهة سراج" width="840" />
</div>

---

<div dir="rtl" align="right">

## ✨ لماذا سراج؟

سراج ليس قالب شاشات ثابتة؛ إنه **نواة عملية لتطبيق مراسلة عربي حديث** تجمع واجهة `Expo` و`React Native`، وغرف اتصال محلي (`LAN TCP` و`Bluetooth`)، وحزمة عقود مستقلة (`Siraj Core`)، وخادماً اختيارياً (`Express + tRPC`) بحدود واضحة وموثّقة.

| الركيزة | ماذا يقدّم المشروع فعلياً؟ |
|---|---|
| **العربية أولاً (`RTL`)** | تصميم ومحاذاة ومفردات مبنية للعربية أصلاً، مع دعم الإنجليزية والفرنسية والتركية والإسبانية، و3 سمات (`فاتح` · `داكن` · `AMOLED`). |
| **حزمة `Siraj Core` المستقلة** | عقود الهوية والجهاز ومغلفات الرسائل وترتيب وسائل النقل وسجلات التدقيق وصلاحيات الإضافات داخل [`siraj-core`](siraj-core) بدون تمرير نص الرسائل. |
| **اتصال محلي بدون إنترنت** | غرف شبكة محلية عبر `TCP` (مع التحقق من رمز الغرفة وربط هوية المرسل بالمقبس ونقل ملفات حتى `3MB`) ودردشة `Bluetooth Classic` للأندرويد. |
| **أمان محلي وخادمي منضبط** | تجزئة مملّحة للرموز في الخزينة المحلية، حماية محاولات الـ `PIN`، مسح محلي شامل، حصر مفتاح `Gemini` بالخادم مع حد معدل (`Rate Limit`) وتقييد `CORS`. |
| **موقع تعريفي مستقل** | واجهة ويب ثابتة متجاوبة داخل [`website`](website) بسمات تفاعلية جاهزة للنشر الفوري على `GitHub Pages` بلا خادم. |

---

## 🧭 البنية المعمارية

</div>

```mermaid
flowchart LR
    App["Siraj v3.0 Standalone<br/>Lantern &amp; Proof · QR · Local Backup · RTL"] --> Core["siraj-core<br/>Envelopes · Identity · Policies · Audit"]
    App --> Local["Offline Transport<br/>LAN TCP Rooms &amp; Android Bluetooth"]
    App --> Vault["Local Security<br/>Salted Vault · PIN Lockout · Wipe"]
    App -. "Live Sync (Optional)" .-> Supa["Supabase Realtime + RLS<br/>Profiles · Conversations · Messages"]
    App -. "Optional tRPC API" .-> Server["Express + tRPC Server<br/>CORS Guard · Rate Limiter"]
    Server -. "Server-Side Only" .-> Gemini["Gemini Assistant API"]
```

<div dir="rtl" align="right">

- **خارطة الشبكة بلا ثقة:** [خارطة Siraj Network وSiraj Core](docs/SIRAJ_TRUSTLESS_NETWORK_AR.md)
- **دليل النواة المستقلة:** [دليل Siraj Core بالعربية](docs/SIRAJ_CORE_AR.md)
- **الخصوصية ووضع الطوارئ:** [تعديلات الخصوصية والمسح المحلي](docs/PRIVACY_EMERGENCY_CHANGES_AR.md)

---

## 🔍 الحدود الصريحة (ما يعمل الآن مقابل ما يحتاج خادماً)

> **مبدأ الشفافية:** نُميّز بوضوح بين ما يمكنك تجربته فوراً على جهازك وبين ما يتطلب بنية خادمية ومراجعة أمنية قبل دعوة مستخدمين حقيقيين.

| المجال | المتاح حالياً في النموذج الأولي | المطلوب قبل الإطلاق الإنتاجي |
|---|---|---|
| **الحساب والملف الشخصي** | دخول محلي بالبريد، تجزئة مملّحة في الخزينة، معرّف إنجليزي وقيود زمنية للتغيير | مزود هوية مركزي أو لا مركزي واستعادة حساب خادمية |
| **المحادثات والوسائط** | محادثات فردية، ردود وتفاعلات، تثبيت، جدولة، اختفاء محلي، ومعاينة وسائط وصوت | `WebSocket` للمزامنة الفورية وتخزين كائنات موقّع وبروتوكول `E2EE` مدقق |
| **المجتمعات والموجز** | مجموعات، حالات، موجز «من أجلك»، تعليقات، ولوحة إدارة محلية | قاعدة بيانات محتوى وصلاحيات مشتركة وأدوات إشراف خادمية |
| **الاتصال المحلي (`LAN / BT`)** | غرف `TCP` محلية موثّقة برمز مع نقل ملفات + دردشة `Bluetooth Classic` للأندرويد | اختبار ميداني على أجهزة فعلية + تشفير طبقة النقل |
| **المكالمات الصوتية والمرئية** | واجهة اتصال ومعاينة كاميرا وأذونات وسجل محلي ([`CALLS.md`](CALLS.md)) | طبقة `WebRTC` وخادم إشارات وخوادم `STUN/TURN` |
| **المساعد الذكي (`Gemini`)** | طبقة خادمية اختيارية فقط مع حد معدل طلبات؛ صفر مفاتيح في العميل | حسابات مستخدمين ومراقبة استخدام خادمية عند التوسع |

<details>
<summary><strong>📋 عرض القائمة الكاملة لجميع الميزات (اضغط للتوسيع)</strong></summary>

### الحساب والهوية والخصوصية
| الميزة | التفاصيل | الحالة |
|---|---|---|
| تسجيل الدخول وإنشاء الحساب | نماذج بريد إلكتروني مع تحقق للحقول وحفظ محلي مملّح ومجزّأ | محلي أو واجهة |
| معرّف سراج وحدود التغيير | معرّف إنجليزي مع تحقق فوري، وتغيير الاسم كل 7 أيام والمعرّف كل 30 يوماً | محلي أو واجهة |
| الدردشات الخفية والخزينة | مساحة مستقلة بقفل محلي مع حماية ضد محاولات التخمين (`PIN Lockout`) | محلي أو واجهة |
| المسح المحلي ومنع الالتقاط | مسح الحالة والرموز وملفات الغرف المحلية + منع التقاط الشاشة على الأجهزة الأصلية | محلي أو واجهة |
| الحظر والإبلاغ وحساب المالك | تدفقات إبلاغ وحظر محلية ولوحة إدارة منشورات وتعليقات | محلي أو واجهة |

### المحادثات والرسائل والوسائط
| الميزة | التفاصيل | الحالة |
|---|---|---|
| المحادثات الفردية والتنظيم | ردود، تفاعلات، تثبيت، حفظ، كتم، تعليم غير مقروء، وبحث داخل المحادثة | محلي أو واجهة |
| الرسائل المؤقتة والمجدولة | مؤقت اختفاء محلي وجدولة رسائل ومنشورات مع إمكانية الإلغاء | محلي أو واجهة |
| الصور والفيديو والصوت | كاميرا مباشرة، معاينة قبل الإرسال، ضغط الصور، وتسجيل صوتي بالضغط المطول | يحتاج خادماً للمشاركة |

### المجموعات والمجتمع والاتصال المحلي
| الميزة | التفاصيل | الحالة |
|---|---|---|
| المجموعات وموجز «من أجلك» | مجموعات حتى 1000 عضو، حالات، اهتمامات، وخصوصية منشور | يحتاج خادماً للمزامنة |
| الغرف المحلية (`LAN`) | غرف على نفس الشبكة دون إنترنت مع التحقق من الرمز، نقل ملفات حتى 3MB، وحذف للجميع | يحتاج اختبار جهازين فعليين |
| دردشة `Bluetooth` | اكتشاف واتصال ودردشة `Bluetooth Classic` للأندرويد | يحتاج اختبار جهازين فعليين |
| المكالمات والمتصفح والسمات | واجهة مكالمات، متصفح مصغر، `YouTube` بملء الشاشة، وسمات فاتح وداكن و`AMOLED` | محلي أو واجهة |

</details>

---

## ⚡ ابدأ محلياً

يتطلب المشروع **`Node.js 22`** و**`pnpm`**. لا تحتاج إلى أي مفتاح `API` لتشغيل التطبيق أو الاختبارات.

</div>

```bash
git clone https://github.com/Moryjin/siraj.git
cd siraj
pnpm install
pnpm dev
```

<div dir="rtl" align="right">

### فحوص الجودة والاختبارات

</div>

```bash
pnpm check        # فحص أنواع TypeScript للتطبيق والخادم
pnpm core:check   # فحص أنواع حزمة Siraj Core المستقلة
pnpm lint         # فحص أسلوب الكود عبر ESLint
pnpm test         # تشغيل اختبارات Vitest
```

<div dir="rtl" align="right">

> لإعداد متغيرات البيئة الاختيارية للخادم (`GEMINI_API_KEY`, `ALLOWED_ORIGINS`, `EXPO_PUBLIC_API_BASE_URL`)، انسخ [`ENVIRONMENT_TEMPLATE.txt`](ENVIRONMENT_TEMPLATE.txt) إلى `.env` محلياً ولا ترفعه إلى `Git`.

---

## 🌐 الموقع التعريفي عبر `GitHub Pages`

يوجد موقع عربي ثابت ومستقل داخل مجلد [`website`](website) بدون أي خادم أو مفاتيح، وجاهز للنشر التلقائي عبر سير العمل [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) فور تفعيل `GitHub Pages` بنمط `GitHub Actions` في إعدادات المستودع.

---

## 📚 خريطة المستندات

| الوثيقة | الوصف |
|---|---|
| [دليل البناء والتشغيل](docs/BUILD_AND_RUN_AR.md) | التثبيت والتشغيل وبناء الويب و`Android` وحدود التشغيل الجماعي |
| [دليل `Siraj Core`](docs/SIRAJ_CORE_AR.md) | الحزمة المستقلة وعقود الهوية والرسائل والنقل والتدقيق والصلاحيات |
| [خارطة الشبكة بلا ثقة](docs/SIRAJ_TRUSTLESS_NETWORK_AR.md) | الرؤية الهندسية المستقبلية لبروتوكول سراج و`Libya Offline Pack` |
| [سياسة الأمان](SECURITY.md) | الإبلاغ المسؤول عن الثغرات وحدود الحماية الحالية |
| [الخصوصية ووضع الطوارئ](docs/PRIVACY_EMERGENCY_CHANGES_AR.md) | حماية الالتقاط والمسح المحلي وحدود كل إجراء |
| [المراسلة المحلية](docs/LOCAL_MESSAGING.md) · [البلوتوث](docs/BLUETOOTH_CHAT_AR.md) | تفاصيل وبروتوكول الغرف المحلية وتجارب البلوتوث |
| [خيارات الاستضافة](docs/HOSTING_OPTIONS_AR.md) · [المجانية](docs/FREE_HOSTING_OPTIONS_AR.md) | مقارنة عملية لخيارات استضافة الخادم وقواعد البيانات |
| [دليل المساهمة](CONTRIBUTING.md) · [اتفاقية الاستخدام](docs/USER_AGREEMENT_AR.md) | قواعد المساهمة والمراجعة والاستخدام العادل |
| [ملاحظات إصدار `v2.0.0`](docs/RELEASE_NOTES_v2.0.0_AR.md) · [دليل `Supabase Realtime`](docs/SUPABASE_REALTIME_AR.md) | تفاصيل النقلة النوعية `v2.0` وتفعيل المزامنة الفورية و`RLS` |
| [ملاحظات إصدار `v1.2.0`](docs/RELEASE_NOTES_v1.2.0_AR.md) | ملخص إضافات الإصدار السابق وحدوده |

---

## 🤝 المساهمة والترخيص

نرحب بالمساهمات والتحسينات والمراجعة الأمنية المسؤولة — ابدأ بقراءة [`CONTRIBUTING.md`](CONTRIBUTING.md).

هذا المشروع مرخص بموجب رخصة **[`MIT`](LICENSE)**. عند إعادة استخدامه أو توزيع نسخة مشتقة منه، أبقِ إشعار الحقوق ونص الرخصة، ويسعدنا الإشارة إلى الأصل:

`مبني انطلاقاً من نموذج سراج الأولي — https://github.com/Moryjin/siraj`

</div>
