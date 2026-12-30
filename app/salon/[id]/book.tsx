/**
 * Salon booking screen — select services, pick a time slot, confirm.
 */

import { useRouter, useLocalSearchParams } from "expo-router";
import { useState, useEffect } from "react";
import { View, Text, FlatList, ActivityIndicator, StyleSheet, TouchableOpacity, Platform } from "react-native";
import { publicApi } from "@/lib/api";
import { AppButton, EmptyState, PreviewModal } from "@/components/ui";
import { colors, fontSize, fontWeight, spacing } from "@/theme/tokens";

interface Service {
  id: string;
  name: string;
  durationMinutes: number;
  description?: string;
  price: number;
  categoryPrices?: Record<string, number>;
}

interface Slot {
  startTime: string;
  endTime: string;
  available: boolean;
  reason?: string;
}

interface Salon {
  id: string;
  name: string;
  address: string;
  logoUrl?: string;
}

export default function SalonBookingScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const salonId = (params.id as string) ?? "";
  const [salon, setSalon] = useState<Salon | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [quantity, setQuantity] = useState<Record<string, number>>({});
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const category = "women";

  useEffect(() => {
    if (!salonId) return;
    loadSalon(salonId);
  }, [salonId]);

  async function loadSalon(id: string) {
    setLoading(true);
    try {
      const [salonRes, servicesRes] = await Promise.all([
        publicApi.get<{ id: string; name: string; address: string; logoUrl?: string }>(`/salons/${id}`),
        publicApi.get<{ services: Service[] }>(`/salons/${id}/services`),
      ]);
      setSalon(salonRes);
      setServices(servicesRes.services ?? []);
    } catch (err: any) {
      setError(err?.message || "Could not load salon.");
    } finally {
      setLoading(false);
    }
  }

  const selectedServices = services.filter((s) => selected[s.id]);
  const totalDuration = selectedServices.reduce((sum, s) => sum + s.durationMinutes, 0);
  const totalPrice = selectedServices.reduce(
    (sum, s) => sum + (s.categoryPrices?.[category] ?? s.price) * (quantity[s.id] ?? 1),
    0
  );

  useEffect(() => {
    if (!salonId || !date || !totalDuration) return;
    fetchSlots();
  }, [salonId, date, totalDuration]);

  async function fetchSlots() {
    try {
      const res = await publicApi.get<{ slots: Slot[] }>(
        `/salons/${salonId}/slots?date=${date}&durationMinutes=${totalDuration}`
      );
      setSlots(res.slots ?? []);
    } catch (err: any) {
      setSlots([]);
    }
  }

  function toggleService(id: string) {
    setSelected((prev) => {
      const next = { ...prev };
      if (next[id]) {
        delete next[id];
        delete quantity[id];
      } else {
        next[id] = true;
      }
      return next;
    });
    setQuantity((prev) => ({ ...prev, [id]: 1 }));
  }

  function confirmBooking() {
    if (selectedServices.length === 0) {
      setError("Select at least one service.");
      return;
    }
    if (!selectedSlot) {
      setError("Select a time slot.");
      return;
    }
    setConfirmOpen(true);
  }

  async function handleConfirm() {
    try {
      await publicApi.post("/appointments", {
        salonId,
        date,
        startTime: selectedSlot!.startTime,
        customerType: category,
        services: selectedServices.map((s) => ({
          serviceId: s.id,
          quantity: quantity[s.id] ?? 1,
        })),
      });
      setConfirmOpen(false);
      router.replace("/(tabs)/bookings");
    } catch (err: any) {
      if (err.status === 409) {
        setError("That time was just booked. Pick another slot.");
        setSelectedSlot(null);
        fetchSlots();
      } else {
        setError(err?.message || "Booking failed. Please try again.");
      }
    }
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        {salon?.logoUrl ? <View style={styles.photo} /> : <View style={styles.initialTile}><Text style={styles.initialText}>{salon?.name.charAt(0) ?? "S"}</Text></View>}
        <View style={styles.info}>
          <Text style={styles.salonName}>{salon?.name ?? "Salon"}</Text>
          <Text style={styles.salonAddress}>{salon?.address ?? ""}</Text>
        </View>
      </View>

      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <FlatList
        data={services}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const isSel = !!selected[item.id];
          const price = item.categoryPrices?.[category] ?? item.price;
          return (
            <TouchableOpacity
              style={[styles.serviceRow, isSel && styles.serviceRowActive]}
              onPress={() => toggleService(item.id)}
            >
              <View style={styles.serviceLeft}>
                <View style={[styles.radio, isSel && styles.radioActive]} />
                <View style={styles.serviceInfo}>
                  <Text style={styles.serviceName}>{item.name}</Text>
                  <Text style={styles.serviceMeta}>{item.durationMinutes} min · ₹{price}</Text>
                </View>
              </View>
              <View style={styles.qtyControls}>
                <TouchableOpacity style={styles.qtyBtn} onPress={() => setQuantity((prev) => ({ ...prev, [item.id]: Math.max(1, (prev[item.id] ?? 1) - 1) }))}>
                  <Text>-</Text>
                </TouchableOpacity>
                <Text style={styles.qtyText}>{quantity[item.id] ?? 1}</Text>
                <TouchableOpacity style={styles.qtyBtn} onPress={() => setQuantity((prev) => ({ ...prev, [item.id]: (prev[item.id] ?? 1) + 1 }))}>
                  <Text>+</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          );
        }}
      />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Select date & time</Text>
        <View style={styles.dateRow}>
          <TouchableOpacity style={styles.dateBtn} onPress={() => setDate(new Date().toISOString().slice(0, 10))}>
            <Text style={styles.dateText}>Today</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.dateBtn} onPress={() => setDate(new Date(Date.now() + 86400000).toISOString().slice(0, 10))}>
            <Text style={styles.dateText}>Tomorrow</Text>
          </TouchableOpacity>
        </View>
        <FlatList
          data={slots}
          keyExtractor={(item) => item.startTime}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.slotList}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.slotChip, item.available && !selectedSlot ? {} : styles.slotChipAvailable, item.startTime === selectedSlot?.startTime && styles.slotChipSelected, !item.available && styles.slotChipDisabled]}
              onPress={() => item.available && setSelectedSlot(item)}
            >
              <Text style={[styles.slotText, item.available ? {} : styles.slotTextDisabled]}>
                {item.startTime}
              </Text>
            </TouchableOpacity>
          )}
        />
        {slots.length === 0 && !error && (
          <EmptyState title="No slots available" description="Pick another date or try a different service combination." />
        )}
      </View>

      <View style={styles.summary}>
        <Text style={styles.summaryLabel}>Summary</Text>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryText}>{selectedServices.length} service{selectedServices.length > 1 ? "s" : ""}</Text>
          <Text style={styles.summaryText}>{totalDuration} min</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabelText}>Total</Text>
          <Text style={styles.summaryTotal}>₹{totalPrice.toLocaleString("en-IN")}</Text>
        </View>
        <AppButton
          variant="primary"
          title="Confirm Booking"
          onPress={confirmBooking}
          disabled={selectedServices.length === 0 || !selectedSlot || loading}
          loading={loading}
        />
      </View>

      <PreviewModal
        visible={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Confirm Booking"
      >
        <View style={styles.modalBody}>
          <Text style={styles.modalLabel}>Salon</Text>
          <Text style={styles.modalValue}>{salon?.name}</Text>
          <Text style={styles.modalLabel}>Date & time</Text>
          <Text style={styles.modalValue}>{date} · {selectedSlot?.startTime}</Text>
          <Text style={styles.modalLabel}>Services</Text>
          {selectedServices.map((s) => (
            <Text key={s.id} style={styles.modalValue}>
              • {s.name} ×{quantity[s.id] ?? 1}
            </Text>
          ))}
          <Text style={styles.modalLabel}>Total</Text>
          <Text style={styles.modalTotal}>₹{totalPrice.toLocaleString("en-IN")}</Text>
        </View>
        <View style={styles.modalFooter}>
          <AppButton variant="secondary" title="Close" onPress={() => setConfirmOpen(false)} />
          <AppButton variant="primary" title="Confirm Booking" onPress={handleConfirm} loading={loading} />
        </View>
      </PreviewModal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: Platform.OS === "ios" ? spacing.md : spacing.sm,
    paddingBottom: spacing.md,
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
    paddingBottom: spacing.sm,
  },
  serviceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: spacing.md,
  },
  serviceRowActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  serviceLeft: {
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
  radioActive: {
    borderColor: colors.primaryStrong,
    backgroundColor: colors.primaryStrong,
  },
  serviceInfo: {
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
  section: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
    color: colors.foreground,
  },
  dateRow: {
    flexDirection: "row",
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  dateBtn: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: "center",
  },
  dateText: {
    fontSize: fontSize.body,
    color: colors.foreground,
  },
  slotList: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  slotChip: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: "center",
    minWidth: 70,
  },
  slotChipAvailable: {},
  slotChipSelected: {
    backgroundColor: colors.primaryStrong,
    borderColor: "transparent",
  },
  slotChipDisabled: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.borderSoft,
    opacity: 0.5,
  },
  slotText: {
    fontSize: fontSize.body,
    fontWeight: fontWeight.semibold,
    color: colors.primary,
  },
  slotTextDisabled: {
    color: colors.muted,
  },
  summary: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
    padding: spacing.lg,
    gap: spacing.md,
  },
  summaryLabel: {
    fontSize: fontSize.caption,
    color: colors.muted,
    fontWeight: fontWeight.semibold,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  summaryText: {
    fontSize: fontSize.body,
    color: colors.foreground,
  },
  summaryLabelText: {
    fontSize: fontSize.body,
    color: colors.muted,
  },
  summaryTotal: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    color: colors.primaryStrong,
  },
  modalBody: {
    gap: spacing.md,
  },
  modalLabel: {
    fontSize: fontSize.caption,
    color: colors.muted,
    fontWeight: fontWeight.semibold,
  },
  modalValue: {
    fontSize: fontSize.body,
    color: colors.foreground,
  },
  modalTotal: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    color: colors.primaryStrong,
    marginTop: spacing.sm,
  },
  modalFooter: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
});
