/**
 * TimeSlotChip — selectable time slot for booking.
 */

import { Text, TouchableOpacity, StyleSheet } from "react-native";
import { colors, fontSize, fontWeight, radius } from "@/theme/tokens";

interface TimeSlotChipProps {
  slot: { startTime: string; endTime: string; available: boolean; reason?: string };
  selected: boolean;
  onPress: (slot: { startTime: string; endTime: string; available: boolean; reason?: string }) => void;
}

export function TimeSlotChip({ slot, selected, onPress }: TimeSlotChipProps) {
  return (
    <TouchableOpacity
      style={[
        styles.container,
        selected && styles.selected,
        slot.startTime === (selected as any)?.startTime && styles.active,
        !slot.available && styles.disabled,
      ]}
      onPress={() => slot.available && onPress(slot)}
    >
      <Text style={[styles.text, !slot.available && styles.textDisabled]}>
        {slot.startTime}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.control,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: "center",
    minWidth: 70,
  },
  selected: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  active: {
    backgroundColor: colors.primaryStrong,
    borderColor: "transparent",
  },
  disabled: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.borderSoft,
    opacity: 0.5,
  },
  text: {
    fontSize: fontSize.body,
    fontWeight: fontWeight.semibold,
    color: colors.primary,
  },
  textDisabled: {
    color: colors.muted,
  },
});
