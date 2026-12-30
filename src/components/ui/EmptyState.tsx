/**
 * EmptyState — icon, heading, description, up to 2 actions.
 */

import React from "react";
import { Text, StyleSheet, View, ViewStyle, TextStyle } from "react-native";
import { colors, fontSize, fontWeight, spacing } from "@/theme/tokens";

const lineHeightNormal = 1.5;

interface EmptyStateProps {
  title: string;
  description?: string;
  actions?: React.ReactNode[];
  icon?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export function EmptyState({ title, description, actions, icon, style, textStyle }: EmptyStateProps) {
  return (
    <View style={[styles.container, style]}>
      {icon && <View style={styles.iconWrapper}>{icon}</View>}
      <Text style={[styles.title, textStyle]}>{title}</Text>
      {description && <Text style={[styles.desc, textStyle]}>{description}</Text>}
      {actions && actions.length > 0 && (
        <View style={styles.actions}>{actions}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xl,
    gap: spacing.md,
  },
  iconWrapper: {
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.extraBold,
    color: colors.foreground,
    textAlign: "center" as const,
    lineHeight: fontSize.lg * lineHeightNormal,
  },
  desc: {
    fontSize: fontSize.body,
    color: colors.muted,
    textAlign: "center" as const,
    lineHeight: fontSize.body * lineHeightNormal,
    maxWidth: 260,
  },
  actions: {
    marginTop: spacing.sm,
    flexDirection: "row",
    gap: spacing.sm,
  },
});
