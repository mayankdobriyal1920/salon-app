/**
 * Skeleton — shimmer loading placeholder for cards, lists, chips.
 */

import { Animated, StyleSheet } from "react-native";
import { colors } from "@/theme/tokens";

interface SkeletonProps {
  width?: number | string;
  height?: number;
  style?: any;
  circle?: boolean;
}

export function Skeleton({ width = "100%", height = 16, style, circle = false }: SkeletonProps) {
  return (
    <Animated.View
      style={[
        styles.container,
        {
          width,
          height,
          borderRadius: circle ? height / 2 : 8,
          backgroundColor: colors.surfaceMuted,
          opacity: 0.6,
        } as any,
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: "hidden",
    backgroundColor: colors.surfaceMuted,
  },
});
