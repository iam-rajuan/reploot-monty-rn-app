import { Ruler } from "lucide-react-native";
import { View } from "react-native";
import { Text } from "@/shared/components/typography";
import { UnitToggle } from "./UnitToggle";
import { VerticalWheelPicker } from "./VerticalWheelPicker";
import { measureCardStyles as styles } from "./measureCardStyles";

interface HeightSelectionCardProps {
  heightUnit: "cm" | "inch";
  displayedHeight: number;
  onHeightUnitToggle: (unit: "cm" | "inch") => void;
  onHeightChange: (val: number) => void;
}

const HEIGHT_UNITS = [
  { value: "cm" as const, label: "CM", a11y: "Switch to Centimeters" },
  { value: "inch" as const, label: "INCH", a11y: "Switch to Inches" },
];

export function HeightSelectionCard({
  heightUnit,
  displayedHeight,
  onHeightUnitToggle,
  onHeightChange,
}: HeightSelectionCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.titleGroup}>
          <View style={styles.iconChip}>
            <Ruler size={15} color="#38BDF8" strokeWidth={2.1} />
          </View>
          <Text style={styles.headerTitle}>HEIGHT</Text>
        </View>
        <UnitToggle
          options={HEIGHT_UNITS}
          value={heightUnit}
          onChange={onHeightUnitToggle}
        />
      </View>
      <VerticalWheelPicker
        value={displayedHeight}
        onChange={onHeightChange}
        min={heightUnit === "cm" ? 120 : 48}
        max={heightUnit === "cm" ? 230 : 90}
        unit={heightUnit === "cm" ? "CM" : "IN"}
        itemHeight={38}
      />
    </View>
  );
}
