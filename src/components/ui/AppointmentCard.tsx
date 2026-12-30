/**
 * AppointmentCard — booking card for My Bookings screen.
 * Shows salon, date/time, services, amount, status chip.
 */

import { Text, TouchableOpacity, View, StyleSheet } from "react-native";
import { StatusChip } from "./StatusChip";
import { colors, fontSize, fontWeight, spacing, radius } from "@/theme/tokens";

interface Appointment {
  id: string;
  salonName: string;
  salonAddress?: string;
  salonPhone?: string;
  date: string;
  startTime: string;
  status: "confirmed" | "waiting" | "completed" | "cancelled" | "no-show";
  totalPrice: number;
  services: Array<{ name: string; price: number; quantity: number }>;
}

interface AppointmentCardProps {
  appointment: Appointment;
  onPress: (appointment: Appointment) => void;
}

export function AppointmentCard({ appointment, onPress }: AppointmentCardProps) {
  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress(appointment)}>
      <View style={styles.left}>
        <Text style={styles.salonName}>{appointment.salonName}</Text>
        <Text style={styles.dateTime}>{appointment.date} · {appointment.startTime}</Text>
        <Text style={styles.services}>{appointment.services.map((s) => s.name).join(", ")}</Text>
        <View style={styles.amountRow}>
          <Text style={styles.amountLabel}>₹{appointment.totalPrice.toLocaleString("en-IN")}</Text>
          <StatusChip status={appointment.status} />
        </View>
      </View>
      <View style={styles.right}>
        <Text style={styles.chevron}>›</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.control,
    padding: spacing.md,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  left: {
    flex: 1,
    gap: spacing.xs,
  },
  salonName: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    color: colors.foreground,
  },
  dateTime: {
    fontSize: fontSize.body,
    color: colors.foreground,
  },
  services: {
    fontSize: fontSize.caption,
    color: colors.muted,
    marginTop: spacing.xs,
  },
  amountRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  amountLabel: {
    fontSize: fontSize.body,
    fontWeight: fontWeight.bold,
    color: colors.foreground,
  },
  right: {
    alignItems: "center",
  },
  chevron: {
    fontSize: fontSize.md,
    color: colors.muted,
  },
});
