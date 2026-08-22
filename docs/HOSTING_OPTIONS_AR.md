# خيارات استضافة سراج

## ملخص القرار

للإبقاء على خادم Express الحالي وتشغيله باستمرار دون إعادة كتابة كبيرة، يُعد **Oracle Cloud Always Free** الأنسب من الخيارات المدروسة. أما **Koyeb** فهو الأسرع للتجربة والعرض، لكنه يتوقف بعد الخمول في طبقة المجاني. لا يناسب Firebase أو Appwrite السورس الحالي مباشرة من دون نقل طبقة البيانات والمصادقة والتخزين إلى خدماتهما.

## المقارنة

| الخيار | ما يلائم سراج | القيد الرئيسي | التوصية |
| --- | --- | --- | --- |
| Oracle Cloud Always Free | خادم Node.js دائم وملفات تشغيل وخيارات تخزين وشبكة | إعداد VM والأمان والنسخ الاحتياطي تقع على المالك؛ قد يتعذر توفير السعة وتُسترد الأجهزة الخاملة | الخيار الأول لتشغيل خادم سراج الحالي |
| Koyeb Free | نشر Express مباشرة من GitHub لتجربة سريعة | مثيل واحد صغير ويتوسع إلى الصفر بعد ساعة خمول | عرض تجريبي أو MVP فقط |
| Firebase Spark | مصادقة وإشعارات وFirestore مناسبين لتطبيق موبايل | يتطلب إعادة بناء الخلفية؛ لا يتيح Cloud Functions أو Cloud Run في Spark | مسار إعادة تصميم لاحق للمراسلة الفورية |
| Appwrite Free | مصادقة وقاعدة بيانات وملفات في خدمة واحدة | مشروعان فقط؛ التوقف بعد أسبوع خمول؛ Database وBucket وFunctions محدودة | نموذج أولي صغير وليس خادم سراج الدائم |
| GitHub Pages وActions | صفحة هبوط أو توثيق ثابت، وفحوص وبناء تلقائية للسورس | Pages ثابت فقط ولا يشغل Express أو API؛ لا يصلح للمعاملات الحساسة | استخدمه للموقع والتوثيق وCI وليس لخادم سراج |

## خطة Oracle Cloud المقترحة

1. أنشئ حساب Oracle Cloud Free Tier واختر منطقة منزلية مناسبة.
2. أنشئ Ampere A1 Always Free ضمن حد 2 OCPU و12 GB RAM، أو AMD Micro للتجربة الخفيفة.
3. ثبّت Docker وDocker Compose، ثم انقل نسخة المستخدم من سراج من GitHub.
4. أضف الأسرار في ملف `.env` على الخادم فقط أو عبر OCI Vault، ولا ترفعها إلى GitHub.
5. شغّل API خلف Nginx وHTTPS، وافتح المنافذ المطلوبة فقط، ثم فعّل نسخاً احتياطياً للبيانات.

## ملاحظات مهمة

Oracle يذكر أن موارد Always Free متاحة طوال عمر الحساب ضمن حدودها، لكن الحساب يتطلب تحققاً ببطاقة وقد تسترد Oracle الأجهزة التي تبقى خاملة وفق مؤشرات الاستخدام لديها. أما Koyeb فيوفّر Web Service مجاني واحداً بموارد محدودة ويتوسع إلى الصفر بعد ساعة دون حركة. Firebase وAppwrite مفيدان، لكنهما يغيران معمارية المشروع بدلاً من نشر خادم Express الحالي كما هو.

GitHub Pages يصلح لصفحة سراج التعريفية أو الوثائق لأنه يستضيف ملفات HTML وCSS وJavaScript ثابتة من المستودع، لكنه لا يشغّل خادم Express ولا ينبغي استخدامه لإرسال كلمات مرور أو بيانات حساسة. GitHub Actions مناسب لتشغيل فحوص النوع والأسلوب والاختبارات والبناء عند كل تحديث؛ استخدام Actions مجاني في المستودعات العامة على المشغلات القياسية.

## المراجع

1. [Koyeb Pricing FAQ](https://www.koyeb.com/docs/faqs/pricing)
2. [Koyeb Free Instances](https://www.koyeb.com/docs/reference/instances)
3. [Oracle Always Free Resources](https://docs.oracle.com/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm)
4. [Oracle Cloud Free Tier FAQ](https://www.oracle.com/cloud/free/faq/)
5. [Firebase pricing plans](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans)
6. [Firestore quotas](https://firebase.google.com/docs/firestore/quotas)
7. [Appwrite Free plan](https://appwrite.io/docs/advanced/billing/free)
8. [Appwrite pricing](https://appwrite.io/pricing)
9. [GitHub Pages overview](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
10. [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
11. [GitHub Actions billing](https://docs.github.com/billing/managing-billing-for-github-actions/about-billing-for-github-actions)
