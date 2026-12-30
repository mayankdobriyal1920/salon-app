/**
 * PhoneInput — Indian mobile with +91 prefix, digit normalization.
 * Professional styling matching SalonDesk form controls.
 */

import { forwardRef, useState } from "react";
import { Text, TextInput, StyleSheet, View, ViewStyle, TextStyle } from "react-native";
import { colors, fontSize, fontWeight, radius } from "@/theme/tokens";

interface PhoneInputProps {
  label?: string;
  required?: boolean;
  error?: string | null | undefined;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  style?: ViewStyle;
  textStyle?: TextStyle;
  editable?: boolean;
}

export const PhoneInput = forwardRef<TextInput, PhoneInputProps>(
  ({ label = "Phone number", required = false, error, value, onChangeText, placeholder, style, textStyle, editable = true }, ref) => {
    const [focused, setFocused] = useState(false);
    const hasError = !!error && focused;
    const borderColor = hasError ? colors.errorText : colors.border;
    return (
      <View style={[styles.wrapper, style]}>
        {label && (
          <Text style={[styles.label, required && { color: colors.primary }]}>
            {label}{required ? " *" : ""}
          </Text>
        )}
        <View style={[
          styles.row,
          { borderColor },
        ]}>
          <Text style={styles.prefix}>+91</Text>
          <TextInput
            ref={ref}
            value={value}
            onChangeText={(t) => {
              const digits = t.replace(/\D/g, "");
              onChangeText(digits);
            }}
            keyboardType="numeric"
            placeholder={placeholder || "98765 43210"}
            editable={editable}
            style={[styles.input, textStyle]}
            underlineColorAndroid="transparent"
            maxLength={10}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
          />
        </View>
        {hasError && error && <Text style={styles.error}>{error}</Text>}
      </View>
    );
  }
);

PhoneInput.displayName = "PhoneInput";

const styles = StyleSheet.create({
  wrapper: { gap: 6 },
  label: {
    fontSize: fontSize.label,
    fontWeight: fontWeight.semibold,
    color: colors.foreground,
    marginBottom: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderRadius: radius.control,
    overflow: "hidden",
  },
  prefix: {
    fontSize: fontSize.body,
    color: colors.muted,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRightWidth: 1,
    borderRightColor: colors.border,
  },
  input: {
    flex: 1,
    fontSize: fontSize.body,
    color: colors.foreground,
    paddingHorizontal: 10,
    paddingVertical: 10,
    minHeight: 44,
  },
  error: {
    fontSize: fontSize.caption,
    color: colors.errorText,
    marginTop: 4,
  },
});
