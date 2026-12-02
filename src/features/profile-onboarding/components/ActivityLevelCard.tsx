import { ActivityLevel } from "@/shared/types/user";
import { Zap } from "lucide-react-native";
import React from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "@/shared/components/typography";
import { ActivityOptionItem } from "./ActivityOptionItem";
import { measureCardStyles } from "./measureCardStyles";

const ACTIVITY_OPTIONS: {
  id: ActivityLevel;
  title: string;
  subtitle: string;
  intensity: number;
}[] = [
  {
    id: "beginner",
    title: "Beginner",
    subtitle: "0-1 workouts / week",
    intensity: 1,
  },
  {
    id: "moderately_active",
    title: "Moderately Active",
    subtitle: "2-4 workouts / week",
    intensity: 2,
  },
  {
    id: "very_active",
    title: "Very Active",
    subtitle: "5+ workouts / week",
    intensity: 3,
  },
];

interface ActivityLevelCardProps {
  activityLevel: ActivityLevel;
  onSelectActivity: (level: ActivityLevel) => void;
}

export function ActivityLevelCard({
  activityLevel,
  onSelectActivity,
}: ActivityLevelCardProps) {
  return (
    <View style={[measureCardStyles.card, styles.card]}>
      <View style={[measureCardStyles.cardHeader, styles.header]}>
        <View style={measureCardStyles.titleGroup}>
          <View style={measureCardStyles.iconChip}>
            <Zap size={14} color="#38BDF8" fill="#38BDF8" />
          </View>
          <Text style={measureCardStyles.headerTitle}>ACTIVITY LEVEL</Text>
        </View>
      </View>

      <View style={styles.list}>
        {ACTIVITY_OPTIONS.map((opt) => (
          <ActivityOptionItem
            key={opt.id}
            id={opt.id}
            title={opt.title}
            subtitle={opt.subtitle}
            intensity={opt.intensity}
            isSelected={activityLevel === opt.id}
            onSelect={onSelectActivity}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingBottom: 12,
  },
  header: {
    marginBottom: 10,
  },
  list: {
    gap: 8,
  },
});
