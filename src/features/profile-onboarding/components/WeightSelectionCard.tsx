import { Scale } from "lucide-react-native";
import React from "react";
import { View } from "react-native";
import { Text } from "@/shared/components/typography";
import { UnitToggle } from "./UnitToggle";
import { VerticalWheelPicker } from "./VerticalWheelPicker";
import { measureCardStyles as styles } from "./measureCardStyles";

interface WeightSelectionCardProps {
  weightUnit: "kg" | "lbs";
  displayedWeight: number;
  onWeightUnitToggle: (unit: "kg" | "lbs") => void;
  onWeightChange: (val: number) => void;
}

const WEIGHT_UNITS = [
  { value: "kg" as const, label: "KG", a11y: "Switch to Kilograms" },
  { value: "lbs" as const, label: "LBS", a11y: "Switch to Pounds" },
];

export function WeightSelectionCard({
  weightUnit,
  displayedWeight,
  onWeightUnitToggle,
  onWeightChange,
}: WeightSelectionCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.titleGroup}>
          <View style={styles.iconChip}>
            <Scale size={15} color="#38BDF8" strokeWidth={2.1} />
          </View>
          <Text style={styles.headerTitle}>WEIGHT</Text>
        </View>
        <UnitToggle
          options={WEIGHT_UNITS}
          value={weightUnit}
          onChange={onWeightUnitToggle}
        />
      </View>
      <VerticalWheelPicker
        value={displayedWeight}
        onChange={onWeightChange}
        min={weightUnit === "kg" ? 35 : 77}
        max={weightUnit === "kg" ? 180 : 396}
        unit={weightUnit.toUpperCase()}
        itemHeight={38}
      />
    </View>
  );
}
