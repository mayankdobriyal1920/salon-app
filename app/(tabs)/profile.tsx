/**
 * Profile — name, phone, Sign out.
 * Professional UI matching SalonDesk design system.
 */

import { useState } from "react";
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet, Platform } from "react-native";
import { useAuth } from "@/store/authStore";
import { colors, fontSize, fontWeight, spacing } from "@/theme/tokens";

export default function ProfileScreen() {
  const { customer, status, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  if (status === "loading") {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {(customer?.fullName?.split(" ").map((p) => p[0]).join("") ?? "?").toUpperCase().slice(0, 2)}
          </Text>
        </View>
        <Text style={styles.name}>{customer?.fullName ?? "—"}</Text>
        <Text style={styles.phone}>{customer?.phone ?? "—"}</Text>
      </View>

      <TouchableOpacity style={styles.signOut} onPress={handleLogout} disabled={loggingOut}>
        <Text style={styles.signOutText}>{loggingOut ? "Signing out…" : "Sign out"}</Text>
      </TouchableOpacity>

      <View style={styles.footer}>
        <Text style={styles.footerText}>SalonApp · Customer app</Text>
        <Text style={styles.footerText}>Powered by SalonDesk</Text>
      </View>
    </View>
  );

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
    }
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.lg,
    gap: spacing.xl,
    paddingTop: Platform.OS === "ios" ? spacing.md : spacing.sm,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.xl,
    alignItems: "center",
    gap: spacing.md,
  },
  avatar: {
    width: 80,
    height: 80,
    backgroundColor: colors.primarySoft,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.primary,
  },
  name: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    color: colors.foreground,
  },
  phone: {
    fontSize: fontSize.body,
    color: colors.muted,
  },
  signOut: {
    backgroundColor: colors.errorSoft,
    borderWidth: 1,
    borderColor: colors.errorSoft,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
    width: "100%",
  },
  signOutText: {
    fontSize: fontSize.body,
    fontWeight: fontWeight.bold,
    color: colors.errorText,
  },
  footer: {
    alignItems: "center",
    gap: spacing.xs,
  },
  footerText: {
    fontSize: fontSize.caption,
    color: colors.muted,
  },
});
