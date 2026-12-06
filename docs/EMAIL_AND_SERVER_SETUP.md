<div dir="rtl" align="right">

# دليل ضبط السيرفر الحيّ والبريد الإلكتروني — `Siraj v6.0`

## 1. تفعيل جميع جداول ومزايا `v6.0` على السيرفر الحيّ (خطوة واحدة!)
1. افتح محرّر `SQL` الخاص بمشروع سراج مباشرة:
   `https://supabase.com/dashboard/project/ujrstuexttuanfrjhrkw/sql/new`
2. انسخ كامل محتوى الملف [APPLY_ALL_0004_TO_0009.sql](../supabase/migrations/APPLY_ALL_0004_TO_0009.sql) والصقه في المحرّر ثم اضغط **`Run`**.
3. هذا الملف آمن للتكرار (`Idempotent`)، يفعّل جميع الجداول والدوال (`user_devices`, `user_e2ee_bundles`, `siraj-media`, `group_metadata`, `social_posts`, `social_stories`, `call_logs`) مع سياسات `RLS` الصارمة، ويُعيد تحميل كاش `PostgREST` فورًا.

---

## 2. ضبط روابط التحويل (`URL Configuration`)
افتح: `https://supabase.com/dashboard/project/ujrstuexttuanfrjhrkw/auth/url-configuration`
- **`Site URL`**:
  `https://moryjin.github.io/siraj/`
- **`Redirect URLs`** (أضف كليهما):
  - `https://moryjin.github.io/siraj/**`
  - `siraj://**`

---

## 3. قوالب البريد الإلكتروني العربية (كود `OTP` + زر تفعيل بضغطة واحدة)
افتح: `https://supabase.com/dashboard/project/ujrstuexttuanfrjhrkw/auth/templates`

### أ) قالب **`Confirm signup`**
- **Subject:** `رمز تأكيد حسابك في سراج · {{ .Token }}`
- **Body (HTML):**

</div>

```html
<div dir="rtl" style="font-family: Tahoma, Arial, sans-serif; background:#0b1021; color:#f8fafc; padding:32px 20px; border-radius:16px; max-width:520px; margin:auto; text-align:right;">
  <h2 style="color:#f59e0b; margin-top:0;">مرحباً بك في سراج ✨</h2>
  <p style="color:#cbd5e1; line-height:1.7;">
    شكراً لإنشاء حسابك في <strong>سراج</strong> — مساحة المراسلة العربية المستقلة بدون رقم هاتف.
  </p>
  <div style="background:#131a33; border:1px solid #f59e0b55; border-radius:12px; padding:18px; text-align:center; margin:20px 0;">
    <div style="font-size:13px; color:#94a3b8; margin-bottom:6px;">رمز التحقق السريع (OTP)</div>
    <div style="font-size:32px; font-weight:bold; letter-spacing:8px; color:#f59e0b; font-family:monospace;">{{ .Token }}</div>
  </div>
  <p style="text-align:center; margin:22px 0;">
    <a href="{{ .ConfirmationURL }}" style="display:inline-block; background:#f59e0b; color:#0b1021; font-weight:bold; text-decoration:none; padding:12px 28px; border-radius:10px;">
      أو اضغط هنا لتأكيد البريد مباشرة
    </a>
  </p>
  <p style="font-size:12px; color:#64748b;">
    إذا لم تطلب إنشاء حساب في سراج، يمكنك تجاهل هذه الرسالة بأمان.
  </p>
</div>
```

<div dir="rtl" align="right">

### ب) قالب **`Reset Password`**
- **Subject:** `استعادة كلمة مرور حسابك في سراج`
- **Body (HTML):**

</div>

```html
<div dir="rtl" style="font-family: Tahoma, Arial, sans-serif; background:#0b1021; color:#f8fafc; padding:32px 20px; border-radius:16px; max-width:520px; margin:auto; text-align:right;">
  <h2 style="color:#f59e0b; margin-top:0;">طلب استعادة كلمة المرور 🔐</h2>
  <p style="color:#cbd5e1; line-height:1.7;">
    اضغط على الزر أدناه لإعادة تعيين كلمة مرور حسابك في سراج، أو استخدم الرمز المرفق:
  </p>
  <div style="background:#131a33; border:1px solid #38bdf855; border-radius:12px; padding:16px; text-align:center; margin:18px 0;">
    <div style="font-size:28px; font-weight:bold; letter-spacing:6px; color:#38bdf8; font-family:monospace;">{{ .Token }}</div>
  </div>
  <p style="text-align:center; margin:20px 0;">
    <a href="{{ .ConfirmationURL }}" style="display:inline-block; background:#f59e0b; color:#0b1021; font-weight:bold; text-decoration:none; padding:12px 28px; border-radius:10px;">
      إعادة تعيين كلمة المرور
    </a>
  </p>
</div>
```

<div dir="rtl" align="right">

---

## 4. تجاوز حدّ رسالتين/ساعة عبر **`Custom SMTP`** مجاني!
خادم بريد `Supabase` المدمج يرسل **رسالتين فقط في الساعة** (`2 emails/hour`) وللعناوين الموثّقة فقط أحيانًا! لتشغيل سراج حقيقيًا لجميع المستخدمين مجانًا:
افتح: `https://supabase.com/dashboard/project/ujrstuexttuanfrjhrkw/auth/smtp` وفعّل **`Enable Custom SMTP`** بأحد الخيارين المجانيين:

| المزوّد | الحصة المجانية | Host | Port | Username |
| :--- | :--- | :--- | :---: | :--- |
| **Brevo (الأسهل، بدون بطاقة)** | **300 رسالة / يوم** | `smtp-relay.brevo.com` | `587` | بريدك المسجّل في `Brevo` (`SMTP Login`) |
| **Gmail App Password (للتجربة الشخصية)** | **500 رسالة / يوم** | `smtp.gmail.com` | `587` | بريدك في `Gmail` + `App Password` (16 حرفًا) |
| **Resend (احترافي مع دومين خاص)** | **100 رسالة / يوم** | `smtp.resend.com` | `465` | `resend` + مفتاح `API Key` ككلمة مرور |

</div>
