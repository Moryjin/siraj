import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Alert, Image, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";

import { AppScreen, Avatar, IconTap, StatusPill } from "@/components/siraj";
import { SirajIdField } from "@/components/siraj-id-field";
import { canChangeId, canChangeName, nextIdChangeAt, nextNameChangeAt } from "@/lib/profile-change-limits";
import { isLocalSirajIdAvailable, validateSirajId } from "@/lib/siraj-id";
import { useSiraj, useSirajColors } from "@/lib/siraj-store";

export default function ProfileScreen() {
  const router = useRouter();
  const { state, setProfile, isRTL } = useSiraj();
  const colors = useSirajColors();
  const [name, setName] = useState(state.profile.name);
  const [handle, setHandle] = useState(state.profile.id.replace(/^@/, ""));
  const knownIds = state.chats.map((chat) => chat.handle);
  const nameChangeAllowed = canChangeName(state.profile);
  const idChangeAllowed = canChangeId(state.profile);
  const formatAvailableAt = (time?: number) => time ? new Intl.DateTimeFormat(isRTL ? "ar" : "en", { dateStyle: "medium" }).format(new Date(time)) : "";
  const nameLockText = `يمكن تغيير الاسم مجدداً في ${formatAvailableAt(nextNameChangeAt(state.profile))}`;
  const idLockText = `يمكن تغيير المعرّف مجدداً في ${formatAvailableAt(nextIdChangeAt(state.profile))}`;
  const shareProfile = async () => { const id = state.profile.id ? `@${state.profile.id.replace(/^@/, "")}` : "@siraj"; await Share.share({ message: `أضفني على سراج عبر المعرّف ${id}` }); };
  const pickAvatar = async (camera: boolean) => {
    if (camera) {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) { Alert.alert("إذن الكاميرا", "يحتاج سراج إلى إذن الكاميرا لالتقاط صورة شخصية."); return; }
    }
    const result = camera ? await ImagePicker.launchCameraAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect: [1, 1], quality: 0.85 }) : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect: [1, 1], quality: 0.85 });
    if (!result.canceled) setProfile({ avatarUri: result.assets[0].uri });
  };
  const save = () => {
    const nameChanged = name.trim() !== state.profile.name;
    const idChanged = handle !== state.profile.id.replace(/^@/, "");
    if (nameChanged && !nameChangeAllowed) { Alert.alert("تغيير الاسم", nameLockText); return; }
    if (idChanged && !idChangeAllowed) { Alert.alert("تغيير المعرّف", idLockText); return; }
    if (validateSirajId(handle)) { Alert.alert("معرّف سراج", "استخدم معرّفاً إنجليزياً صحيحاً قبل الحفظ."); return; }
    const differentFromCurrent = handle !== state.profile.id.replace(/^@/, "");
    if (differentFromCurrent && !isLocalSirajIdAvailable(handle, knownIds)) { Alert.alert("معرّف سراج", "هذا المعرّف مستخدم محلياً. اختر اقتراحاً آخر."); return; }
    setProfile({ name: name.trim() || state.profile.name, id: handle });
  };
  return (
    <AppScreen>
      <View style={[styles.top, { flexDirection: isRTL ? "row-reverse" : "row" }]}><IconTap icon={isRTL ? "arrow-forward" : "arrow-back"} label="رجوع" onPress={() => router.back()} /><Text style={[styles.title, { color: colors.text }]}>الملف الشخصي</Text><Pressable onPress={save}><Text style={[styles.save, { color: colors.primary }]}>حفظ</Text></Pressable></View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.avatarArea}>{state.profile.avatarUri ? <Image source={{ uri: state.profile.avatarUri }} style={styles.avatar} /> : <Avatar name={state.profile.name || "سراج"} size={106} color={colors.primary} />}<Pressable accessibilityRole="button" accessibilityLabel="فتح الإعدادات" onPress={() => router.push("/(tabs)/settings" as never)} style={[styles.avatarGear, { backgroundColor: colors.surface, borderColor: colors.border }]}><MaterialIcons name="settings" size={19} color={colors.primary} /></Pressable><View style={[styles.level, { backgroundColor: colors.surface, borderColor: colors.border }]}><MaterialIcons name="bolt" size={14} color="#E3A600" /><Text style={[styles.levelText, { color: colors.text }]}>المستوى {state.profile.level}</Text></View></View>
        <View style={[styles.imageActions, { flexDirection: isRTL ? "row-reverse" : "row" }]}><Pressable onPress={() => pickAvatar(false)} style={[styles.imageAction, { backgroundColor: colors.elevated, flexDirection: isRTL ? "row-reverse" : "row" }]}><MaterialIcons name="photo-library" size={18} color={colors.primary} /><Text style={[styles.imageActionText, { color: colors.primary }]}>المعرض</Text></Pressable><Pressable onPress={() => pickAvatar(true)} style={[styles.imageAction, { backgroundColor: colors.elevated, flexDirection: isRTL ? "row-reverse" : "row" }]}><MaterialIcons name="photo-camera" size={18} color={colors.primary} /><Text style={[styles.imageActionText, { color: colors.primary }]}>الكاميرا</Text></Pressable></View>
        <Pressable onPress={() => void shareProfile()} style={({ pressed }) => [styles.inviteCard, { backgroundColor: colors.surface, borderColor: colors.border, flexDirection: isRTL ? "row-reverse" : "row", opacity: pressed ? 0.72 : 1 }]}><View style={[styles.inviteIcon, { backgroundColor: "#ECEBFF" }]}><MaterialIcons name="person-add-alt-1" size={19} color={colors.primary} /></View><View style={{ flex: 1 }}><Text style={[styles.inviteTitle, { color: colors.text, textAlign: isRTL ? "right" : "left" }]}>دعوة صديق إلى سراج</Text><Text style={[styles.inviteSub, { color: colors.muted, textAlign: isRTL ? "right" : "left" }]}>شارك معرّفك ليضيفك مباشرة</Text></View><MaterialIcons name={isRTL ? "chevron-left" : "chevron-right"} size={22} color={colors.muted} /></Pressable>
        <Pressable onPress={() => router.push("/bluetooth-chat" as never)} style={({ pressed }) => [styles.inviteCard, { backgroundColor: colors.surface, borderColor: colors.border, flexDirection: isRTL ? "row-reverse" : "row", opacity: pressed ? 0.72 : 1 }]}><View style={[styles.inviteIcon, { backgroundColor: "#ECEBFF" }]}><MaterialIcons name="bluetooth" size={19} color={colors.primary} /></View><View style={{ flex: 1 }}><Text style={[styles.inviteTitle, { color: colors.text, textAlign: isRTL ? "right" : "left" }]}>مراسلة البلوتوث</Text><Text style={[styles.inviteSub, { color: colors.muted, textAlign: isRTL ? "right" : "left" }]}>رسائل قريبة دون إنترنت على Android</Text></View><MaterialIcons name={isRTL ? "chevron-left" : "chevron-right"} size={22} color={colors.muted} /></Pressable>
        <Pressable onPress={() => router.push("/call-history" as never)} style={({ pressed }) => [styles.inviteCard, { backgroundColor: colors.surface, borderColor: colors.border, flexDirection: isRTL ? "row-reverse" : "row", opacity: pressed ? 0.72 : 1 }]}><View style={[styles.inviteIcon, { backgroundColor: "#E9F8F3" }]}><MaterialIcons name="call" size={19} color="#16866C" /></View><View style={{ flex: 1 }}><Text style={[styles.inviteTitle, { color: colors.text, textAlign: isRTL ? "right" : "left" }]}>سجل المكالمات</Text><Text style={[styles.inviteSub, { color: colors.muted, textAlign: isRTL ? "right" : "left" }]}>التاريخ والمدة ونوع المكالمات السابقة</Text></View><MaterialIcons name={isRTL ? "chevron-left" : "chevron-right"} size={22} color={colors.muted} /></Pressable>
        <Pressable onPress={() => router.push("/create-status" as never)} style={({ pressed }) => [styles.inviteCard, { backgroundColor: colors.surface, borderColor: colors.border, flexDirection: isRTL ? "row-reverse" : "row", opacity: pressed ? 0.72 : 1 }]}><View style={[styles.inviteIcon, { backgroundColor: "#E9F8F3" }]}><MaterialIcons name="add-a-photo" size={19} color="#16866C" /></View><View style={{ flex: 1 }}><Text style={[styles.inviteTitle, { color: colors.text, textAlign: isRTL ? "right" : "left" }]}>إضافة حالة سريعة</Text><Text style={[styles.inviteSub, { color: colors.muted, textAlign: isRTL ? "right" : "left" }]}>نص أو صورة تظهر لمدة 24 ساعة</Text></View><MaterialIcons name={isRTL ? "chevron-left" : "chevron-right"} size={22} color={colors.muted} /></Pressable>
        <Pressable onPress={() => router.push("/appearance" as never)} style={({ pressed }) => [styles.inviteCard, { backgroundColor: colors.surface, borderColor: colors.border, flexDirection: isRTL ? "row-reverse" : "row", opacity: pressed ? 0.72 : 1 }]}><View style={[styles.inviteIcon, { backgroundColor: "#ECEBFF" }]}><MaterialIcons name="brightness-4" size={19} color={colors.primary} /></View><View style={{ flex: 1 }}><Text style={[styles.inviteTitle, { color: colors.text, textAlign: isRTL ? "right" : "left" }]}>المظهر والشاشة</Text><Text style={[styles.inviteSub, { color: colors.muted, textAlign: isRTL ? "right" : "left" }]}>فاتح وداكن وأسود عميق AMOLED</Text></View><MaterialIcons name={isRTL ? "chevron-left" : "chevron-right"} size={22} color={colors.muted} /></Pressable>
        <Pressable onPress={() => router.push("/browser" as never)} style={({ pressed }) => [styles.inviteCard, { backgroundColor: colors.surface, borderColor: colors.border, flexDirection: isRTL ? "row-reverse" : "row", opacity: pressed ? 0.72 : 1 }]}><View style={[styles.inviteIcon, { backgroundColor: "#E9F8F3" }]}><MaterialIcons name="language" size={19} color="#16866C" /></View><View style={{ flex: 1 }}><Text style={[styles.inviteTitle, { color: colors.text, textAlign: isRTL ? "right" : "left" }]}>تصفح الويب</Text><Text style={[styles.inviteSub, { color: colors.muted, textAlign: isRTL ? "right" : "left" }]}>بحث Google ومواقع الويب داخل سراج</Text></View><MaterialIcons name={isRTL ? "chevron-left" : "chevron-right"} size={22} color={colors.muted} /></Pressable>
        <View style={[styles.xpCard, { backgroundColor: colors.elevated }]}><View style={styles.xpTop}><View><Text style={[styles.xpTitle, { color: colors.text }]}>تقدم الحساب</Text><Text style={[styles.xpSub, { color: colors.muted }]}>{state.profile.xp} من {state.profile.xpToNext} نقطة للانتقال</Text></View><StatusPill text={`+${state.profile.xpToNext - state.profile.xp} XP`} tone="mint" /></View><View style={[styles.progressTrack, { backgroundColor: colors.border }]}><View style={[styles.progressValue, { backgroundColor: colors.primary, width: `${(state.profile.xp / state.profile.xpToNext) * 100}%` }]} /></View></View>
        <Text style={[styles.label, { color: colors.text, textAlign: isRTL ? "right" : "left" }]}>الاسم الظاهر</Text><TextInput value={name} editable={nameChangeAllowed} onChangeText={setName} style={[styles.input, { borderColor: colors.border, backgroundColor: colors.surface, color: colors.text, textAlign: isRTL ? "right" : "left", opacity: nameChangeAllowed ? 1 : 0.66 }]} />{!nameChangeAllowed ? <Text style={[styles.limitText, { color: colors.muted, textAlign: isRTL ? "right" : "left" }]}>{nameLockText}</Text> : null}
        <SirajIdField value={handle} onChange={setHandle} seed={name || state.profile.email.split("@")[0]} knownIds={knownIds} locked={!idChangeAllowed} lockedMessage={idLockText} />
        <Pressable onPress={() => router.push("/language" as never)} style={({ pressed }) => [styles.languageCard, { backgroundColor: colors.surface, borderColor: colors.border, flexDirection: isRTL ? "row-reverse" : "row", opacity: pressed ? 0.75 : 1 }]}><View style={{ flex: 1 }}><Text style={[styles.languageTitle, { color: colors.text, textAlign: isRTL ? "right" : "left" }]}>لغة التطبيق</Text><Text style={[styles.languageSub, { color: colors.muted, textAlign: isRTL ? "right" : "left" }]}>العربية والإنجليزية والفرنسية والتركية والإسبانية</Text></View><MaterialIcons name={isRTL ? "chevron-left" : "chevron-right"} size={23} color={colors.muted} /></Pressable>
      </ScrollView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  top: { alignItems: "center", justifyContent: "space-between", paddingTop: 10 },
  title: { fontSize: 18, fontWeight: "900" },
  save: { fontSize: 14, fontWeight: "900", padding: 10 },
  content: { paddingBottom: 38 },
  avatarArea: { alignItems: "center", marginTop: 22, position: "relative" },
  avatar: { width: 106, height: 106, borderRadius: 53 },
  avatarGear: { position: "absolute", top: -4, right: -21, width: 37, height: 37, borderRadius: 19, borderWidth: 1, alignItems: "center", justifyContent: "center", elevation: 2 },
  level: { position: "absolute", bottom: -7, flexDirection: "row", alignItems: "center", gap: 3, paddingHorizontal: 9, paddingVertical: 5, borderRadius: 99, borderWidth: 1 },
  levelText: { fontSize: 11, fontWeight: "900" },
  imageActions: { justifyContent: "center", gap: 10, marginTop: 21 },
  imageAction: { alignItems: "center", gap: 6, paddingVertical: 9, paddingHorizontal: 13, borderRadius: 13 },
  imageActionText: { fontSize: 12, fontWeight: "900" },
  inviteCard: { alignItems: "center", gap: 10, borderWidth: 1, borderRadius: 18, padding: 12, marginTop: 14 },
  inviteIcon: { width: 38, height: 38, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  inviteTitle: { fontSize: 12, fontWeight: "900" },
  inviteSub: { fontSize: 10, marginTop: 3 },
  xpCard: { padding: 15, borderRadius: 18, marginTop: 21 },
  xpTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  xpTitle: { fontSize: 13, fontWeight: "900" },
  xpSub: { fontSize: 11, marginTop: 4 },
  progressTrack: { height: 7, borderRadius: 5, overflow: "hidden", marginTop: 13 },
  progressValue: { height: "100%", borderRadius: 5 },
  label: { fontSize: 13, fontWeight: "900", marginTop: 20, marginBottom: 8 },
  input: { height: 51, borderRadius: 15, borderWidth: 1, paddingHorizontal: 14, fontSize: 14 },
  languageCard: { alignItems: "center", padding: 14, borderWidth: 1, borderRadius: 18, marginTop: 20 },
  limitText: { fontSize: 10, lineHeight: 16, marginTop: 5 },
  languageTitle: { fontSize: 13, fontWeight: "900" },
  languageSub: { fontSize: 11, marginTop: 4 },
});
