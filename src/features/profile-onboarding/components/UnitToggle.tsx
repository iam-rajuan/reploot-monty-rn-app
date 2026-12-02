import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Text } from "@/shared/components/typography";
import { typography } from "@/theme/typography";

interface UnitToggleProps<T extends string> {
  options: { value: T; label: string; a11y: string }[];
  value: T;
  onChange: (value: T) => void;
}

/** Compact two-option segmented control used by the height and weight cards. */
export function UnitToggle<T extends string>({
  options,
  value,
  onChange,
}: UnitToggleProps<T>) {
  return (
    <View style={styles.track}>
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <TouchableOpacity
            key={opt.value}
            accessibilityRole="button"
            accessibilityLabel={opt.a11y}
            accessibilityState={{ selected: active }}
            activeOpacity={0.8}
            hitSlop={{ top: 10, bottom: 10, left: 6, right: 6 }}
            onPress={() => onChange(opt.value)}
          >
            <View style={styles.option}>
              {active ? (
                <LinearGradient
                  colors={["#38BDF8", "#0EA5E9"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={StyleSheet.absoluteFill}
                />
              ) : null}
              <Text style={[styles.label, active && styles.labelActive]}>
                {opt.label}
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: "row",
    padding: 3,
    borderRadius: 12,
    backgroundColor: "rgba(148, 163, 184, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.1)",
  },
  option: {
    minWidth: 44,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  label: {
    ...typography.badge,
    color: "#7B8CA3",
    includeFontPadding: false,
  },
  labelActive: {
    color: "#04121C",
  },
});
