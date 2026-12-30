/**
 * ServiceCard — selectable service card for booking screen.
 * Shows service name, duration, price, with selection state.
 */

import { Text, TouchableOpacity, View, StyleSheet } from "react-native";
import { colors, fontSize, fontWeight, spacing, radius } from "@/theme/tokens";

interface Service {
  id: string;
  name: string;
  durationMinutes: number;
  price: number;
  categoryPrices?: Record<string, number>;
  description?: string;
}

interface ServiceCardProps {
  service: Service;
  selected: boolean;
  quantity: number;
  category: "women" | "men" | "child";
  onToggle: () => void;
  onQtyChange: (delta: number) => void;
}

export function ServiceCard({ service, selected, quantity, category, onToggle, onQtyChange }: ServiceCardProps) {
  const price = service.categoryPrices?.[category] ?? service.price;
  const total = price * quantity;
  return (
    <TouchableOpacity
      style={[styles.container, selected && styles.selected]}
      onPress={onToggle}
    >
      <View style={styles.left}>
        <View style={[styles.radio, selected && styles.radioSelected]} />
        <View style={styles.info}>
          <Text style={styles.serviceName}>{service.name}</Text>
          <Text style={styles.serviceMeta}>{service.durationMinutes} min · ₹{price}</Text>
          {service.description && (
            <Text style={styles.serviceDesc}>{service.description}</Text>
          )}
        </View>
      </View>
      <View style={styles.qtyControls}>
        <TouchableOpacity style={styles.qtyBtn} onPress={() => onQtyChange(-1)}>
          <Text>-</Text>
        </TouchableOpacity>
        <Text style={styles.qtyText}>{quantity}</Text>
        <TouchableOpacity style={styles.qtyBtn} onPress={() => onQtyChange(1)}>
          <Text>+</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.lineTotal}>₹{total.toLocaleString("en-IN")}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.control,
    padding: spacing.md,
  },
  selected: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  left: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.border,
  },
  radioSelected: {
    borderColor: colors.primaryStrong,
    backgroundColor: colors.primaryStrong,
  },
  info: {
    gap: 2,
  },
  serviceName: {
    fontSize: fontSize.body,
    fontWeight: fontWeight.semibold,
    color: colors.foreground,
  },
  serviceMeta: {
    fontSize: fontSize.caption,
    color: colors.muted,
  },
  serviceDesc: {
    fontSize: fontSize.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
  qtyControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  qtyText: {
    fontSize: fontSize.body,
    fontWeight: fontWeight.bold,
    color: colors.foreground,
    minWidth: 24,
    textAlign: "center",
  },
  lineTotal: {
    fontSize: fontSize.body,
    fontWeight: fontWeight.bold,
    color: colors.primaryStrong,
  },
});
