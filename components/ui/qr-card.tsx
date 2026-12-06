import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as Clipboard from "expo-clipboard";
import { useMemo, useState } from "react";
import { Share, StyleSheet, Text, View } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";

import { SpringPressable } from "@/components/ui/spring-pressable";
import { SIRAJ_FONTS, SIRAJ_RADII } from "@/lib/design-tokens";
import { buildQrSvgPath } from "@/lib/qr-code";
import { useSiraj, useSirajColors } from "@/lib/siraj-store";

type QrCardProps = {
  value: string;
  title: string;
  subtitle: string;
  shareMessage: string;
  size?: number;
};

export function SirajQrCard({
  value,
  title,
  subtitle,
  shareMessage,
  size = 168,
}: QrCardProps) {
  const colors = useSirajColors();
  const { isRTL } = useSiraj();
  const [copied, setCopied] = useState(false);

  const qr = useMemo(() => buildQrSvgPath(value), [value]);
  const quietZone = 3;
  const viewBoxSize = qr.size + quietZone * 2;

  const copyValue = async () => {
    await Clipboard.setStringAsync(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <View style={styles.qrFrame}>
        <Svg
          width={size}
          height={size}
          viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
        >
          <Rect
            x={0}
            y={0}
            width={viewBoxSize}
            height={viewBoxSize}
            rx={2}
            fill="#FFFFFF"
          />
          <Path
            d={qr.path}
            fill="#0C1020"
            transform={`translate(${quietZone}, ${quietZone})`}
          />
        </Svg>
      </View>

      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      <Text selectable style={[styles.subtitle, { color: colors.muted }]}>
        {subtitle}
      </Text>

      <View
        style={[
          styles.actions,
          { flexDirection: isRTL ? "row-reverse" : "row" },
        ]}
      >
        <SpringPressable
          containerStyle={{ flex: 1 }}
          onPress={() => void copyValue()}
          style={[
            styles.btn,
            {
              backgroundColor: colors.elevated,
              borderColor: colors.border,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          <MaterialIcons
            name={copied ? "check" : "content-copy"}
            size={16}
            color={copied ? colors.mint : colors.primary}
          />
          <Text
            style={[
              styles.btnText,
              { color: copied ? colors.mint : colors.text },
            ]}
          >
            {copied ? "تم النسخ" : "نسخ الرابط"}
          </Text>
        </SpringPressable>

        <SpringPressable
          containerStyle={{ flex: 1 }}
          onPress={() => void Share.share({ message: shareMessage })}
          style={[
            styles.btn,
            {
              backgroundColor: colors.primary,
              borderColor: colors.primary,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          <MaterialIcons name="share" size={16} color={colors.primaryInk} />
          <Text style={[styles.btnText, { color: colors.primaryInk }]}>
            مشاركة
          </Text>
        </SpringPressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: SIRAJ_RADII.card,
    padding: 18,
    alignItems: "center",
    marginTop: 14,
  },
  qrFrame: {
    padding: 10,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    shadowColor: "#0C1020",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  title: {
    fontFamily: SIRAJ_FONTS.displaySemi,
    fontSize: 15,
    marginTop: 14,
    textAlign: "center",
  },
  subtitle: {
    fontFamily: SIRAJ_FONTS.bodyMedium,
    fontSize: 12,
    marginTop: 4,
    textAlign: "center",
  },
  actions: {
    width: "100%",
    gap: 10,
    marginTop: 14,
  },
  btn: {
    width: "100%",
    minHeight: 42,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 12,
  },
  btnText: {
    fontFamily: SIRAJ_FONTS.bodyBold,
    fontSize: 12,
  },
});
