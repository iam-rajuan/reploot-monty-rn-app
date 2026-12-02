import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { Check } from "lucide-react-native";
import React from "react";
import {
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { Text } from "@/shared/components/typography";
import { typography } from "@/theme/typography";
import Svg, { Path } from "react-native-svg";
import { useProfileSetupStore } from "../store/profileSetupStore";

type Gender = "male" | "female";

const TONES: Record<
  Gender,
  { solid: string; soft: string; tint: string; wash: [string, string]; onSolid: string }
> = {
  male: {
    solid: "#38BDF8",
    soft: "rgba(56, 189, 248, 0.14)",
    tint: "rgba(56, 189, 248, 0.5)",
    wash: ["rgba(56, 189, 248, 0.18)", "rgba(56, 189, 248, 0.03)"],
    onSolid: "#04121C",
  },
  female: {
    solid: "#F472B6",
    soft: "rgba(244, 114, 182, 0.14)",
    tint: "rgba(244, 114, 182, 0.5)",
    wash: ["rgba(244, 114, 182, 0.18)", "rgba(244, 114, 182, 0.03)"],
    onSolid: "#2A0718",
  },
};

const MaleGlyph = ({ color }: { color: string }) => (
  <Svg width="22" height="22" viewBox="0 0 32 32" fill="none">
    <Path
      d="M32 0V12H28V6.85L20.05 14.75C20.6833 15.6833 21.1667 16.675 21.5 17.725C21.8333 18.775 22 19.8667 22 21C22 24.0667 20.9333 26.6667 18.8 28.8C16.6667 30.9333 14.0667 32 11 32C7.93333 32 5.33333 30.9333 3.2 28.8C1.06667 26.6667 0 24.0667 0 21C0 17.9333 1.06667 15.3333 3.2 13.2C5.33333 11.0667 7.93333 10 11 10C12.1 10 13.1833 10.1583 14.25 10.475C15.3167 10.7917 16.3 11.2833 17.2 11.95L25.15 4H20V0H32ZM11 14C9.06667 14 7.41667 14.6833 6.05 16.05C4.68333 17.4167 4 19.0667 4 21C4 22.9333 4.68333 24.5833 6.05 25.95C7.41667 27.3167 9.06667 28 11 28C12.9333 28 14.5833 27.3167 15.95 25.95C17.3167 24.5833 18 22.9333 18 21C18 19.0667 17.3167 17.4167 15.95 16.05C14.5833 14.6833 12.9333 14 11 14Z"
      fill={color}
    />
  </Svg>
);

const FemaleGlyph = ({ color }: { color: string }) => (
  <Svg width="16" height="25" viewBox="0 0 22 34" fill="none">
    <Path
      d="M9 34V30H5V26H9V21.8C6.36667 21.3333 4.20833 20.075 2.525 18.025C0.841667 15.975 0 13.6 0 10.9C0 7.86667 1.075 5.29167 3.225 3.175C5.375 1.05833 7.96667 0 11 0C14.0333 0 16.625 1.05833 18.775 3.175C20.925 5.29167 22 7.86667 22 10.9C22 13.6 21.1583 15.975 19.475 18.025C17.7917 20.075 15.6333 21.3333 13 21.8V26H17V30H13V34H9ZM11 18C12.9333 18 14.5833 17.3167 15.95 15.95C17.3167 14.5833 18 12.9333 18 11C18 9.06667 17.3167 7.41667 15.95 6.05C14.5833 4.68333 12.9333 4 11 4C9.06667 4 7.41667 4.68333 6.05 6.05C4.68333 7.41667 4 9.06667 4 11C4 12.9333 4.68333 14.5833 6.05 15.95C7.41667 17.3167 9.06667 18 11 18Z"
      fill={color}
    />
  </Svg>
);

export function GenderSelectionRow() {
  const { width } = useWindowDimensions();
  const cardWidth = Math.floor((width - 40 - 12) / 2);
  const { data, updateData } = useProfileSetupStore();

  const handleSelectGender = (gender: Gender) => {
    updateData({ gender });
    requestAnimationFrame(() => {
      try {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } catch {
        // ignore
      }
    });
  };

  const renderCard = (gender: Gender, label: string) => {
    const tone = TONES[gender];
    const selected = data.gender === gender;
    const Glyph = gender === "male" ? MaleGlyph : FemaleGlyph;

    return (
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={`Select ${label}`}
        accessibilityState={{ selected }}
        activeOpacity={0.85}
        onPress={() => handleSelectGender(gender)}
      >
        <View
          style={[
            styles.card,
            { width: cardWidth },
            selected && { borderColor: tone.solid },
          ]}
        >
          {selected ? (
            <LinearGradient
              colors={tone.wash}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            />
          ) : null}

          <View
            style={[
              styles.check,
              selected
                ? { backgroundColor: tone.solid, borderColor: tone.solid }
                : null,
            ]}
          >
            {selected ? (
              <Check size={11} color={tone.onSolid} strokeWidth={3.2} />
            ) : null}
          </View>

          <View
            style={[
              styles.glyphCircle,
              { backgroundColor: tone.soft, borderColor: selected ? tone.tint : "transparent" },
            ]}
          >
            <Glyph color={tone.solid} />
          </View>
          <Text style={[styles.label, selected && { color: "#FFFFFF" }]}>
            {label}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.row}>
      {renderCard("male", "MALE")}
      {renderCard("female", "FEMALE")}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  card: {
    height: 112,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: "rgba(148, 163, 184, 0.12)",
    backgroundColor: "#111A25",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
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
  glyphCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  label: {
    ...typography.button,
    letterSpacing: 1.2,
    color: "#CBD5E1",
  },
});
