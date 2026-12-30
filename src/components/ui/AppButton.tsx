/**
 * AppButton — primary / secondary / ghost variants.
 * Min 44px touch target, matches SalonDesk button language.
 */

import React, { forwardRef } from "react";
import { Pressable, Text, StyleSheet, ViewStyle, TextStyle } from "react-native";
import { colors, fontSize, fontWeight, touchTarget, radius } from "@/theme/tokens";

type Variant = "primary" | "secondary" | "ghost";

interface AppButtonProps {
  variant?: Variant;
  title: string;
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  iconLeft?: React.ReactNode;
}

const variantStyles: Record<Variant, ViewStyle> = {
  primary: {
    backgroundColor: colors.primaryStrong,
    borderColor: "transparent",
  },
  secondary: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  ghost: {
    backgroundColor: "transparent",
    borderColor: "transparent",
  },
};

const lineHeightValue = fontSize.body * 1.25;

export const AppButton = forwardRef<React.ComponentRef<typeof Pressable>, AppButtonProps>(
  ({ variant = "primary", title, onPress, disabled = false, loading = false, style, textStyle, iconLeft }, ref) => {
    const isDisabled = disabled || loading;
    const base: ViewStyle = {
      ...variantStyles[variant],
      borderWidth: 1,
      borderRadius: radius.control,
      minHeight: touchTarget,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 16,
      opacity: isDisabled ? 0.5 : 1,
    };
    return (
      <Pressable
        ref={ref}
        style={[styles.container, base, style]}
        disabled={isDisabled}
        onPress={onPress}
        android_ripple={{ color: "rgba(255,255,255,0.12)", borderless: true }}
      >
        {iconLeft && !loading ? <>{iconLeft}</> : null}
        <Text
          style={[
            styles.text,
            textStyle,
            { color: variant === "primary" ? colors.textInverse : colors.foreground, lineHeight: lineHeightValue },
          ]}
        >
          {loading ? (variant === "primary" ? "Saving…" : "Loading…") : title}
        </Text>
      </Pressable>
    );
  }
);

AppButton.displayName = "AppButton";

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: touchTarget,
    borderRadius: radius.control,
  },
  text: {
    fontSize: fontSize.body,
    fontWeight: fontWeight.semibold,
  },
});
