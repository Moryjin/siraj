<div dir="rtl" align="right">

# الدروس المستفادة (`Lessons_Learned.md`) — Siraj Messenger

## 1. مرجع Nullable عبر خصائص الصنف (`BluetoothAdapter?`)
- **الخطأ (`Mistake`)**: استخدام `adapter.bondedDevices` مباشرة بعد `if (adapter == null)` في `OfflineTransportEngine.kt` تسبّب في فشل تجميع `Kotlin` على `PR #13`.
- **السبب الجذري (`Root Cause`)**: خصائص الصنف قد لا تُخضَع لـ `smart-cast` في سياقات معينة؛ وكذلك الخصائص العامة العابرة للوحدات (`:core:model` → `:app`).
- **كيف نتجنبه مستقبلاً (`Future Prevention Protocol`)**: نسخ أي خاصية nullable أو عابرة للوحدات إلى `val` محلي (`val bt = adapter`) قبل فحص `null`.

## 2. تفكيك نوع الإرجاع لدوال `SirajCloudClient` (`deleteRequest`)
- **الخطأ (`Mistake`)**: استدعاء `val code = deleteRequest(...)` بدلاً من `val (code, _) = deleteRequest(...)` في `syncCloudFollow` على `PR #14`.
- **السبب الجذري (`Root Cause`)**: عدم مراجعة توقيع `deleteRequest` (`Pair<Int, String>`) قبل تمرير `code` إلى `withValidAuth`.
- **كيف نتجنبه مستقبلاً (`Future Prevention Protocol`)**: التحقق دائمًا من توقيعات الدوال المساعدة عند كتابة استدعاءات شبكة جديدة والاعتماد على بوابة `CI` قبل أي دمج.

## 3. توافق `minSdk = 24` مع التشفير و `Base64`
- **الخطأ المحتمل الذي تم تفاديه**: تجنب `java.util.Base64` (API 26+) و JCA `X25519` (API 33+).
- **الحل المعتمد**: استخدام `SirajBase64` ومكتبة `Google Tink 1.15.0` العاملة بتطابق تام على `Android API 24–35` و `JVM 17`.

</div>
