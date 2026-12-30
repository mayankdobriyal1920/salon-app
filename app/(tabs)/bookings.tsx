/**
 * Bookings — Current/Upcoming and History tabs.
 * Professional UI matching SalonDesk design system.
 */

import { useEffect, useState } from "react";
import { View, Text, FlatList, ActivityIndicator, StyleSheet, Platform, TouchableOpacity } from "react-native";
import { useAuth } from "@/store/authStore";
import { publicApi } from "@/lib/api";
import { EmptyState, AppointmentCard } from "@/components/ui";
import { colors, fontSize, fontWeight, spacing } from "@/theme/tokens";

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

interface BookingsResponse {
  current: Appointment[];
  history: Appointment[];
}

export default function BookingsScreen() {
  const { status } = useAuth();
  const [tab, setTab] = useState<"current" | "history">("current");
  const [data, setData] = useState<BookingsResponse>({ current: [], history: [] });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") return;
    load();
  }, [status]);

  async function load() {
    try {
      const res = await publicApi.get<BookingsResponse>("/appointments?scope=all");
      setData(res);
    } catch (err: any) {
      setError(err?.message || "Could not load bookings.");
    }
  }

  const items = tab === "current" ? data.current : data.history;

  if (status === "loading") {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.tabs}>
        <TouchableOpacity style={[styles.tab, tab === "current" && styles.tabActive]} onPress={() => setTab("current")}>
          <Text style={[styles.tabText, tab === "current" && styles.tabTextActive]}>Current</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, tab === "history" && styles.tabActive]} onPress={() => setTab("history")}>
          <Text style={[styles.tabText, tab === "history" && styles.tabTextActive]}>History</Text>
        </TouchableOpacity>
      </View>

      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <AppointmentCard appointment={item} onPress={() => {}} />
        )}
        ListEmptyComponent={
          <EmptyState
            title={tab === "current" ? "No upcoming appointments" : "No past visits"}
            description={
              tab === "current"
                ? "Your upcoming appointments will appear here."
                : "Your completed appointments will appear here."
            }
          />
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
  tabs: {
    flexDirection: "row",
    paddingHorizontal: spacing.lg,
    paddingTop: Platform.OS === "ios" ? spacing.md : spacing.sm,
    paddingBottom: spacing.md,
    gap: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
  },
  tab: {
    paddingVertical: 8,
  },
  tabActive: {
    borderBottomWidth: 2,
    borderBottomColor: colors.primaryStrong,
  },
  tabText: {
    fontSize: fontSize.body,
    fontWeight: fontWeight.semibold,
    color: colors.muted,
  },
  tabTextActive: {
    color: colors.primaryStrong,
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
});
