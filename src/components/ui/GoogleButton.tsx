/**
 * GoogleButton — "Continue with Google" with Google G mark.
 * Primary brand button, disabled/loading states.
 */

import { forwardRef } from "react";
import { Pressable, Text, StyleSheet, View } from "react-native";
import { colors, fontSize, fontWeight, touchTarget, radius } from "@/theme/tokens";

interface GoogleButtonProps {
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
  title?: string;
}

export const GoogleButton = forwardRef<React.ComponentRef<typeof Pressable>, GoogleButtonProps>(
  ({ onPress, disabled = false, loading = false, title = "Continue with Google" }, ref) => {
    const isDisabled = disabled || loading;
    return (
      <Pressable
        ref={ref}
        style={[styles.container, isDisabled && styles.disabled]}
        disabled={isDisabled}
        onPress={onPress}
        android_ripple={{ color: "rgba(255,255,255,0.12)", borderless: true }}
      >
        <View style={styles.iconWrapper}>
          <Text style={styles.googleG}>G</Text>
        </View>
        <Text style={styles.text}>{loading ? "Signing in…" : title}</Text>
      </Pressable>
    );
  }
);

GoogleButton.displayName = "GoogleButton";

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.primaryStrong,
    borderWidth: 1,
    borderColor: "transparent",
    borderRadius: radius.control,
    minHeight: touchTarget,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  disabled: {
    opacity: 0.5,
  },
  iconWrapper: {
    marginRight: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  googleG: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.extraBold,
    color: colors.textInverse,
    letterSpacing: -1,
  },
  text: {
    fontSize: fontSize.body,
    fontWeight: fontWeight.semibold,
    color: colors.textInverse,
  },
});
