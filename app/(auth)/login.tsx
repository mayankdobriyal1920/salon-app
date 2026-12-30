/**
 * Login screen — Google-only auth with required Full name + Phone number.
 * No manual login or signup button anywhere.
 */

import { useRouter } from "expo-router";
import { useState, useCallback } from "react";
import {
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Text,
  TextStyle,
  ViewStyle,
} from "react-native";
import { useAuth } from "@/store/authStore";
import { validateFullName, validatePhone, normalizeIndianPhone } from "@/lib/validation";
import { Field, PhoneInput, GoogleButton, Toast } from "@/components/ui";
import { colors, fontSize, fontWeight, spacing } from "@/theme/tokens";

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
        setGoogleError("Sign-in was cancelled. Please try again.");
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

  const wrapperStyle: ViewStyle = {
    flex: 1,
    backgroundColor: colors.background,
  };
  const scrollContentStyle: ViewStyle = {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
    alignItems: "center" as const,
    gap: spacing.xl,
  };
  const brandStyle: ViewStyle = {
    alignItems: "center" as const,
    gap: spacing.sm,
  };
  const cardStyle: ViewStyle = {
    width: "100%",
    gap: spacing.md,
  };
  const errorBannerStyle: ViewStyle = {
    backgroundColor: colors.errorSoft,
    padding: spacing.md,
    borderRadius: 8,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  };
  const errorTextStyle: TextStyle = {
    fontSize: fontSize.caption,
    color: colors.errorText,
    textAlign: "center" as const,
  };
  const brandMarkStyle: TextStyle = {
    fontSize: 40,
    color: colors.primary,
  };
  const appNameStyle: TextStyle = {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.extraBold,
    color: colors.foreground,
  };
  const taglineStyle: TextStyle = {
    fontSize: fontSize.caption,
    color: colors.muted,
    textAlign: "center" as const,
  };
  const footerNoteStyle: TextStyle = {
    fontSize: fontSize.caption,
    color: colors.muted,
    textAlign: "center" as const,
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={wrapperStyle}
    >
      <ScrollView contentContainerStyle={scrollContentStyle} showsVerticalScrollIndicator={false}>
        <View style={brandStyle}>
          <Text style={brandMarkStyle}>✂</Text>
          <Text style={appNameStyle}>SalonApp</Text>
          <Text style={taglineStyle}>Book your next salon visit near you</Text>
        </View>

        <View style={cardStyle}>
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
            <View style={errorBannerStyle}>
              <Text style={errorTextStyle}>{googleError}</Text>
            </View>
          )}

          <GoogleButton
            onPress={handleGoogleLogin}
            disabled={loading}
            loading={loading}
          />

          <Text style={footerNoteStyle}>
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
