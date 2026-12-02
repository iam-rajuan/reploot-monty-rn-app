import { FitnessGoal } from "@/shared/types/user";
import { LinearGradient } from "expo-linear-gradient";
import { Check } from "lucide-react-native";
import React, { useCallback } from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Text } from "@/shared/components/typography";
import { typography } from "@/theme/typography";

const ACCENT = "#38BDF8";

export interface GoalOption {
  id: FitnessGoal;
  label: string;
  icon: (color: string) => React.ReactNode;
}

export interface GoalCardItemProps {
  opt: GoalOption;
  isSelected: boolean;
  cardWidth: number;
  cardHeight: number;
  onSelect: (goal: FitnessGoal) => void;
}

export const GoalCardItem = React.memo(function GoalCardItem({
  opt,
  isSelected,
  cardWidth,
  cardHeight,
  onSelect,
}: GoalCardItemProps) {
  const handlePress = useCallback(() => {
    onSelect(opt.id);
  }, [onSelect, opt.id]);

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={opt.label.replace("\n", " ")}
      accessibilityState={{ selected: isSelected }}
      onPress={handlePress}
      activeOpacity={0.85}
    >
      <View
        style={[
          styles.card,
          { width: cardWidth, height: cardHeight },
          isSelected && styles.cardSelected,
        ]}
      >
        {isSelected ? (
          <LinearGradient
            colors={["rgba(56, 189, 248, 0.20)", "rgba(56, 189, 248, 0.02)"]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
        ) : null}

        <View style={[styles.check, isSelected && styles.checkSelected]}>
          {isSelected ? (
            <Check size={11} color="#04121C" strokeWidth={3.2} />
          ) : null}
        </View>

        {isSelected ? (
          <LinearGradient
            colors={["#38BDF8", "#0EA5E9", "#0284C7"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.iconCircle}
          >
            {opt.icon("#FFFFFF")}
          </LinearGradient>
        ) : (
          <View style={[styles.iconCircle, styles.iconCircleIdle]}>
            {opt.icon("#7DD3FC")}
          </View>
        )}

        <Text
          style={[styles.label, isSelected && styles.labelSelected]}
          numberOfLines={2}
        >
          {opt.label}
        </Text>
      </View>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: "rgba(148, 163, 184, 0.12)",
    backgroundColor: "#111A25",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
    overflow: "hidden",
  },
  cardSelected: {
    borderColor: ACCENT,
  },
  check: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "rgba(148, 163, 184, 0.28)",
    alignItems: "center",
    justifyContent: "center",
  },
  checkSelected: {
    borderColor: ACCENT,
    backgroundColor: ACCENT,
  },
  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  iconCircleIdle: {
    backgroundColor: "rgba(56, 189, 248, 0.10)",
    borderWidth: 1,
    borderColor: "rgba(56, 189, 248, 0.16)",
  },
  label: {
    ...typography.buttonSmall,
    letterSpacing: 1,
    color: "#CBD5E1",
    textAlign: "center",
  },
  labelSelected: {
    color: "#FFFFFF",
  },
});
