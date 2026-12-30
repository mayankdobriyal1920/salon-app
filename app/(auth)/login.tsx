/**
 * Login screen — Google-only auth with required Full name + Phone number.
 * Professional beautiful UI matching SalonDesk design system.
 * No manual login or signup button anywhere — Google is the only identity provider.
 */

import { useRouter } from "expo-router";
import { useState, useCallback } from "react";
import {
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Text,
  Image,
  StyleSheet,
  Dimensions,
} from "react-native";
import { useAuth } from "@/store/authStore";
import { validateFullName, validatePhone, normalizeIndianPhone } from "@/lib/validation";
import { Field, PhoneInput, GoogleButton, Toast } from "@/components/ui";
import { colors, fontSize, fontWeight, spacing } from "@/theme/tokens";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const IS_TABLET = SCREEN_WIDTH > 768;
const CARD_WIDTH = IS_TABLET ? 420 : "90%";

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [googleError, setGoogleError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const validateForm = useCallback(() => {
    const nErr = validateFullName(name);
    const pErr = validatePhone(phone);
    setNameError(nErr);
    setPhoneError(pErr);
    return !nErr && !pErr;
  }, [name, phone]);

  const handleGoogleLogin = useCallback(async () => {
    if (!validateForm()) return;
    setLoading(true);
    setGoogleError(null);
    try {
      const { signInWithGoogleAsync } = await requireGoogleAuth();
      const result = await signInWithGoogleAsync();
      if (result.type !== "success") {
        setGoogleError(
          result.type === "cancel"
            ? "Sign-in was cancelled. Please try again."
            : result.error || "Could not sign in with Google."
        );
        setLoading(false);
        return;
      }
      await login(name, normalizeIndianPhone(phone), result.idToken);
      router.replace("/(tabs)");
    } catch (err: any) {
      setGoogleError(err?.message || "Could not sign in with Google. Please try again.");
      setLoading(false);
    }
  }, [name, phone, login, router, validateForm]);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.container}
      enabled
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.brandWrapper}>
          <Image
            source={require("../../../assets/official-logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.appName}>SalonApp</Text>
          <Text style={styles.tagline}>
            Book your next salon visit near you
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.formTitle}>Welcome back</Text>
          <Text style={styles.formSubtitle}>
            Enter your details to continue with Google
          </Text>

          <Field
            label="Full name"
            required
            value={name}
            onChangeText={setName}
            error={nameError}
            placeholder="e.g. Amit Sharma"
            autoCapitalize="words"
            autoFocus
          />
          <PhoneInput
            label="Phone number"
            required
            value={phone}
            onChangeText={setPhone}
            error={phoneError}
            placeholder="98765 43210"
          />

          {googleError && (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>{googleError}</Text>
            </View>
          )}

          <GoogleButton
            onPress={handleGoogleLogin}
            disabled={loading}
            loading={loading}
          />

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>Or continue with Google</Text>
            <View style={styles.dividerLine} />
          </View>

          <Text style={styles.footerNote}>
            We use your name and phone to match your salon bookings.
          </Text>
        </View>

        <Toast
          message={googleError ?? ""}
          variant="error"
          visible={!!googleError}
          onDismiss={() => setGoogleError(null)}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

async function requireGoogleAuth() {
  const mod = await require("@/lib/googleAuth");
  return mod.signInWithGoogleAsync;
}

const radiusValue = 12;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
    alignItems: "center",
    gap: spacing.xl,
    minHeight: "100%",
  },
  brandWrapper: {
    alignItems: "center",
    gap: spacing.md,
    marginBottom: IS_TABLET ? spacing.lg : 0,
  },
  logo: {
    width: IS_TABLET ? 80 : 64,
    height: IS_TABLET ? 80 : 64,
    borderRadius: 20,
    backgroundColor: colors.primarySoft,
  },
  appName: {
    fontSize: IS_TABLET ? 32 : 28,
    fontWeight: fontWeight.extraBold,
    color: colors.foreground,
    letterSpacing: -0.05,
  },
  tagline: {
    fontSize: fontSize.caption,
    color: colors.muted,
    textAlign: "center",
    marginTop: spacing.xs,
  },
  card: {
    width: CARD_WIDTH,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radiusValue,
    padding: spacing.xl,
    gap: spacing.lg,
    shadowColor: colors.foreground,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 12,
  },
  formTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.extraBold,
    color: colors.foreground,
    textAlign: "center",
  },
  formSubtitle: {
    fontSize: fontSize.caption,
    color: colors.muted,
    textAlign: "center",
    marginBottom: spacing.sm,
  },
  errorBanner: {
    backgroundColor: colors.errorSoft,
    padding: spacing.md,
    borderRadius: radiusValue,
    borderWidth: 1,
    borderColor: colors.errorSoft,
  },
  errorText: {
    fontSize: fontSize.caption,
    color: colors.errorText,
    textAlign: "center",
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginVertical: spacing.sm,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.borderSoft,
  },
  dividerText: {
    fontSize: fontSize.caption,
    color: colors.muted,
    fontWeight: fontWeight.semibold,
  },
  footerNote: {
    fontSize: fontSize.caption,
    color: colors.textMuted,
    textAlign: "center",
    lineHeight: fontSize.caption * 1.5,
  },
});
