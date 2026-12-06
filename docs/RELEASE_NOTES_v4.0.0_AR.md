<div dir="rtl" align="right">

# 🏮⚡ سراج `v4.0.0` — الهجرة الكاملة إلى **`Kotlin + Jetpack Compose Native`**!

نقلة معمارية شاملة: إعادة بناء تطبيق **سراج** بالكامل أصلاً بلغة **`Kotlin 2.1`** و**`Jetpack Compose Material 3`**، مع التخلص النهائي من طبقة `React Native / TypeScript / Metro` وحجم `63.5 MB`!

---

## 🔥 أبرز مكاسب الهجرة إلى `Kotlin Native`
- **حجم أصغر بأكثر من `80%` وأداء `120Hz` أصلي**: حزمة `APK` مصغّرة بـ `R8 + Resource Shrinking` (حوالي `~6–10 MB` بدل `63.5 MB`!) وإقلاع فوري بلا جسر `JavaScript`.
- **`RTL` عربي أصلي `100%` بلا انعكاس مزدوج أبداً**: مبني على `LayoutDirection.Rtl` الأصلي في `Jetpack Compose` وخطوط `Readex Pro` + `IBM Plex Sans Arabic` المدمجة في `res/font/`.
- **غرفة `LAN` باكتشاف تلقائي عبر `Android NSD / mDNS` (`_siraj._tcp.`)**: لم تعد تحتاج لكتابة عنوان `IP` يدوياً — افتح الغرفة على هاتف وسيكتشفها أي هاتف سراج آخر على نفس شبكة `Wi-Fi` تلقائياً بضغطة واحدة!
- **نفس السحابة المجانية وقاعدة البيانات `PostgreSQL + Email OTP + Realtime`**:
  - عميل `Kotlin` أصلي خفيف (`OkHttp 4.12 + Coroutines + WebSocket`) يتصل مباشرة بمشروع **`Supabase`** (`ujrstuexttuanfrjhrkw.supabase.co`) لفتح الحساب بالبريد مع رمز تأكيد `OTP` (`6–8` أرقام)، مزامنة المحادثات، واستقبال الرسائل الفورية لحظياً.
- **جميع قدرات التطبيق القائم بذاته**:
  - خزينة المساحة الخاصة المقفلة بـ `SHA-256` المملّح + قفل منع التخمين (`VaultPinLockout`).
  - نسخ احتياطي واستعادة أصلية عبر `Android Storage Access Framework` (`JSON + Checksum`).
  - بطاقات `QR` أصلية (`ZXing Core + Compose Canvas`) لمعرّفك وغرفة `LAN`.
  - حظر الحسابات، توثيق البلاغات، دفتر `ملاحظاتي الخاصة`، السمات الثلاث (`فاتح` · `داكن` · `AMOLED`)، ووضع الطوارئ للمسح المحلي الشامل.
- **أرشفة نظيفة**: نسخة `Expo / TypeScript v3.1.0` محفوظة بالكامل في الفرع الأرشيفي `archive/expo-v3`.

</div>
