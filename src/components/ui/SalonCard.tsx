/**
 * SalonCard — salon listing card used on Home/nearby screen.
 * Matches SalonDesk card styling: surface background, border, shadow.
 */

import { Text, TouchableOpacity, View, StyleSheet } from "react-native";
import { colors, fontSize, fontWeight, spacing } from "@/theme/tokens";

interface Salon {
  id: string;
  name: string;
  address: string;
  logoUrl?: string;
  latitude?: number;
  longitude?: number;
  distanceMeters?: number;
  isOpenNow?: boolean;
  startingPrice?: number;
  nextAvailable?: { date: string; startTime: string };
  quickSlots?: string[];
}

interface SalonCardProps {
  salon: Salon;
  onPress: (salon: Salon) => void;
  onSlotPress?: (salon: Salon, slot: string) => void;
}

const radiusValue = 12;

export function SalonCard({ salon, onPress, onSlotPress }: SalonCardProps) {
  const distance = salon.distanceMeters != null
    ? (salon.distanceMeters < 1000 ? "<1 km" : `${(salon.distanceMeters / 1000).toFixed(1)} km`)
    : "";
  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress(salon)}>
      <View style={styles.left}>
        <View style={styles.photoWrapper}>
          <Text style={styles.initialText}>{salon.name.charAt(0)}</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.salonName}>{salon.name}</Text>
          <Text style={styles.salonAddress}>{salon.address}</Text>
          <View style={styles.distanceRow}>
            <Text style={styles.distanceText}>{distance} away</Text>
            <View style={styles.statusDotContainer}>
              <View style={[styles.statusDot, { backgroundColor: salon.isOpenNow ? colors.successText : colors.muted }]} />
              <Text style={styles.openText}>{salon.isOpenNow ? "Open" : "Closed"}</Text>
            </View>
          </View>
          {salon.startingPrice != null && (
            <Text style={styles.startPrice}>Services from ₹{salon.startingPrice.toLocaleString("en-IN")}</Text>
          )}
          {salon.nextAvailable && (
            <Text style={styles.nextLabel}>Next: {salon.nextAvailable.startTime}</Text>
          )}
          {salon.quickSlots && salon.quickSlots.length > 0 && (
            <View style={styles.slotRow}>
              {salon.quickSlots.map((slot) => (
                <TouchableOpacity
                  key={slot}
                  style={styles.slotChip}
                  onPress={(e) => { e.stopPropagation(); onSlotPress?.(salon, slot); }}
                >
                  <Text style={styles.slotText}>{slot}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </View>
      <View style={styles.right}>
        <Text style={styles.bookLabel}>Book</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radiusValue,
    padding: spacing.md,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  left: {
    flex: 1,
    gap: spacing.sm,
  },
  photoWrapper: {
    width: 48,
    height: 48,
    backgroundColor: colors.primarySoft,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  initialText: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
    color: colors.primary,
  },
  info: {
    gap: spacing.xs,
  },
  salonName: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    color: colors.foreground,
  },
  salonAddress: {
    fontSize: fontSize.caption,
    color: colors.muted,
    maxWidth: 200,
  },
  distanceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  distanceText: {
    fontSize: fontSize.body,
    fontWeight: fontWeight.semibold,
    color: colors.foreground,
  },
  statusDotContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginLeft: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  openText: {
    fontSize: fontSize.caption,
    fontWeight: fontWeight.semibold,
    color: colors.muted,
  },
  startPrice: {
    fontSize: fontSize.caption,
    color: colors.muted,
    marginTop: spacing.xs,
  },
  nextLabel: {
    fontSize: fontSize.caption,
    fontWeight: fontWeight.semibold,
    color: colors.primary,
    marginTop: spacing.xs,
  },
  slotRow: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  slotChip: {
    backgroundColor: colors.primaryPale,
    borderWidth: 1,
    borderColor: colors.primaryLavender,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  slotText: {
    fontSize: fontSize.caption,
    fontWeight: fontWeight.semibold,
    color: colors.primary,
  },
  right: {
    alignItems: "center",
  },
  bookLabel: {
    fontSize: fontSize.body,
    fontWeight: fontWeight.bold,
    color: colors.primary,
  },
});
