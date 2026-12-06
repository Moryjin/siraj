import * as ScreenCapture from "expo-screen-capture";
import { useEffect } from "react";
import { Platform } from "react-native";

/**
 * حماية أصلية للمحتوى الحساس أثناء المحادثة أو المكالمة.
 * لا تُعرض على الويب لأن واجهات المتصفح لا تمنح التطبيق تحكماً موثوقاً
 * في لقطات الشاشة أو التسجيل.
 */
function NativeConversationPrivacyShield() {
  ScreenCapture.usePreventScreenCapture("siraj-conversation-privacy");

  useEffect(() => {
    if (Platform.OS !== "ios") return;

    void ScreenCapture.enableAppSwitcherProtectionAsync(0.86).catch(
      () => undefined,
    );
    return () => {
      void ScreenCapture.disableAppSwitcherProtectionAsync().catch(
        () => undefined,
      );
    };
  }, []);

  return null;
}

/**
 * أضفه إلى أي شاشة تحتوي رسائل أو فيديو أو محتوى خاص.
 * Android يستخدم FLAG_SECURE، بينما يفعّل iOS حماية لقطة مبدّل التطبيقات
 * ويطلب من النظام منع الالتقاط في الإصدارات المدعومة.
 */
export function ConversationPrivacyShield() {
  if (Platform.OS === "web") return null;
  return <NativeConversationPrivacyShield />;
}

export const protectedCopyNotice =
  "تم منع نسخ الرسالة وتسجيل محاولة محلية. إشعار الطرف الآخر يحتاج مزامنة خادمية مشتركة في النسخة الكاملة.";
