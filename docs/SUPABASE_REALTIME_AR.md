<div dir="rtl" align="right">

# ⚡ دليل تفعيل المراسلة الفورية في سراج `v2.0` (`Supabase Realtime`)

يعمل **سراج `v2.0`** فوراً بالوضع المحلي (أو عبر غرف `LAN` و`Bluetooth`) بدون أي إعداد. وعندما ترغب بتفعيل المراسلة السحابية الفورية بين المستخدمين عبر الإنترنت، اتبع هذه الخطوات الثلاث فقط:

## 1. إنشاء مشروع `Supabase` وتطبيق مخطط الجداول و`RLS`

1. أنشئ مشروعاً مجانياً على [Supabase](https://supabase.com/).
2. افتح `SQL Editor` داخل لوحة تحكم المشروع.
3. انسخ محتوى الملف [`supabase/migrations/0001_siraj_realtime.sql`](../supabase/migrations/0001_siraj_realtime.sql) وشغّله مرة واحدة.

> يتضمن المخطط جداول `profiles`، `conversations`، `conversation_members`، `messages`، `message_reactions`، `user_blocks`، و`content_reports` مع **سياسات `Row-Level Security` صارمة** بحيث لا يقرأ أي مستخدم سوى المحادثات التي ينتمي إليها فعلياً.

## 2. إضافة المفاتيح العامة فقط (بدون `Service Role Key`)

انسخ `Project URL` و`anon public key` من `Project Settings → API`:

- **للتطوير المحلي** (في ملف `.env` غير المتعقب بـ `Git`):

</div>

```dotenv
EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-public-anon-key
```

<div dir="rtl" align="right">

- **لبناء الأندرويد `APK` على `Expo EAS`**:

</div>

```bash
eas env:create --name EXPO_PUBLIC_SUPABASE_URL --value "https://your-project-ref.supabase.co" --environment preview --visibility plaintext
eas env:create --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "your-public-anon-key" --environment preview --visibility plaintext
```

<div dir="rtl" align="right">

## 3. ماذا يحدث تلقائياً داخل التطبيق؟

- تتحول شاشة الترحيب وتسجيل الدخول تلقائياً إلى `Supabase Auth`.
- تتحول المحادثات إلى بث فوري (`Supabase Realtime`) مع إزالة تكرار الرسائل عبر `core_envelope_id`.
- إذا انقطع الإنترنت أو حُذفت المفاتيح، يعود سراج بهدوء للوضع المحلي دون أي انهيار.

</div>
