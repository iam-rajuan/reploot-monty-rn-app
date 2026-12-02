import { WorkoutStyle } from "@/shared/types/user";
import * as Haptics from "expo-haptics";
import React from "react";
import { CalendarDays } from "lucide-react-native";
import {
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { Text } from "@/shared/components/typography";
import { useProfileSetupStore } from "../store/profileSetupStore";
import { OnboardingButton } from "@/features/onboarding/components/OnboardingButton";

import { DayPillItem } from "./DayPillItem";
import { GymDumbbellIcon } from "./GymDumbbellIcon";
import { HomeRoofIcon } from "./HomeRoofIcon";
import { LocationCard } from "./LocationCard";
import { typography } from "@/theme/typography";

const DAY_ROWS: number[][] = [
  [2, 3, 4],
  [5, 6, 7],
];

export function Step4YourStyle() {
  const { width } = useWindowDimensions();
  // 20px page padding + 14px card padding on each side, 2 gaps of 10.
  const pillWidth = Math.floor((width - 40 - 28 - 20) / 3);

  const selectedStyle = useProfileSetupStore(
    (s) => s.data.workoutStyle || "gym",
  );
  const selectedDays = useProfileSetupStore(
    (s) => s.data.workoutDaysPerWeek || 3,
  );
  const updateData = useProfileSetupStore((s) => s.updateData);
  const nextStep = useProfileSetupStore((s) => s.nextStep);

  const handleSelectStyle = React.useCallback(
    (workoutStyle: WorkoutStyle) => {
      requestAnimationFrame(() => {
        try {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        } catch {
          // ignore
        }
      });
      updateData({ workoutStyle });
    },
    [updateData],
  );

  const handleSelectDays = React.useCallback(
    (workoutDaysPerWeek: number) => {
      requestAnimationFrame(() => {
        try {
          void Haptics.selectionAsync();
        } catch {
          // ignore
        }
      });
      updateData({ workoutDaysPerWeek });
    },
    [updateData],
  );

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.title}>
          YOUR <Text style={styles.titleAccent}>STYLE</Text>
        </Text>
      </View>

      {/* 2 Location Cards: GYM vs HOME */}
      <View style={styles.locationGroup}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityState={{ selected: selectedStyle === "gym" }}
          activeOpacity={0.8}
          onPress={() => handleSelectStyle("gym")}
        >
          <LocationCard
            isSelected={selectedStyle === "gym"}
            icon={(color) => <GymDumbbellIcon color={color} />}
            title="GYM"
            subtitle="Full equipment access"
          />
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityState={{ selected: selectedStyle === "home" }}
          activeOpacity={0.8}
          onPress={() => handleSelectStyle("home")}
        >
          <LocationCard
            isSelected={selectedStyle === "home"}
            icon={(color) => <HomeRoofIcon color={color} />}
            title="HOME"
            subtitle="Bodyweight & basics"
          />
        </TouchableOpacity>
      </View>

      {/* Workout Days / week Section */}
      <View style={styles.frequencySection}>
        <View style={styles.frequencyHeader}>
          <View style={styles.frequencyTitleGroup}>
            <View style={styles.iconChip}>
              <CalendarDays size={15} color="#38BDF8" strokeWidth={2.1} />
            </View>
            <Text style={styles.frequencyTitle}>WORKOUT DAYS / WEEK</Text>
          </View>
          <Text style={styles.frequencyValue}>{selectedDays} / WEEK</Text>
        </View>

        <View style={styles.daysGrid}>
          {DAY_ROWS.map((row, rowIndex) => (
            <View key={rowIndex} style={styles.pillsRow}>
              {row.map((days) => (
                <DayPillItem
                  key={days}
                  days={days}
                  isSelected={selectedDays === days}
                  pillWidth={pillWidth}
                  onSelect={handleSelectDays}
                />
              ))}
            </View>
          ))}
        </View>
      </View>

      {/* Continue CTA */}
      <View style={styles.ctaContainer}>
        <OnboardingButton text="CONTINUE" compact onPress={nextStep} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    alignSelf: "stretch",
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 20,
    alignItems: "center",
  },
  hero: {
    width: "100%",
    alignItems: "flex-start",
    justifyContent: "center",
    marginTop: 10,
    marginBottom: 14,
  },
  title: {
    ...typography.pageTitle,
    color: "#FFFFFF",
  },
  titleAccent: {
    color: "#38BDF8",
  },
  locationGroup: {
    width: "100%",
    gap: 12,
    marginBottom: 14,
  },
  frequencySection: {
    width: "100%",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(56, 189, 248, 0.14)",
    backgroundColor: "#111A25",
    padding: 14,
    marginBottom: 16,
  },
  frequencyHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  frequencyTitleGroup: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconChip: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "rgba(56, 189, 248, 0.12)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  frequencyTitle: {
    ...typography.overline,
    fontSize: 11,
    color: "#E2E8F0",
  },
  frequencyValue: {
    ...typography.badge,
    color: "#7DD3FC",
  },
  daysGrid: {
    width: "100%",
    gap: 10,
  },
  pillsRow: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  ctaContainer: {
    width: "100%",
    marginTop: 4,
    marginBottom: 16,
  },
});
