import { LinearGradient } from "expo-linear-gradient";
import { ArrowRight, Timer, X } from "lucide-react-native";
import React, { useEffect } from "react";
import { Modal, Platform, Pressable, StyleSheet, TouchableOpacity, View } from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Text } from "@/shared/components/typography";
import { typography } from "@/theme/typography";

const ACCENT_SOFT = "#7DD3FC";
const BUTTON_GRADIENT = ["#38BDF8", "#0EA5E9", "#0284C7"] as const;

export interface RestOverBannerProps {
  visible: boolean;
  /** e.g. "1:15" — shown next to the title. */
  meta?: string;
  body: string;
  primaryLabel: string;
  onPrimary: () => void;
  onExtend: () => void;
  onClose: () => void;
  /** Auto-dismiss after this many ms (0 = stay until closed). */
  autoHideMs?: number;
}

/**
 * The in-app "Rest is over" banner. Shown at the top of the screen while the
 * app is open (the system notification covers the background case).
 * Rendered in a transparent Modal so it can be used from inside any scroll view.
 */
export function RestOverBanner({
  visible,
  meta,
  body,
  primaryLabel,
  onPrimary,
  onExtend,
  onClose,
  autoHideMs = 8000,
}: RestOverBannerProps) {
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!visible || !autoHideMs) return;
    const id = setTimeout(onClose, autoHideMs);
    return () => clearTimeout(id);
  }, [visible, autoHideMs, onClose]);

  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent onRequestClose={onClose}>
      {/* Tap anywhere outside the banner to dismiss it. */}
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Dismiss" />
      <Animated.View
        entering={Platform.OS === "web" ? undefined : FadeInUp.duration(220)}
        style={[styles.banner, { top: Math.max(insets.top + 8, 20) }]}
        accessibilityRole="alert"
        accessibilityLiveRegion="assertive"
      >
        <LinearGradient
          colors={["rgba(56,189,248,0.22)", "rgba(99,102,241,0.10)", "rgba(17,26,37,0)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <View style={styles.top}>
          <View style={styles.icon}>
            <LinearGradient
              colors={BUTTON_GRADIENT}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <View>
              <Timer size={18} color="#FFFFFF" strokeWidth={2.4} />
            </View>
          </View>
          <View style={styles.copy}>
            <View style={styles.titleRow}>
              <Text style={styles.title}>Rest is over</Text>
              {meta ? <Text style={styles.meta}>{meta}</Text> : null}
            </View>
            <Text style={styles.body} numberOfLines={2}>
              {body}
            </Text>
          </View>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onClose}
            style={styles.close}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Dismiss"
          >
            <X size={14} color="#94A3B8" strokeWidth={2.6} />
          </TouchableOpacity>
        </View>
        <View style={styles.actions}>
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={onExtend}
            style={styles.ghostBtn}
            accessibilityRole="button"
            accessibilityLabel="Add 30 seconds of rest"
          >
            <Text style={styles.ghostText}>+30S REST</Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={onPrimary}
            style={styles.primaryBtn}
            accessibilityRole="button"
            accessibilityLabel={primaryLabel}
          >
            <LinearGradient
              colors={BUTTON_GRADIENT}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <Text style={styles.primaryText}>{primaryLabel}</Text>
            <View>
              <ArrowRight size={13} color="#FFFFFF" strokeWidth={2.8} />
            </View>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: "absolute",
    left: 14,
    right: 14,
    padding: 14,
    gap: 12,
    borderRadius: 22,
    overflow: "hidden",
    backgroundColor: "#111A25",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.4)",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.45,
        shadowRadius: 20,
      },
      android: { elevation: 12 },
      web: { boxShadow: "0 14px 34px rgba(0,0,0,0.5)" } as any,
      default: {},
    }),
  },
  top: { flexDirection: "row", alignItems: "center", gap: 12 },
  icon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  title: { ...typography.cardTitle, color: "#F8FAFC" },
  meta: { ...typography.badge, color: ACCENT_SOFT, fontVariant: ["tabular-nums"] },
  body: { ...typography.bodySmall, color: "#A7B3C5" },
  close: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.05)",
    alignSelf: "flex-start",
  },
  actions: { flexDirection: "row", gap: 8 },
  ghostBtn: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(56,189,248,0.08)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.3)",
  },
  ghostText: { ...typography.buttonSmall, letterSpacing: 1, color: ACCENT_SOFT },
  primaryBtn: {
    flex: 1.4,
    height: 40,
    borderRadius: 12,
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  primaryText: { ...typography.buttonSmall, letterSpacing: 1, color: "#FFFFFF" },
});
