import { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { BrandMark } from "@/components/siraj";
import { useSiraj } from "@/lib/siraj-store";

export default function LaunchScreen() {
  const router = useRouter();
  const { state, hydrated } = useSiraj();
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.78)).current;
  const lift = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    if (!hydrated) return;
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 360,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 7,
        tension: 70,
        useNativeDriver: true,
      }),
      Animated.timing(lift, {
        toValue: 0,
        duration: 460,
        useNativeDriver: true,
      }),
    ]).start();
    const timer = setTimeout(() => {
      if (state.profile.created) {
        router.replace("/(tabs)");
      } else {
        router.replace("/welcome" as never);
      }
    }, 1350);
    return () => clearTimeout(timer);
  }, [hydrated, lift, opacity, router, scale, state.profile.created]);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Animated.View
        style={{
          opacity,
          transform: [{ scale }, { translateY: lift }],
          alignItems: "center",
        }}
      >
        <BrandMark size={90} />
        <Text style={styles.name}>سراج</Text>
        <Text style={styles.tagline}>مراسلة خاصة، على طريقتك</Text>
      </Animated.View>
      <Text style={styles.footer}>PRIVATE BY DESIGN</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#171A49",
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "900",
    marginTop: 18,
    letterSpacing: 0.4,
  },
  tagline: { color: "#B8C3FF", fontSize: 14, fontWeight: "600", marginTop: 7 },
  footer: {
    position: "absolute",
    bottom: 42,
    color: "#7F8BD5",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.8,
  },
});
