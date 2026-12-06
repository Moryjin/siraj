import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useEffect, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";

import {
  AppScreen,
  EmptyState,
  IconTap,
  SectionTitle,
  StatusPill,
} from "@/components/siraj";
import {
  BluetoothPeer,
  BluetoothRoomState,
  closeBluetoothRoom,
  connectBluetoothPeer,
  scanBluetoothPeers,
  sendBluetoothMessage,
  subscribeBluetoothRoom,
  waitForBluetoothPeer,
} from "@/lib/bluetooth-room";
import { useSiraj, useSirajColors } from "@/lib/siraj-store";

const blank: BluetoothRoomState = { phase: "idle", peers: [], messages: [] };

function SetupScreen({
  room,
  onScan,
  onWait,
  onConnect,
}: {
  room: BluetoothRoomState;
  onScan: () => void;
  onWait: () => void;
  onConnect: (peer: BluetoothPeer) => void;
}) {
  const colors = useSirajColors();
  const { isRTL } = useSiraj();
  return (
    <FlatList
      data={room.peers}
      keyExtractor={(item) => item.address}
      contentContainerStyle={styles.setup}
      ListHeaderComponent={
        <View>
          <View
            style={[
              styles.hero,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={[styles.heroIcon, { backgroundColor: "#ECEBFF" }]}>
              <MaterialIcons
                name="bluetooth"
                size={30}
                color={colors.primary}
              />
            </View>
            <Text style={[styles.heroTitle, { color: colors.text }]}>
              مراسلة قريبة بلا إنترنت
            </Text>
            <Text style={[styles.heroText, { color: colors.muted }]}>
              ابحث عن جهاز مقترن أو اجعل جهازك ينتظر اتصالاً. يتطلب الأمر APK
              سراج على جهازين Android.
            </Text>
          </View>
          <View
            style={[
              styles.primaryActions,
              { flexDirection: isRTL ? "row-reverse" : "row" },
            ]}
          >
            <Pressable
              onPress={onScan}
              disabled={room.phase === "scanning"}
              style={({ pressed }) => [
                styles.primary,
                {
                  backgroundColor: colors.primary,
                  opacity: room.phase === "scanning" || pressed ? 0.62 : 1,
                },
              ]}
            >
              <MaterialIcons
                name="bluetooth-searching"
                size={19}
                color="#FFFFFF"
              />
              <Text style={styles.primaryText}>
                {room.phase === "scanning" ? "جارٍ البحث" : "بحث عن أجهزة"}
              </Text>
            </Pressable>
            <Pressable
              onPress={onWait}
              disabled={room.phase === "waiting"}
              style={({ pressed }) => [
                styles.secondary,
                {
                  backgroundColor: colors.elevated,
                  opacity: room.phase === "waiting" || pressed ? 0.62 : 1,
                },
              ]}
            >
              <MaterialIcons name="sensors" size={19} color={colors.primary} />
              <Text style={[styles.secondaryText, { color: colors.primary }]}>
                {room.phase === "waiting" ? "بانتظار اتصال" : "انتظار اتصال"}
              </Text>
            </Pressable>
          </View>
          {room.error ? (
            <View
              style={[
                styles.error,
                {
                  backgroundColor: "#FFEDEE",
                  flexDirection: isRTL ? "row-reverse" : "row",
                },
              ]}
            >
              <MaterialIcons name="info-outline" size={18} color="#D85757" />
              <Text style={styles.errorText}>{room.error}</Text>
            </View>
          ) : null}
          <Text
            style={[
              styles.listLabel,
              { color: colors.text, textAlign: isRTL ? "right" : "left" },
            ]}
          >
            الأجهزة القريبة والمقترنة
          </Text>
        </View>
      }
      ListEmptyComponent={
        <EmptyState
          icon="bluetooth-disabled"
          title="لم يظهر أي جهاز بعد"
          description="تأكد من تفعيل البلوتوث ومن أن الجهاز الآخر مقترن أو قابل للاكتشاف."
        />
      }
      renderItem={({ item }) => (
        <Pressable
          onPress={() => onConnect(item)}
          style={({ pressed }) => [
            styles.peerCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              opacity: pressed ? 0.72 : 1,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          <View
            style={[styles.deviceIcon, { backgroundColor: colors.elevated }]}
          >
            <MaterialIcons name="devices" size={21} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.deviceName,
                { color: colors.text, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              {item.name}
            </Text>
            <Text
              style={[
                styles.deviceAddress,
                { color: colors.muted, textAlign: isRTL ? "right" : "left" },
              ]}
            >
              {item.address}
              {item.bonded ? " · مقترن" : ""}
            </Text>
          </View>
          <MaterialIcons
            name={isRTL ? "chevron-left" : "chevron-right"}
            size={22}
            color={colors.muted}
          />
        </Pressable>
      )}
    />
  );
}

function ConnectedScreen({ room }: { room: BluetoothRoomState }) {
  const colors = useSirajColors();
  const { isRTL } = useSiraj();
  const [text, setText] = useState("");
  const send = async () => {
    if (await sendBluetoothMessage(text)) setText("");
  };
  return (
    <View style={{ flex: 1 }}>
      <View
        style={[
          styles.peerBar,
          {
            backgroundColor: colors.elevated,
            flexDirection: isRTL ? "row-reverse" : "row",
          },
        ]}
      >
        <View style={[styles.btBadge, { backgroundColor: "#ECEBFF" }]}>
          <MaterialIcons
            name="bluetooth-connected"
            size={19}
            color={colors.primary}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Text
            style={[
              styles.peerName,
              { color: colors.text, textAlign: isRTL ? "right" : "left" },
            ]}
          >
            {room.activePeer?.name || "جهاز قريب"}
          </Text>
          <Text
            style={[
              styles.peerAddress,
              { color: colors.muted, textAlign: isRTL ? "right" : "left" },
            ]}
          >
            {room.activePeer?.address}
          </Text>
        </View>
        <IconTap
          icon="close"
          label="إنهاء الجلسة"
          onPress={() => void closeBluetoothRoom()}
          muted
        />
      </View>
      <FlatList
        data={room.messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.messages}
        renderItem={({ item }) => (
          <View
            style={[
              styles.messageRow,
              {
                justifyContent: item.mine
                  ? isRTL
                    ? "flex-start"
                    : "flex-end"
                  : isRTL
                    ? "flex-end"
                    : "flex-start",
              },
            ]}
          >
            <View
              style={[
                styles.bubble,
                {
                  backgroundColor: item.mine ? colors.bubble : colors.surface,
                  borderColor: item.mine ? colors.bubble : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.messageText,
                  {
                    color: item.mine ? "#FFFFFF" : colors.text,
                    textAlign: isRTL ? "right" : "left",
                  },
                ]}
              >
                {item.text}
              </Text>
              <Text
                style={[
                  styles.messageTime,
                  { color: item.mine ? "#E8E7FF" : colors.muted },
                ]}
              >
                {item.createdAt}
              </Text>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <EmptyState
            icon="bluetooth-searching"
            title="الجلسة جاهزة"
            description="أرسل أول رسالة محلية عبر البلوتوث."
          />
        }
      />
      <View
        style={[
          styles.composer,
          {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            flexDirection: isRTL ? "row-reverse" : "row",
          },
        ]}
      >
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="اكتب رسالة عبر البلوتوث"
          placeholderTextColor={colors.muted}
          style={[
            styles.input,
            { color: colors.text, textAlign: isRTL ? "right" : "left" },
          ]}
        />
        <Pressable
          disabled={!text.trim()}
          onPress={() => void send()}
          style={({ pressed }) => [
            styles.send,
            {
              backgroundColor: colors.primary,
              opacity: text.trim() && !pressed ? 1 : 0.52,
            },
          ]}
        >
          <MaterialIcons name="send" size={19} color="#FFFFFF" />
        </Pressable>
      </View>
    </View>
  );
}

export default function BluetoothChatScreen() {
  const router = useRouter();
  const { isRTL } = useSiraj();
  const colors = useSirajColors();
  const [room, setRoom] = useState(blank);
  useEffect(() => subscribeBluetoothRoom(setRoom), []);
  const leave = () => {
    void closeBluetoothRoom();
    router.back();
  };
  const status =
    room.phase === "connected"
      ? "متصل محلياً"
      : room.phase === "scanning"
        ? "جارٍ البحث"
        : room.phase === "waiting"
          ? "بانتظار اتصال"
          : room.phase === "connecting"
            ? "جارٍ الاتصال"
            : "غير متصل";
  if (Platform.OS === "web")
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
            label="رجوع"
            onPress={() => router.back()}
          />
          <SectionTitle eyebrow="OFFLINE" title="مراسلة البلوتوث" />
        </View>
        <EmptyState
          icon="bluetooth-disabled"
          title="البلوتوث يحتاج بناء Android"
          description="هذه الميزة تستخدم البلوتوث الكلاسيكي بين جهازين وتعمل داخل APK سراج المخصص، لا في معاينة الويب."
        />
      </AppScreen>
    );
  return (
    <AppScreen padded={false}>
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
            flexDirection: isRTL ? "row-reverse" : "row",
          },
        ]}
      >
        <IconTap
          icon={isRTL ? "arrow-forward" : "arrow-back"}
          label="رجوع"
          onPress={leave}
        />
        <SectionTitle eyebrow="OFFLINE" title="مراسلة البلوتوث" />
        <StatusPill
          text={status}
          tone={room.phase === "connected" ? "mint" : "neutral"}
        />
      </View>
      {room.phase === "connected" ? (
        <ConnectedScreen room={room} />
      ) : (
        <SetupScreen
          room={room}
          onScan={() => void scanBluetoothPeers()}
          onWait={() => void waitForBluetoothPeer()}
          onConnect={(peer) => void connectBluetoothPeer(peer)}
        />
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    minHeight: 66,
    paddingHorizontal: 16,
    alignItems: "center",
    gap: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  setup: { padding: 20, paddingBottom: 30 },
  hero: { borderWidth: 1, borderRadius: 23, padding: 19, alignItems: "center" },
  heroIcon: {
    width: 62,
    height: 62,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 11,
  },
  heroTitle: { fontSize: 17, fontWeight: "900" },
  heroText: { fontSize: 12, lineHeight: 19, textAlign: "center", marginTop: 7 },
  primaryActions: { gap: 8, marginTop: 12 },
  primary: {
    flex: 1,
    minHeight: 50,
    borderRadius: 15,
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryText: { color: "#FFFFFF", fontSize: 11, fontWeight: "900" },
  secondary: {
    flex: 1,
    minHeight: 50,
    borderRadius: 15,
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryText: { fontSize: 11, fontWeight: "900" },
  error: {
    borderRadius: 13,
    padding: 10,
    gap: 7,
    alignItems: "center",
    marginTop: 11,
  },
  errorText: { color: "#A63F4B", flex: 1, fontSize: 10, lineHeight: 15 },
  listLabel: {
    fontSize: 13,
    fontWeight: "900",
    marginTop: 20,
    marginBottom: 8,
  },
  peerCard: {
    minHeight: 69,
    borderWidth: 1,
    borderRadius: 17,
    padding: 11,
    alignItems: "center",
    gap: 10,
    marginBottom: 8,
  },
  deviceIcon: {
    width: 39,
    height: 39,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  deviceName: { fontSize: 12, fontWeight: "900" },
  deviceAddress: { fontSize: 9, marginTop: 4 },
  peerBar: {
    minHeight: 59,
    paddingHorizontal: 16,
    alignItems: "center",
    gap: 9,
  },
  btBadge: {
    width: 37,
    height: 37,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  peerName: { fontSize: 12, fontWeight: "900" },
  peerAddress: { fontSize: 9, marginTop: 3 },
  messages: { padding: 16, gap: 7, flexGrow: 1 },
  messageRow: { flexDirection: "row" },
  bubble: { borderWidth: 1, borderRadius: 17, padding: 10, maxWidth: "82%" },
  messageText: { fontSize: 13, lineHeight: 19 },
  messageTime: { fontSize: 9, marginTop: 5 },
  composer: {
    minHeight: 65,
    paddingHorizontal: 14,
    paddingVertical: 9,
    gap: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
  },
  input: { flex: 1, minHeight: 42, fontSize: 13, paddingHorizontal: 5 },
  send: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
});
