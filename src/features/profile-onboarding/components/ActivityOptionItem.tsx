import { ActivityLevel } from "@/shared/types/user";
import { Check } from "lucide-react-native";
import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Text } from "@/shared/components/typography";
import { typography } from "@/theme/typography";

export interface ActivityOptionItemProps {
  id: ActivityLevel;
  title: string;
  subtitle: string;
  /** 1–3: how many intensity bars light up. */
  intensity?: number;
  isSelected: boolean;
  onSelect: (id: ActivityLevel) => void;
}

const BAR_HEIGHTS = [8, 13, 18];

export const ActivityOptionItem = React.memo(
  ({
    id,
    title,
    subtitle,
    intensity = 1,
    isSelected,
    onSelect,
  }: ActivityOptionItemProps) => {
    return (
      <TouchableOpacity
        accessibilityRole="radio"
        accessibilityState={{ selected: isSelected }}
        activeOpacity={0.85}
        hitSlop={4}
        onPress={() => onSelect(id)}
      >
        <View style={[styles.row, isSelected && styles.rowSelected]}>
          <View style={[styles.meter, isSelected && styles.meterSelected]}>
            {BAR_HEIGHTS.map((h, i) => (
              <View
                key={h}
                style={[
                  styles.bar,
                  { height: h },
                  i < intensity &&
                    (isSelected ? styles.barOnSelected : styles.barOn),
                ]}
              />
            ))}
          </View>

          <View style={styles.info}>
            <Text style={[styles.title, isSelected && styles.titleActive]}>
              {title}
            </Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>

          <View style={[styles.radio, isSelected && styles.radioSelected]}>
            {isSelected ? (
              <Check size={11} color="#04121C" strokeWidth={3.4} />
            ) : null}
          </View>
        </View>
      </TouchableOpacity>
    );
  },
);

const styles = StyleSheet.create({
  row: {
    width: "100%",
    minHeight: 56,
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 9,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.1)",
    backgroundColor: "#0D1520",
  },
  rowSelected: {
    borderColor: "rgba(56, 189, 248, 0.55)",
    backgroundColor: "rgba(56, 189, 248, 0.09)",
  },
  meter: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "rgba(148, 163, 184, 0.07)",
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "center",
    gap: 3,
    paddingBottom: 9,
    marginRight: 12,
  },
  meterSelected: {
    backgroundColor: "rgba(56, 189, 248, 0.14)",
  },
  bar: {
    width: 4,
    borderRadius: 2,
    backgroundColor: "rgba(148, 163, 184, 0.22)",
  },
  barOn: {
    backgroundColor: "#7B8CA3",
  },
  barOnSelected: {
    backgroundColor: "#38BDF8",
  },
  info: {
    flex: 1,
  },
  title: {
    ...typography.cardTitle,
    fontSize: 14,
    lineHeight: 18,
    color: "#B8C2D1",
    includeFontPadding: false,
  },
  titleActive: {
    color: "#FFFFFF",
  },
  subtitle: {
    ...typography.caption,
    color: "#64748B",
    marginTop: 2,
    includeFontPadding: false,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "rgba(148, 163, 184, 0.35)",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 10,
  },
  radioSelected: {
    borderColor: "#38BDF8",
    backgroundColor: "#38BDF8",
  },
});
