import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";

import { AppScreen, IconTap } from "@/components/siraj";
import { useSiraj, useSirajColors } from "@/lib/siraj-store";

export default function DataDevicesScreen() {
  const router = useRouter();
  const { isRTL, wipeLocalData } = useSiraj();
  const colors = useSirajColors();

  const confirmWipe = () => {
    Alert.alert(
      "حذف البيانات المحلية",
      "سيُمسح سجل المحادثات والإعدادات ورمز المساحة الخاصة وملفات الغرفة المحلية من هذا الجهاز فقط. لا يمكن التراجع عن هذا الإجراء.",
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "حذف نهائي",
          style: "destructive",
          onPress: () => {
            void wipeLocalData().then(() => {
              Alert.alert(
                "تم المسح",
                "تمت إزالة بيانات سراج المحلية من هذا الجهاز.",
              );
              router.replace("/welcome" as never);
            });
          },
        },
      ],
    );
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
        <Text style={[styles.title, { color: colors.text }]}>
          الأجهزة والبيانات
        </Text>
        <View style={{ width: 42 }} />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <View
          style={[
            styles.status,
            {
              backgroundColor: colors.elevated,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          <MaterialIcons
            name="phonelink-lock"
            size={23}
            color={colors.primary}
          />
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.statusTitle,
                { color: colors.text, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              هذا الجهاز
            </Text>
            <Text
              style={[
                styles.statusSub,
                { color: colors.muted, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              يتم حفظ الإعدادات والمحادثات التجريبية محلياً.
            </Text>
          </View>
        </View>
        <Text
          style={[
            styles.label,
            { color: colors.muted, textAlign: isRTL ? "right" : "left" },
          ]}
        >
          إدارة البيانات
        </Text>
        <Pressable
          onPress={() =>
            Alert.alert(
              "النسخ المحلي",
              "سيضاف تصدير محلي مشفر عند تفعيل المزامنة الخادمية.",
            )
          }
          style={[
            styles.row,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          <MaterialIcons name="backup" size={21} color={colors.primary} />
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.rowTitle,
                { color: colors.text, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              نسخ بياناتي محلياً
            </Text>
            <Text
              style={[
                styles.rowSub,
                { color: colors.muted, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              جهز نسخة قابلة للنقل عند توفر التخزين الخادمي.
            </Text>
          </View>
        </Pressable>
        <Pressable
          onPress={confirmWipe}
          style={[
            styles.row,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          <MaterialIcons name="delete-outline" size={21} color="#D85757" />
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.rowTitle,
                { color: "#D85757", textAlign: isRTL ? "right" : "left" },
              ]}
            >
              حذف البيانات المحلية
            </Text>
            <Text
              style={[
                styles.rowSub,
                { color: colors.muted, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              يمسح المحادثات والرموز وملفات الغرفة المحلية بعد تأكيدك.
            </Text>
          </View>
        </Pressable>
      </ScrollView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  top: {
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 10,
  },
  title: { fontSize: 18, fontWeight: "900" },
  content: { paddingTop: 20, paddingBottom: 35 },
  status: { padding: 15, borderRadius: 19, alignItems: "center", gap: 11 },
  statusTitle: { fontSize: 14, fontWeight: "900" },
  statusSub: { fontSize: 11, marginTop: 4, lineHeight: 16 },
  label: { fontSize: 12, fontWeight: "900", marginTop: 22, marginBottom: 8 },
  row: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
    gap: 11,
    alignItems: "center",
    marginBottom: 9,
  },
  rowTitle: { fontSize: 13, fontWeight: "900" },
  rowSub: { fontSize: 10, marginTop: 3, lineHeight: 16 },
});
