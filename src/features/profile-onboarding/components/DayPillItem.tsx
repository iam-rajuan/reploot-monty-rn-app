import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Text } from "@/shared/components/typography";
import { typography } from "@/theme/typography";

export interface DayPillItemProps {
  days: number;
  isSelected: boolean;
  pillWidth: number;
  onSelect: (days: number) => void;
}

export const DayPillItem = React.memo(
  ({ days, isSelected, pillWidth, onSelect }: DayPillItemProps) => {
    return (
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={`${days} days per week`}
        accessibilityState={{ selected: isSelected }}
        activeOpacity={0.85}
        hitSlop={4}
        onPress={() => onSelect(days)}
      >
        <View
          style={[
            styles.pill,
            { width: pillWidth },
            isSelected && styles.pillSelected,
          ]}
        >
          {isSelected ? (
            <LinearGradient
              colors={["#38BDF8", "#0EA5E9", "#0284C7"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
          ) : null}
          <Text style={[styles.number, isSelected && styles.textSelected]}>
            {days}
          </Text>
          <Text style={[styles.unit, isSelected && styles.unitSelected]}>
            DAYS
          </Text>
        </View>
      </TouchableOpacity>
    );
  },
);

const styles = StyleSheet.create({
  pill: {
    height: 48,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.12)",
    backgroundColor: "#0D1520",
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "center",
    paddingTop: 12,
    overflow: "hidden",
  },
  pillSelected: {
    borderColor: "#38BDF8",
  },
  number: {
    ...typography.cardTitle,
    fontSize: 18,
    lineHeight: 22,
    color: "#CBD5E1",
    marginRight: 4,
  },
  unit: {
    ...typography.badge,
    color: "#7B8CA3",
  },
  textSelected: {
    color: "#FFFFFF",
  },
  unitSelected: {
    color: "rgba(255, 255, 255, 0.85)",
  },
});
