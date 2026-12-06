import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

if (Platform.OS !== "web") {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: false,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

export async function showSirajTestNotification() {
  if (Platform.OS === "web") return false;
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("siraj-messages", {
      name: "رسائل سراج",
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 150],
      lightColor: "#D97706",
    });
  }
  const current = await Notifications.getPermissionsAsync();
  const permission =
    current.status === "granted"
      ? current
      : await Notifications.requestPermissionsAsync();
  if (permission.status !== "granted") return false;
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "سراج جاهز",
      body: "تم تفعيل إشعاراتك المحلية بنجاح.",
      data: { url: "/(tabs)" },
    },
    trigger: Platform.OS === "android" ? { channelId: "siraj-messages" } : null,
  });
  return true;
}
