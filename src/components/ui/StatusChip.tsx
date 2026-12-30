/**
 * StatusChip — booking status chips matching SalonDesk colours/labels.
 */

import { Text, StyleSheet, View, ViewStyle, TextStyle } from "react-native";
import { colors, fontSize, fontWeight, radius } from "@/theme/tokens";

export type Status = "confirmed" | "waiting" | "completed" | "cancelled" | "no-show";

interface StatusChipProps {
  status: Status;
  label?: string;
  style?: ViewStyle;
  textStyle?: TextStyle;
  count?: number;
}

const STATUS_CONFIG: Record<Status, { label: string; bg: string; color: string }> = {
  confirmed: { label: "Confirmed", bg: colors.successSoft, color: colors.successText },
  waiting: { label: "Waiting", bg: colors.warningSoft, color: colors.warningText },
  completed: { label: "Completed", bg: colors.infoSoft, color: colors.infoText },
  cancelled: { label: "Cancelled", bg: colors.errorSoft, color: colors.errorText },
  "no-show": { label: "No-Show", bg: colors.errorSoft, color: colors.errorText },
};

export function StatusChip({ status, label, style, textStyle, count }: StatusChipProps) {
  const config = STATUS_CONFIG[status];
  return (
    <View style={[styles.container, style, { backgroundColor: config.bg }]}>
      <Text style={[styles.text, textStyle, { color: config.color }]}>
        {label ?? config.label}
      </Text>
      {count !== undefined && count !== null && (
        <View style={styles.count}>
          <Text style={styles.countText}>{count}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
    minHeight: 28,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 6,
  },
  text: {
    fontSize: fontSize.label,
    fontWeight: fontWeight.bold,
    color: colors.foreground,
  },
  count: {
    backgroundColor: colors.surface,
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 1,
    minWidth: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  countText: {
    fontSize: fontSize.caption,
    fontWeight: fontWeight.bold,
    color: colors.muted,
  },
});
