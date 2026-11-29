import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { StyleSheet, View, ViewStyle, StyleProp } from "react-native";

/**
 * The one XP bar design for level-up (workout) XP, taken from the Home
 * "Weekly Progress" card. Every bar that shows progress toward the next
 * level must render this component so they all look the same.
 *
 * Ranking XP (from Today's Missions) is a separate system and should not
 * use this bar.
 */

const FILL_GRADIENT = ["#6366F1", "#4F9DFB", "#38D6E8"] as const;

interface Props {
  /** Progress toward the next level, 0–100. */
  percent: number;
  style?: StyleProp<ViewStyle>;
}

export function LevelXpBar({ percent, style }: Props) {
  const safePercent = Math.min(100, Math.max(0, percent));
  return (
    <View
      style={[styles.track, style]}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(safePercent) }}
    >
      {safePercent > 0 && (
        <LinearGradient
          colors={FILL_GRADIENT}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.fill, { width: `${Math.max(3, safePercent)}%` }]}
        >
          <View style={styles.shine} />
        </LinearGradient>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 10,
    backgroundColor: "rgba(148, 163, 184, 0.12)",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.10)",
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 999,
    overflow: "hidden",
  },
  shine: {
    position: "absolute",
    top: 1,
    left: 6,
    right: 6,
    height: 2,
    borderRadius: 1,
    backgroundColor: "rgba(255,255,255,0.35)",
  },
});
