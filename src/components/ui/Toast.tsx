/**
 * Toast — error/success feedback at bottom, max-width 92%, wraps on small screens.
 */

import { useEffect, useRef } from "react";
import { Animated, Text, StyleSheet, View, Platform } from "react-native";
import { colors, fontSize, fontWeight, radius } from "@/theme/tokens";

type Variant = "success" | "error" | "info";

interface ToastProps {
  message: string;
  variant?: Variant;
  visible: boolean;
  onDismiss?: () => void;
  duration?: number;
}

export function Toast({ message, variant = "info", visible = false, onDismiss, duration = 3200 }: ToastProps) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.timing(anim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
      const timer = setTimeout(() => {
        Animated.timing(anim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }).start(() => onDismiss?.());
      }, duration);
      return () => clearTimeout(timer);
    }
    anim.setValue(0);
  }, [visible, anim, duration, onDismiss]);

  const config = {
    success: { bg: colors.successSoft, color: colors.successText },
    error: { bg: colors.errorSoft, color: colors.errorText },
    info: { bg: colors.primarySoft, color: colors.primary },
  }[variant];

  const webStyle = Platform.OS === "web"
    ? ({ position: "fixed", bottom: 16, left: "50%", transform: [{ translateX: "-50%" }] } as any)
    : {};

  return (
    <Animated.View
      style={[
        styles.container,
        { opacity: anim, backgroundColor: config.bg },
        webStyle,
      ]}
    >
      <View style={styles.row}>
        <Text style={[styles.text, { color: config.color }]}>{message}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: radius.control,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxWidth: "92%",
    alignSelf: "center",
    elevation: 8,
    shadowColor: colors.foreground,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  text: {
    fontSize: fontSize.body,
    fontWeight: fontWeight.semibold,
    color: colors.foreground,
  },
});
