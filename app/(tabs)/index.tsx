/**
 * Home — Nearby salons within default 2 km with available time chips.
 */

import { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, Platform } from "react-native";
import { useAuth } from "@/store/authStore";
import { publicApi } from "@/lib/api";
import { clampRadius } from "@/lib/validation";
import { AppButton, EmptyState, StatusChip } from "@/components/ui";
import { colors, fontSize, fontWeight, spacing } from "@/theme/tokens";

interface Salon {
  id: string;
  name: string;
  address: string;
  city?: string;
  logoUrl?: string;
  latitude?: number;
  longitude?: number;
  distanceMeters?: number;
  isOpenNow?: boolean;
  startingPrice?: number;
  nextAvailable?: { date: string; startTime: string };
  quickSlots?: string[];
}

interface RadiusChipProps {
  value: number;
  selected: boolean;
  onPress: () => void;
}

function RadiusChip({ value, selected, onPress }: RadiusChipProps) {
  return (
    <TouchableOpacity
      style={[styles.radiusChip, selected && styles.radiusChipActive]}
      onPress={onPress}
    >
      <Text style={[styles.radiusText, selected && styles.radiusTextActive]}>
        {value / 1000} km
      </Text>
    </TouchableOpacity>
  );
}

export default function HomeScreen() {
  const { status } = useAuth();
  const [radius, setRadius] = useState(2000);
  const [salons, setSalons] = useState<Salon[]>([]);
  const [, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") return;
    fetchNearby();
  }, [status, radius]);

  async function fetchNearby() {
    setLoading(true);
    setError(null);
    try {
      // Location permission/coords are wired via expo-location (TASK-401).
      // Until then, use a demo centre point so the UI is verifiable.
      const lat = 12.9716;
      const lng = 77.5946;
      const res = await publicApi.get<{ salons: Salon[] }>(
        `/salons/nearby?lat=${lat}&lng=${lng}&radiusMeters=${clampRadius(radius)}`
      );
      setSalons(res.salons ?? []);
    } catch (err: any) {
      setError(err?.message || "Could not load nearby salons.");
      setSalons([]);
    } finally {
      setLoading(false);
    }
  }

  function formatDistance(m?: number): string {
    if (m == null) return "";
    if (m < 1000) return `<1 km`;
    return `${(m / 1000).toFixed(1)} km`;
  }

  if (status === "loading") {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.locationRow}>
          <Text style={styles.locationLabel}>Near me</Text>
          <Text style={styles.locationValue}>Using device location</Text>
          <AppButton variant="ghost" title="Change" onPress={() => {}} />
        </View>
        <View style={styles.titleRow}>
          <Text style={styles.title}>Salons near you</Text>
          <Text style={styles.subtitle}>Within 2 km · available today</Text>
        </View>
        <View style={styles.radiusRow}>
          {[2000, 5000, 10000].map((r) => (
            <RadiusChip
              key={r}
              value={r}
              selected={radius === r}
              onPress={() => setRadius(r)}
            />
          ))}
        </View>
      </View>

      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <FlatList
        data={salons}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => {}}>
            <View style={styles.cardLeft}>
              {item.logoUrl ? (
                <View style={styles.photo} />
              ) : (
                <View style={styles.initialTile}>
                  <Text style={styles.initialText}>{item.name.charAt(0)}</Text>
                </View>
              )}
              <View style={styles.info}>
                <Text style={styles.salonName}>{item.name}</Text>
                <Text style={styles.salonAddress}>{item.address}</Text>
                <View style={styles.distanceRow}>
                  <Text style={styles.distanceText}>{formatDistance(item.distanceMeters)} away</Text>
                  <StatusChip status={item.isOpenNow ? "confirmed" : "cancelled"} label={item.isOpenNow ? "Open" : "Closed"} />
                </View>
                <Text style={styles.startPrice}>Services from ₹{item.startingPrice ?? 0}</Text>
                <View style={styles.slotRow}>
                  <Text style={styles.nextLabel}>Next:</Text>
                  {(item.quickSlots ?? []).map((slot) => (
                    <TouchableOpacity key={slot} style={styles.slotChip} onPress={() => {}}>
                      <Text style={styles.slotText}>{slot}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
            <View style={styles.cardRight}>
              <Text style={styles.bookLabel}>Book</Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <EmptyState
            title={error ? "Could not load salons" : "No salons nearby"}
            description={error || "Try widening the radius or change your location."}
            actions={[
              <AppButton key="retry" variant="secondary" title="Retry" onPress={fetchNearby} />,
            ]}
          />
        }
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <Text style={styles.listHeaderTitle}>Available today</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: Platform.OS === "ios" ? spacing.md : spacing.sm,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  locationLabel: {
    fontSize: fontSize.caption,
    color: colors.muted,
  },
  locationValue: {
    fontSize: fontSize.caption,
    color: colors.primary,
    fontWeight: fontWeight.semibold,
  },
  titleRow: {
    gap: spacing.xs,
  },
  title: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.extraBold,
    color: colors.foreground,
  },
  subtitle: {
    fontSize: fontSize.caption,
    color: colors.muted,
  },
  radiusRow: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  radiusChip: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  radiusChipActive: {
    backgroundColor: colors.primaryStrong,
    borderColor: "transparent",
  },
  radiusText: {
    fontSize: fontSize.caption,
    fontWeight: fontWeight.semibold,
    color: colors.muted,
  },
  radiusTextActive: {
    color: colors.textInverse,
  },
  errorBanner: {
    backgroundColor: colors.errorSoft,
    padding: spacing.md,
    borderRadius: 8,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  errorText: {
    fontSize: fontSize.body,
    color: colors.errorText,
    textAlign: "center",
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  listHeader: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    marginBottom: spacing.sm,
  },
  listHeaderTitle: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
    color: colors.foreground,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.md,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardLeft: {
    flex: 1,
    gap: spacing.sm,
  },
  photo: {
    width: 48,
    height: 48,
    backgroundColor: colors.primarySoft,
    borderRadius: 8,
  },
  initialTile: {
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
  startPrice: {
    fontSize: fontSize.caption,
    color: colors.muted,
    marginTop: spacing.xs,
  },
  slotRow: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  nextLabel: {
    fontSize: fontSize.caption,
    color: colors.muted,
    marginRight: 4,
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
  cardRight: {
    alignItems: "center",
  },
  bookLabel: {
    fontSize: fontSize.body,
    fontWeight: fontWeight.bold,
    color: colors.primary,
  },
});
