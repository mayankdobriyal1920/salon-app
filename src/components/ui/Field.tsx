/**
 * Field — labelled input with inline error and required marker.
 * Professional styling matching SalonDesk form controls.
 */

import { forwardRef, useState } from "react";
import { Text, TextInput, StyleSheet, View, ViewStyle, TextStyle } from "react-native";
import { colors, fontSize, fontWeight, radius } from "@/theme/tokens";

interface FieldProps {
  label: string;
  required?: boolean;
  error?: string | null | undefined;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  keyboardType?: "numeric" | "email-address" | "default" | "phone-pad";
  returnKeyType?: "done" | "next" | "send" | "search";
  onSubmitEditing?: () => void;
  autoCapitalize?: "none" | "words" | "sentences" | "characters";
  autoFocus?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  editable?: boolean;
  secureTextEntry?: boolean;
}

export const Field = forwardRef<TextInput, FieldProps>(
  ({ label, required = false, error, value, onChangeText, placeholder, keyboardType, returnKeyType, onSubmitEditing, autoCapitalize, autoFocus, style, textStyle, editable = true, secureTextEntry = false }, ref) => {
    const [focused, setFocused] = useState(false);
    const hasError = !!error && focused;
    const borderColor = hasError ? colors.errorText : colors.border;
    return (
      <View style={[styles.wrapper, style]}>
        <Text style={[styles.label, required && { color: colors.primary }]}>
          {label}{required ? " *" : ""}
        </Text>
        <TextInput
          ref={ref}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          keyboardType={keyboardType}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          autoCapitalize={autoCapitalize}
          autoFocus={autoFocus}
          editable={editable}
          secureTextEntry={secureTextEntry}
          style={[{ ...styles.input, borderColor }, textStyle]}
          underlineColorAndroid="transparent"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        {hasError && error && <Text style={styles.error}>{error}</Text>}
      </View>
    );
  }
);

Field.displayName = "Field";

const styles = StyleSheet.create({
  wrapper: { gap: 6 },
  label: {
    fontSize: fontSize.label,
    fontWeight: fontWeight.semibold,
    color: colors.foreground,
    marginBottom: 4,
  },
  input: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderRadius: radius.control,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: fontSize.body,
    color: colors.foreground,
    minHeight: 44,
  },
  error: {
    fontSize: fontSize.caption,
    color: colors.errorText,
    marginTop: 4,
  },
});
