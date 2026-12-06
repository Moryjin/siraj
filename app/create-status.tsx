import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import {
  Alert,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";

import { AppScreen, IconTap } from "@/components/siraj";
import { useSiraj, useSirajColors } from "@/lib/siraj-store";

export default function CreateStatusScreen() {
  const router = useRouter();
  const { addStatus, isRTL } = useSiraj();
  const colors = useSirajColors();
  const [text, setText] = useState("");
  const [imageUri, setImageUri] = useState<string>();
  const publish = () => {
    if (!addStatus({ text, imageUri })) {
      Alert.alert("أضف محتوى", "اكتب نصاً قصيراً أو اختر صورة للحالة.");
      return;
    }
    router.back();
  };
  const pick = async (camera: boolean) => {
    if (camera) {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("إذن الكاميرا", "اسمح بالكاميرا لالتقاط حالة صورية.");
        return;
      }
    }
    const result = camera
      ? await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          quality: 0.8,
        })
      : await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          quality: 0.8,
        });
    if (!result.canceled) setImageUri(result.assets[0]?.uri);
  };
  return (
    <AppScreen>
      <View
        style={[
          styles.header,
          { flexDirection: isRTL ? "row-reverse" : "row" },
        ]}
      >
        <IconTap
          icon={isRTL ? "arrow-forward" : "arrow-back"}
          label="إلغاء"
          onPress={() => router.back()}
        />
        <Text style={[styles.title, { color: colors.text }]}>حالة جديدة</Text>
        <Pressable
          disabled={!text.trim() && !imageUri}
          onPress={publish}
          style={({ pressed }) => [
            styles.publish,
            {
              backgroundColor: colors.primary,
              opacity: (!text.trim() && !imageUri) || pressed ? 0.55 : 1,
            },
          ]}
        >
          <Text style={styles.publishText}>نشر</Text>
        </Pressable>
      </View>
      <View
        style={[
          styles.notice,
          {
            backgroundColor: colors.elevated,
            flexDirection: isRTL ? "row-reverse" : "row",
          },
        ]}
      >
        <MaterialIcons name="schedule" size={17} color={colors.primary} />
        <Text
          style={[
            styles.noticeText,
            { color: colors.muted, textAlign: isRTL ? "right" : "left" },
          ]}
        >
          تظهر الحالة لمدة 24 ساعة في سراج.
        </Text>
      </View>
      <TextInput
        autoFocus
        multiline
        value={text}
        onChangeText={setText}
        maxLength={280}
        placeholder="شارك لحظة قصيرة..."
        placeholderTextColor={colors.muted}
        textAlignVertical="top"
        style={[
          styles.input,
          {
            color: colors.text,
            backgroundColor: colors.surface,
            borderColor: colors.border,
            textAlign: isRTL ? "right" : "left",
          },
        ]}
      />
      {imageUri ? (
        <View style={styles.previewWrap}>
          <Image source={{ uri: imageUri }} style={styles.preview} />
          <Pressable
            onPress={() => setImageUri(undefined)}
            style={styles.remove}
          >
            <MaterialIcons name="close" size={17} color="#FFFFFF" />
          </Pressable>
        </View>
      ) : null}
      <View
        style={[
          styles.actions,
          { flexDirection: isRTL ? "row-reverse" : "row" },
        ]}
      >
        <Pressable
          onPress={() => void pick(false)}
          style={[
            styles.action,
            {
              backgroundColor: colors.elevated,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          <MaterialIcons name="photo-library" size={20} color="#2FAF83" />
          <Text style={[styles.actionText, { color: colors.text }]}>
            من المعرض
          </Text>
        </Pressable>
        <Pressable
          onPress={() => void pick(true)}
          style={[
            styles.action,
            {
              backgroundColor: colors.elevated,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          <MaterialIcons name="photo-camera" size={20} color={colors.primary} />
          <Text style={[styles.actionText, { color: colors.text }]}>
            التقاط صورة
          </Text>
        </Pressable>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: { height: 56, alignItems: "center", justifyContent: "space-between" },
  title: { fontSize: 17, fontWeight: "900" },
  publish: {
    minWidth: 58,
    height: 37,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  publishText: { color: "#FFFFFF", fontSize: 12, fontWeight: "900" },
  notice: {
    borderRadius: 15,
    alignItems: "center",
    gap: 7,
    padding: 11,
    marginTop: 14,
  },
  noticeText: { flex: 1, fontSize: 11, lineHeight: 17 },
  input: {
    minHeight: 155,
    borderWidth: 1,
    borderRadius: 19,
    padding: 14,
    marginTop: 13,
    fontSize: 16,
    lineHeight: 24,
  },
  previewWrap: { position: "relative", marginTop: 13 },
  preview: {
    width: "100%",
    height: 260,
    borderRadius: 19,
    backgroundColor: "#E9ECF3",
  },
  remove: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(18,24,35,0.72)",
  },
  actions: { gap: 9, marginTop: 14 },
  action: {
    flex: 1,
    minHeight: 50,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  actionText: { fontSize: 11, fontWeight: "900" },
});
