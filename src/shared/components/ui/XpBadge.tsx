import { Zap } from "lucide-react-native";
import React from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import { Text } from "@/shared/components/typography";
import { typography } from "@/theme/typography";
import { XP_COLORS } from "@/theme/xp";

export interface XpBadgeProps {
  /** Shown as-is, e.g. "+50 XP". Numbers are formatted as "+N XP". */
  label: string | number;
  /** soft: mint on dark cards. solid: mint fill for photos / busy backgrounds. */
  variant?: "soft" | "solid";
  size?: "sm" | "md";
  style?: StyleProp<ViewStyle>;
}

/** The one XP reward badge used across the app: a mint ⚡ + mint label. */
export function XpBadge({ label, variant = "soft", size = "md", style }: XpBadgeProps) {
  const text = typeof label === "number" ? `+${label} XP` : label;
  const solid = variant === "solid";
  const color = solid ? XP_COLORS.onSolid : XP_COLORS.text;
  const icon = size === "sm" ? 9 : 11;

  return (
    <View
      style={[styles.base, size === "sm" ? styles.sm : styles.md, solid ? styles.solid : styles.soft, style]}
      accessibilityLabel={`${text} reward`}
    >
      <Zap size={icon} color={color} fill={color} strokeWidth={2.4} />
      <Text style={[styles.label, size === "sm" && styles.labelSm, { color }]} numberOfLines={1}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    flexShrink: 0,
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 999,
  },
  md: {
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  sm: {
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  soft: {
    backgroundColor: XP_COLORS.bg,
    borderWidth: 1,
    borderColor: XP_COLORS.border,
  },
  solid: {
    backgroundColor: XP_COLORS.solid,
  },
  label: {
    ...typography.badge,
    letterSpacing: 0.4,
  },
  labelSm: {
    letterSpacing: 0.3,
  },
});
