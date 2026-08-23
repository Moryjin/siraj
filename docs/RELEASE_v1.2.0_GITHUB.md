# سراج v1.2.0 — التطبيق الكامل مع Siraj Core

هذا الإصدار يتضمن **تطبيق سراج الكامل** بكل واجهاته وميزاته المحلية ووثائقه، وليس Siraj Core وحده. أضيفت طبقة `@siraj/core` مستقلة داخل المستودع، وتحتوي عقود الهوية والإثبات ومغلفات الرسائل وواجهات النقل والتدقيق وصلاحيات الإضافات والسياسات.

يربط التطبيق الرسائل المحلية الجديدة ببيانات Core وصفية خالية من النص والوسائط والأسرار، بحالة `local-only`. لا يدعي الإصدار تشفيراً طرفياً نهائياً أو شبكة Mesh أو Relay أو تحقق QR عملياً؛ هذه مراحل مستقبلية تحتاج مراجعة أمنية مستقلة.

| الأصل | المحتوى |
|---|---|
| `siraj-v1.2.0-user-release.zip` | كامل تطبيق سراج وSiraj Core والأدلة ومخرجات بناء Core |
| `siraj-v1.2.0-user-release.zip.sha256` | بصمة تحقق لأرشيف المستخدم |
| `siraj-core-v0.1.0.tgz` | حزمة Siraj Core القابلة للفحص والتجربة مستقلة |
| `siraj-core-v0.1.0.tgz.sha256` | بصمة تحقق لحزمة Core |

راجع [شرح Siraj Core بالعربية](SIRAJ_CORE_AR.md) و[ملاحظات الإصدار العربية](RELEASE_NOTES_v1.2.0_AR.md) للتفاصيل والحدود.

---

# Siraj v1.2.0 — complete app with Siraj Core

This release contains the **complete Siraj application** with its local features, interfaces, and documentation; it is not a Core-only release. It adds the standalone `@siraj/core` layer for identity evidence, versioned message envelopes, transport interfaces, audit records, plugin capabilities, and policies.

The application maps new local messages to content-free Core metadata in a `local-only` state. This release does not claim finished end-to-end encryption, a Mesh network, a public Relay, or working device QR verification; those are future stages requiring independent security review.

| Asset | Contents |
|---|---|
| `siraj-v1.2.0-user-release.zip` | Complete Siraj application, Siraj Core, guides, and Core build output |
| `siraj-v1.2.0-user-release.zip.sha256` | User archive checksum |
| `siraj-core-v0.1.0.tgz` | Standalone inspectable and reusable Siraj Core package |
| `siraj-core-v0.1.0.tgz.sha256` | Core package checksum |

See the [English Siraj Core guide](SIRAJ_CORE_EN.md) and [English release notes](RELEASE_NOTES_v1.2.0_EN.md) for implementation details and boundaries.
