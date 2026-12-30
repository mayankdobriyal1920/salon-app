/**
 * PreviewModal — detail preview used on small screens instead of inline panels.
 * Bottom sheet on phones, centred modal on tablet+. Scrollable body, fixed
 * header/footer, X close icon, Escape/backdrop dismissal (web).
 */

import { forwardRef, useEffect } from "react";
import { Modal, Text, TouchableOpacity, View, StyleSheet, Dimensions, SafeAreaView } from "react-native";
import { colors, fontSize, fontWeight, radius, touchTarget, spacing } from "@/theme/tokens";

interface PreviewModalProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const PreviewModal = forwardRef<Modal, PreviewModalProps>(
  ({ visible, onClose, title, children, footer }, ref) => {
    const { width } = Dimensions.get("window");
    const isSmall = width < 768;

    // Close on Escape key (web)
    useEffect(() => {
      if (!visible) return;
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") onClose();
      };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }, [visible, onClose]);

    return (
      <Modal
        ref={ref}
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={onClose}
        style={styles.modal}
      >
        <View style={styles.backdrop} />
        <SafeAreaView style={styles.safeArea}>
          <View
            style={[
              styles.dialog,
              isSmall ? styles.dialogSmall : styles.dialogTablet,
            ]}
          >
            <View style={styles.header}>
              <Text style={styles.title}>{title}</Text>
              <TouchableOpacity style={styles.close} onPress={onClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Text style={styles.closeText}>✕</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.body}>{children}</View>
            {footer && <View style={styles.footer}>{footer}</View>}
          </View>
        </SafeAreaView>
      </Modal>
    );
  }
);

PreviewModal.displayName = "PreviewModal";

const styles = StyleSheet.create({
  modal: {
    flex: 1,
    justifyContent: "flex-end",
    margin: 0,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(24, 32, 51, 0.45)",
  },
  safeArea: {
    flex: 1,
    justifyContent: "flex-end",
    padding: spacing.md,
  },
  dialog: {
    backgroundColor: colors.surface,
    borderRadius: radius.sheet,
    shadowColor: colors.foreground,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 20,
    overflow: "hidden",
  },
  dialogSmall: {
    width: "100%",
    maxHeight: "90%",
  },
  dialogTablet: {
    width: 420,
    alignSelf: "center",
    maxHeight: "90%",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
  },
  title: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.extraBold,
    color: colors.foreground,
    flex: 1,
  },
  close: {
    width: touchTarget,
    height: touchTarget,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.control,
    backgroundColor: colors.surfaceMuted,
  },
  closeText: {
    fontSize: 20,
    color: colors.muted,
  },
  body: {
    padding: spacing.lg,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: spacing.sm,
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
    backgroundColor: colors.surface,
  },
});
