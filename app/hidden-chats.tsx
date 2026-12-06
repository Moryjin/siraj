import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";

import { AppScreen, Avatar, IconTap } from "@/components/siraj";
import {
  hasVaultPin,
  vaultPinLockout,
  verifyVaultPin,
} from "@/lib/secure-vault";
import { useSiraj, useSirajColors } from "@/lib/siraj-store";

export default function HiddenChatsScreen() {
  const router = useRouter();
  const { state, isRTL } = useSiraj();
  const colors = useSirajColors();
  const [pin, setPin] = useState("");
  const [unlocked, setUnlocked] = useState(false);

  const unlock = async () => {
    const lockStatus = vaultPinLockout.getLockStatus();
    if (lockStatus.locked) {
      const waitSeconds = Math.max(1, Math.ceil(lockStatus.remainingMs / 1000));
      Alert.alert(
        "تم إيقاف المحاولات مؤقتاً",
        `حاول مرة أخرى بعد ${waitSeconds} ثانية لحماية مساحتك الخاصة.`,
      );
      return;
    }

    if (!(await hasVaultPin())) {
      Alert.alert("تعيين رمز", "عيّن رمزاً أولاً من إعدادات الخصوصية.");
      router.replace("/privacy" as never);
      return;
    }

    if (await verifyVaultPin(pin)) {
      vaultPinLockout.recordSuccess();
      setUnlocked(true);
      setPin("");
      return;
    }

    const failure = vaultPinLockout.recordFailure();
    setPin("");
    if (failure.locked) {
      const waitSeconds = Math.max(1, Math.ceil(failure.remainingMs / 1000));
      Alert.alert(
        "تم قفل المحاولات مؤقتاً",
        `تجاوزت عدد المحاولات المسموح بها. انتظر ${waitSeconds} ثانية ثم أعد المحاولة.`,
      );
      return;
    }

    Alert.alert(
      "رمز غير صحيح",
      `تأكد من رمز القفل وحاول مرة أخرى. المحاولات المتبقية: ${failure.attemptsLeft}.`,
    );
  };

  const hidden = state.chats.filter((chat) => chat.hidden);

  if (!unlocked) {
    return (
      <AppScreen>
        <View
          style={[styles.top, { flexDirection: isRTL ? "row-reverse" : "row" }]}
        >
          <IconTap
            icon={isRTL ? "arrow-forward" : "arrow-back"}
            label="رجوع"
            onPress={() => router.back()}
          />
          <Text style={[styles.title, { color: colors.text }]}>
            المساحة الخاصة
          </Text>
          <View style={{ width: 42 }} />
        </View>
        <View
          style={[
            styles.lockCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={[styles.lockIcon, { backgroundColor: colors.primary }]}>
            <MaterialIcons name="lock" size={30} color="#FFFFFF" />
          </View>
          <Text style={[styles.lockTitle, { color: colors.text }]}>
            أدخل رمز القفل
          </Text>
          <Text style={[styles.lockSub, { color: colors.muted }]}>
            لن تظهر المحادثات المخفية في قائمة المحادثات العادية.
          </Text>
          <TextInput
            autoFocus
            value={pin}
            onChangeText={setPin}
            keyboardType="number-pad"
            secureTextEntry
            maxLength={8}
            placeholder="••••"
            placeholderTextColor={colors.muted}
            style={[
              styles.pin,
              { backgroundColor: colors.elevated, color: colors.text },
            ]}
            onSubmitEditing={unlock}
          />
          <Pressable
            onPress={unlock}
            style={({ pressed }) => [
              styles.unlock,
              { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <Text style={styles.unlockText}>فتح المساحة</Text>
          </Pressable>
        </View>
      </AppScreen>
    );
  }

  return (
    <AppScreen>
      <View
        style={[styles.top, { flexDirection: isRTL ? "row-reverse" : "row" }]}
      >
        <IconTap
          icon={isRTL ? "arrow-forward" : "arrow-back"}
          label="رجوع"
          onPress={() => router.back()}
        />
        <Text style={[styles.title, { color: colors.text }]}>
          المساحة الخاصة
        </Text>
        <View style={{ width: 42 }} />
      </View>
      <FlatList
        style={{ marginTop: 20 }}
        data={hidden}
        keyExtractor={(chat) => chat.id}
        renderItem={({ item }) => (
          <Pressable
            onPress={() =>
              router.push({
                pathname: "/chat/[id]",
                params: { id: item.id },
              } as never)
            }
            style={[
              styles.hiddenRow,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                flexDirection: isRTL ? "row-reverse" : "row",
              },
            ]}
          >
            <Avatar name={item.name} color={item.avatarColor} />
            <View style={{ flex: 1 }}>
              <Text
                style={[
                  styles.hiddenName,
                  { color: colors.text, textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {item.name}
              </Text>
              <Text
                style={[
                  styles.hiddenSub,
                  { color: colors.muted, textAlign: isRTL ? "right" : "left" },
                ]}
              >
                {item.lastMessage}
              </Text>
            </View>
            <MaterialIcons name="lock" size={19} color={colors.primary} />
          </Pressable>
        )}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  top: {
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 10,
  },
  title: { fontSize: 18, fontWeight: "900" },
  lockCard: {
    borderWidth: 1,
    borderRadius: 25,
    padding: 24,
    alignItems: "center",
    marginTop: 70,
  },
  lockIcon: {
    width: 64,
    height: 64,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
  },
  lockTitle: { fontSize: 20, fontWeight: "900" },
  lockSub: { fontSize: 12, textAlign: "center", lineHeight: 18, marginTop: 8 },
  pin: {
    width: "100%",
    height: 52,
    borderRadius: 15,
    marginTop: 19,
    fontSize: 19,
    fontWeight: "900",
    letterSpacing: 7,
    textAlign: "center",
  },
  unlock: {
    width: "100%",
    height: 50,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },
  unlockText: { color: "#FFFFFF", fontWeight: "900" },
  hiddenRow: {
    borderWidth: 1,
    borderRadius: 18,
    alignItems: "center",
    padding: 13,
    gap: 11,
    marginBottom: 10,
  },
  hiddenName: { fontWeight: "900", fontSize: 14 },
  hiddenSub: { fontSize: 11, marginTop: 4 },
});
