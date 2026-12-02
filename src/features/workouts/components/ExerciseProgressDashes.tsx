import React, { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";

const ACCENT = "#38BDF8";

export interface ExerciseProgressDashesProps {
  /** Number of exercises in the session (one dash each). */
  total: number;
  /** Zero-based index of the current exercise. */
  currentIndex: number;
  /** 0–1: reps done / target reps for the current exercise. */
  progress: number;
}

/** Current exercise's dash: fills to its progress, animating on each change. */
const ActiveFill: React.FC<{ progress: number }> = ({ progress }) => {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: Math.max(0, Math.min(1, progress)),
      duration: 450,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [anim, progress]);

  return (
    <Animated.View
      style={[
        styles.fill,
        { width: anim.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] }) },
      ]}
    />
  );
};

/**
 * One dash per exercise. Finished exercises are filled, the current one fills
 * by reps done, upcoming ones stay empty. Shared by the camera and stats
 * screens so both always show the same progress.
 */
export const ExerciseProgressDashes: React.FC<ExerciseProgressDashesProps> = ({
  total,
  currentIndex,
  progress,
}) => (
  <View
    style={styles.row}
    accessible
    accessibilityLabel={`Exercise ${currentIndex + 1} of ${total}, ${Math.round(
      Math.max(0, Math.min(1, progress)) * 100,
    )} percent of reps done`}
  >
    {Array.from({ length: total }, (_, i) => (
      <View key={i} style={[styles.dash, i < currentIndex && styles.dashDone]}>
        {i === currentIndex ? <ActiveFill progress={progress} /> : null}
      </View>
    ))}
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 4,
  },
  dash: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
    backgroundColor: "rgba(148,163,184,0.22)",
  },
  dashDone: {
    backgroundColor: "rgba(56,189,248,0.55)",
  },
  fill: {
    height: "100%",
    borderRadius: 2,
    backgroundColor: ACCENT,
  },
});
