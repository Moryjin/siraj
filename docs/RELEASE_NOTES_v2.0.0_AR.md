<div dir="rtl" align="right">

# 🚀 ملاحظات إصدار سراج `v2.0.0` — النقلة النوعية (`Quantum Leap`)

إصدار `v2.0.0` يمثل أكبر ترقية بصرية ومعمارية وتشغيلية لمشروع **سراج**:

## 🎨 نظام التصميم والواجهة الجديدة (`Lantern & Proof`)
- **هوية عربية موحّدة** بين التطبيق والموقع بثلاث سمات أصلية: **فاتح دافئ (`#F8F5EE`)**، **داكن ليلي (`#0C1020`)**، و**`AMOLED` حقيقي (`#000000`)** مع كهرماني سراج (`#D97706`) وزمردي التحقق (`#0F766E`).
- **خطوط عربية مدمجة رسمياً**: `Readex Pro` للعناوين و`IBM Plex Sans Arabic` للنصوص عبر `@expo-google-fonts`.
- **تفاعل فيزيائي سلس (`Reanimated 4` + `Haptics`)**: مكون `SpringPressable` مع احترام كامل لخيار `reduceMotion`، وقوائم `SirajBottomSheet` سفلية بدلاً من `Alert.alert`، و**شريط تبويبات عائم (`FloatingTabBar`)** مع شارة فورية لعدد الرسائل غير المقروءة ووصول مباشر للإعدادات.
- **تجربة محادثة مطوّرة**: سحب أي رسالة جانبياً للرد الفوري (**`Swipe-to-Reply`**)، وقائمة تفاعلات سريعة، وإصلاح خطأ فلتر المحادثات (`الكل`) الذي كان يخفي المحادثات المقروءة.
- **شاشة ترحيب قابلة للتمرير** متوافقة مع الشاشات الصغيرة ولوحة المفاتيح.

## 🏗️ إعادة الهيكلة النظيفة (`Clean Architecture`)
- تفكيك `lib/siraj-store.tsx` إلى وحدات نقية ومختبَرة (`lib/store/types.ts`، `defaults.ts`، `i18n.ts`، `reducers.ts`).
- تفكيك `app/chat/[id].tsx` (`1,100` سطر سابقاً) إلى مكونات مركّزة في `components/chat/`.

## ⚡ جاهزية المراسلة الفورية (`Supabase Realtime`)
- إضافة مخطط `SQL` إنتاجي كامل مع سياسات **`Row-Level Security (RLS)`** صارمة في [`supabase/migrations/0001_siraj_realtime.sql`](../supabase/migrations/0001_siraj_realtime.sql).
- إضافة محرك [`lib/realtime-sync.ts`](../lib/realtime-sync.ts) مع إزالة تكرار الرسائل وتدهور رشيق للوضع المحلي عند عدم ضبط المفاتيح.
- دليل إعداد عربي سريع في [`docs/SUPABASE_REALTIME_AR.md`](SUPABASE_REALTIME_AR.md).

## 📱 نسخة الأندرويد (`APK`) والتحقق
- مبني عبر `Expo EAS` (`com.app.sirajmessenger` · `v2.0.0`) لمعماريتي `arm64-v8a` و`armeabi-v7a`.
- يجتاز جميع الفحوص: `tsc --noEmit` (`0` أخطاء)، `core:check` (`0` أخطاء)، `eslint . --max-warnings=0` (`0` أخطاء · `0` تحذيرات)، و`vitest run` بنجاح `100%`.

</div>
