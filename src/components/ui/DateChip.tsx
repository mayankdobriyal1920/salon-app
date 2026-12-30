/**
 * DateChip — selectable date chip for booking date strip.
 */

import { Text, TouchableOpacity, StyleSheet } from "react-native";
import { colors, fontSize, fontWeight, radius } from "@/theme/tokens";

interface DateChipProps {
  date: string; // YYYY-MM-DD
  label: string; // e.g. "Today", "Tomorrow", "Wed, 30 Dec"
  selected: boolean;
  onPress: (date: string) => void;
}

export function DateChip({ date, label, selected, onPress }: DateChipProps) {
  return (
    <TouchableOpacity
      style={[styles.container, selected && styles.selected]}
      onPress={() => onPress(date)}
    >
      <Text style={styles.day}>{label.split(" ")[0]}</Text>
      <Text style={[styles.date, selected && styles.dateSelected]}>{label.split(" ").slice(1).join(" ")}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.control,
    paddingHorizontal: 10,
    paddingVertical: 8,
    alignItems: "center",
    minWidth: 60,
  },
  selected: {
    backgroundColor: colors.primaryStrong,
    borderColor: "transparent",
  },
  day: {
    fontSize: fontSize.caption,
    color: colors.muted,
    fontWeight: fontWeight.semibold,
  },
  date: {
    fontSize: fontSize.body,
    fontWeight: fontWeight.bold,
    color: colors.foreground,
    marginTop: 2,
  },
  dateSelected: {
    color: colors.textInverse,
  },
});
