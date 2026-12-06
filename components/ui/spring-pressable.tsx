import * as Haptics from "expo-haptics";
import { type ReactNode } from "react";
import {
  Platform,
  Pressable,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { useSiraj } from "@/lib/siraj-store";

type SpringPressableProps = Omit<PressableProps, "style" | "children"> & {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  scaleTo?: number;
  haptic?: "none" | "light" | "medium";
};

const SPRING_CONFIG = {
  damping: 22,
  stiffness: 380,
  mass: 0.7,
};

export function SpringPressable({
  children,
  style,
  containerStyle,
  scaleTo = 0.968,
  haptic = "light",
  onPressIn,
  onPressOut,
  onPress,
  disabled,
  ...rest
}: SpringPressableProps) {
  const { state } = useSiraj();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[containerStyle, animatedStyle]}>
      <Pressable
        disabled={disabled}
        onPressIn={(event) => {
          if (!state.reduceMotion) {
            scale.value = withSpring(scaleTo, SPRING_CONFIG);
          }
          onPressIn?.(event);
        }}
        onPressOut={(event) => {
          if (!state.reduceMotion) {
            scale.value = withSpring(1, SPRING_CONFIG);
          }
          onPressOut?.(event);
        }}
        onPress={(event) => {
          if (Platform.OS !== "web" && haptic !== "none") {
            const impact =
              haptic === "medium"
                ? Haptics.ImpactFeedbackStyle.Medium
                : Haptics.ImpactFeedbackStyle.Light;
            void Haptics.impactAsync(impact).catch(() => undefined);
          }
          onPress?.(event);
        }}
        style={style}
        {...rest}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}
