import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";

import { AppScreen, IconTap, StatusPill } from "@/components/siraj";
import { useSiraj, useSirajColors } from "@/lib/siraj-store";

export default function CreateGroupScreen() {
  const router = useRouter();
  const { createGroup, isRTL } = useSiraj();
  const colors = useSirajColors();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [approval, setApproval] = useState(false);
  const [error, setError] = useState("");
  const create = () => {
    const group = createGroup(
      name,
      description,
      approval ? "approval" : "open",
    );
    if (!group) {
      setError("اكتب اسماً للمجموعة من ثلاثة أحرف على الأقل");
      return;
    }
    router.replace({
      pathname: "/group/[id]",
      params: { id: group.id },
    } as never);
  };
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
        <Text style={[styles.title, { color: colors.text }]}>مجتمع جديد</Text>
        <View style={{ width: 42 }} />
      </View>
      <View
        style={[
          styles.capacity,
          {
            backgroundColor: colors.elevated,
            flexDirection: isRTL ? "row-reverse" : "row",
          },
        ]}
      >
        <View
          style={[styles.capacityIcon, { backgroundColor: colors.primary }]}
        >
          <MaterialIcons name="groups" size={22} color="#FFFFFF" />
        </View>
        <View style={{ flex: 1 }}>
          <Text
            style={[
              styles.capacityTitle,
              { color: colors.text, textAlign: isRTL ? "right" : "left" },
            ]}
          >
            مجتمع يصل إلى ١٬٠٠٠ عضو
          </Text>
          <Text
            style={[
              styles.capacitySub,
              { color: colors.muted, textAlign: isRTL ? "right" : "left" },
            ]}
          >
            ستكون مالك المجموعة وتدير الأدوار وقبول الأعضاء.
          </Text>
        </View>
        <StatusPill text="١٬٠٠٠" />
      </View>
      <Text
        style={[
          styles.label,
          { color: colors.text, textAlign: isRTL ? "right" : "left" },
        ]}
      >
        اسم المجموعة
      </Text>
      <TextInput
        value={name}
        onChangeText={(value) => {
          setName(value);
          setError("");
        }}
        placeholder="مثال: نادي القراءة"
        placeholderTextColor={colors.muted}
        style={[
          styles.input,
          {
            borderColor: colors.border,
            backgroundColor: colors.surface,
            color: colors.text,
            textAlign: isRTL ? "right" : "left",
          },
        ]}
      />
      <Text
        style={[
          styles.label,
          { color: colors.text, textAlign: isRTL ? "right" : "left" },
        ]}
      >
        وصف مختصر
      </Text>
      <TextInput
        value={description}
        onChangeText={setDescription}
        multiline
        placeholder="ما الهدف من مجتمعك؟"
        placeholderTextColor={colors.muted}
        style={[
          styles.textarea,
          {
            borderColor: colors.border,
            backgroundColor: colors.surface,
            color: colors.text,
            textAlign: isRTL ? "right" : "left",
          },
        ]}
      />
      <View
        style={[
          styles.approval,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            flexDirection: isRTL ? "row-reverse" : "row",
          },
        ]}
      >
        <View
          style={[styles.approvalIcon, { backgroundColor: colors.elevated }]}
        >
          <MaterialIcons name="how-to-reg" size={20} color={colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text
            style={[
              styles.approvalTitle,
              { color: colors.text, textAlign: isRTL ? "right" : "left" },
            ]}
          >
            قبول طلبات الانضمام
          </Text>
          <Text
            style={[
              styles.approvalSub,
              { color: colors.muted, textAlign: isRTL ? "right" : "left" },
            ]}
          >
            {approval
              ? "لن ينضم أحد قبل موافقتك"
              : "يمكن للأشخاص الانضمام عبر الرابط"}
          </Text>
        </View>
        <Switch
          value={approval}
          onValueChange={setApproval}
          trackColor={{ false: colors.border, true: "#ABAFFF" }}
          thumbColor="#FFFFFF"
        />
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Pressable
        onPress={create}
        style={({ pressed }) => [
          styles.cta,
          { backgroundColor: colors.primary, opacity: pressed ? 0.83 : 1 },
        ]}
      >
        <Text style={styles.ctaText}>إنشاء المجتمع</Text>
      </Pressable>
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
  capacity: {
    borderRadius: 20,
    padding: 14,
    alignItems: "center",
    gap: 11,
    marginTop: 25,
    marginBottom: 24,
  },
  capacityIcon: {
    width: 42,
    height: 42,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  capacityTitle: { fontSize: 13, fontWeight: "900" },
  capacitySub: { marginTop: 4, fontSize: 11, lineHeight: 16 },
  label: { fontSize: 13, fontWeight: "900", marginBottom: 8, marginTop: 12 },
  input: {
    height: 52,
    borderWidth: 1,
    borderRadius: 15,
    paddingHorizontal: 14,
    fontSize: 15,
  },
  textarea: {
    height: 96,
    borderWidth: 1,
    borderRadius: 15,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    textAlignVertical: "top",
  },
  approval: {
    borderWidth: 1,
    borderRadius: 17,
    padding: 13,
    gap: 10,
    alignItems: "center",
    marginTop: 18,
  },
  approvalIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
  },
  approvalTitle: { fontSize: 13, fontWeight: "900" },
  approvalSub: { fontSize: 11, marginTop: 4 },
  cta: {
    height: 53,
    borderRadius: 17,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 23,
  },
  ctaText: { color: "#FFFFFF", fontSize: 14, fontWeight: "900" },
  error: {
    color: "#D85757",
    textAlign: "right",
    marginTop: 8,
    fontSize: 12,
    fontWeight: "700",
  },
});
