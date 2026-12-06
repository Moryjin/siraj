import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useSiraj, useSirajColors } from "@/lib/siraj-store";

export function VerifiedBadge({ size = 16 }: { size?: number }) {
  const { isRTL } = useSiraj();
  const colors = useSirajColors();
  const [showTip, setShowTip] = useState(false);
  return (
    <View style={styles.wrap}>
      <Pressable
        accessibilityRole="imagebutton"
        accessibilityLabel="مشرف الموقع، حساب موثّق"
        onHoverIn={() => setShowTip(true)}
        onHoverOut={() => setShowTip(false)}
        onFocus={() => setShowTip(true)}
        onBlur={() => setShowTip(false)}
        style={({ pressed }) => [styles.icon, { opacity: pressed ? 0.72 : 1 }]}
      >
        <MaterialIcons name="verified" size={size} color={colors.primary} />
      </Pressable>
      {showTip ? (
        <View
          pointerEvents="none"
          style={[
            styles.tip,
            { right: isRTL ? 0 : undefined, left: isRTL ? undefined : 0 },
          ]}
        >
          <Text style={styles.tipText}>مشرف الموقع</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "relative", zIndex: 8 },
  icon: {
    minWidth: 18,
    minHeight: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  tip: {
    position: "absolute",
    top: 23,
    minWidth: 84,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: "#25265B",
    zIndex: 9,
    elevation: 9,
  },
  tipText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "900",
    textAlign: "center",
  },
});
