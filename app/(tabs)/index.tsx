/**
 * Home — Nearby salons within default 2 km with available time chips.
 * Professional UI matching SalonDesk design system.
 */

import { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, Platform } from "react-native";
import { useAuth } from "@/store/authStore";
import { publicApi } from "@/lib/api";
import { clampRadius } from "@/lib/validation";
import {
  AppButton,
  EmptyState,
  SalonCard,
} from "@/components/ui";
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
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") return;
    fetchNearby();
  }, [status, radius]);

  async function fetchNearby() {
    try {
      // Use demo center coordinates (Bengaluru) until location permission is wired
      const lat = 12.9716;
      const lng = 77.5946;
      const res = await publicApi.get<{ salons: Salon[] }>(
        `/salons/nearby?lat=${lat}&lng=${lng}&radiusMeters=${clampRadius(radius)}`
      );
      setSalons(res.salons ?? []);
    } catch (err: any) {
      setError(err?.message || "Could not load nearby salons.");
      setSalons([]);
    }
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
          <SalonCard
            salon={item}
            onPress={() => {}}
            onSlotPress={() => {}}
          />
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
});
