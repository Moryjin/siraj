import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import {
  createSirajIdSuggestions,
  isLocalSirajIdAvailable,
  sanitizeSirajIdInput,
  validateSirajId,
} from "@/lib/siraj-id";
import { useSiraj, useSirajColors } from "@/lib/siraj-store";

export function SirajIdField({
  value,
  onChange,
  seed,
  knownIds,
  locked = false,
  lockedMessage,
}: {
  value: string;
  onChange: (value: string) => void;
  seed: string;
  knownIds: string[];
  locked?: boolean;
  lockedMessage?: string;
}) {
  const { isRTL } = useSiraj();
  const colors = useSirajColors();
  const cleaned = sanitizeSirajIdInput(value);
  const validation = cleaned
    ? validateSirajId(cleaned)
    : "اختر معرّفاً إنجليزياً مميزاً.";
  const available = cleaned ? isLocalSirajIdAvailable(cleaned, knownIds) : true;
  const message = locked
    ? lockedMessage || "لا يمكن تغيير المعرّف الآن."
    : (validation ??
      (available
        ? "متاح محلياً على هذا الجهاز"
        : "هذا المعرّف مستخدم محلياً، اختر اقتراحاً آخر."));
  const valid = Boolean(cleaned && !validation && available);
  const suggestions = createSirajIdSuggestions(seed || "siraj")
    .filter((item) => item !== cleaned)
    .slice(0, 3);
  return (
    <View>
      <Text
        style={[
          styles.label,
          { color: colors.text, textAlign: isRTL ? "right" : "left" },
        ]}
      >
        معرّف سراج
      </Text>
      <View
        style={[
          styles.inputWrap,
          {
            backgroundColor: colors.surface,
            borderColor: locked
              ? colors.border
              : valid
                ? colors.mint
                : colors.border,
            opacity: locked ? 0.66 : 1,
            flexDirection: isRTL ? "row-reverse" : "row",
          },
        ]}
      >
        <Text style={[styles.at, { color: colors.primary }]}>@</Text>
        <TextInput
          value={cleaned}
          editable={!locked}
          onChangeText={(input) => onChange(sanitizeSirajIdInput(input))}
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="sara_ali"
          placeholderTextColor={colors.muted}
          style={[styles.input, { color: colors.text, textAlign: "left" }]}
        />
        <Text
          style={[
            styles.status,
            { color: !locked && valid ? colors.mint : colors.muted },
          ]}
        >
          {locked ? "مقفل" : valid ? "متاح" : "تحقق"}
        </Text>
      </View>
      <Text
        style={[
          styles.help,
          {
            color: !locked && valid ? colors.mint : colors.muted,
            textAlign: isRTL ? "right" : "left",
          },
        ]}
      >
        {message}
      </Text>
      {!locked ? (
        <View
          style={[
            styles.suggestions,
            { flexDirection: isRTL ? "row-reverse" : "row" },
          ]}
        >
          {suggestions.map((item) => (
            <Pressable
              key={item}
              onPress={() => onChange(item)}
              style={[styles.suggestion, { backgroundColor: colors.elevated }]}
            >
              <Text style={[styles.suggestionText, { color: colors.primary }]}>
                @{item}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 12, fontWeight: "900", marginBottom: 7, marginTop: 5 },
  inputWrap: {
    height: 50,
    borderWidth: 1,
    borderRadius: 14,
    alignItems: "center",
    paddingHorizontal: 13,
    gap: 4,
  },
  at: { fontSize: 15, fontWeight: "900" },
  input: { flex: 1, height: "100%", fontSize: 14 },
  status: { fontSize: 10, fontWeight: "900" },
  help: { fontSize: 10, lineHeight: 15, marginTop: 5 },
  suggestions: { flexWrap: "wrap", gap: 6, marginTop: 8, marginBottom: 9 },
  suggestion: { borderRadius: 99, paddingHorizontal: 9, paddingVertical: 6 },
  suggestionText: { fontSize: 10, fontWeight: "900" },
});
