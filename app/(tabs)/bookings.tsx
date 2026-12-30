/**
 * Bookings — Current/Upcoming and History tabs.
 */

import { useEffect, useState } from "react";
import { View, Text, FlatList, ActivityIndicator, StyleSheet, Platform, TouchableOpacity } from "react-native";
import { useAuth } from "@/store/authStore";
import { publicApi } from "@/lib/api";
import { StatusChip, EmptyState } from "@/components/ui";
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
  const [, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") return;
    load();
  }, [status]);

  async function load() {
    setLoading(true);
    try {
      const res = await publicApi.get<BookingsResponse>("/appointments?scope=all");
      setData(res);
    } catch (err: any) {
      setError(err?.message || "Could not load bookings.");
    } finally {
      setLoading(false);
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
          <TouchableOpacity style={styles.card} onPress={() => {}}>
            <View style={styles.cardLeft}>
              <Text style={styles.salonName}>{item.salonName}</Text>
              <Text style={styles.dateTime}>{item.date} · {item.startTime}</Text>
              <Text style={styles.services}>{item.services.map((s) => s.name).join(", ")}</Text>
              <View style={styles.amountRow}>
                <Text style={styles.amountLabel}>₹{item.totalPrice.toLocaleString("en-IN")}</Text>
                <StatusChip status={item.status} />
              </View>
            </View>
            <View style={styles.cardRight}>
              <Text style={styles.chevron}>›</Text>
            </View>
          </TouchableOpacity>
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
  cardRight: {
    alignItems: "center",
  },
  chevron: {
    fontSize: fontSize.md,
    color: colors.muted,
  },
});
