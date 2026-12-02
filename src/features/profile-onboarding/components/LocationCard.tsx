import { LinearGradient } from "expo-linear-gradient";
import { Check } from "lucide-react-native";
import React from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "@/shared/components/typography";
import { typography } from "@/theme/typography";

const ACCENT = "#38BDF8";

export interface LocationCardProps {
  isSelected: boolean;
  /** Renders the icon in the given colour. */
  icon: (color: string) => React.ReactNode;
  title: string;
  subtitle: string;
}

export const LocationCard = ({
  isSelected,
  icon,
  title,
  subtitle,
}: LocationCardProps) => {
  return (
    <View style={[styles.card, isSelected && styles.cardSelected]}>
      {isSelected ? (
        <LinearGradient
          colors={["rgba(56, 189, 248, 0.18)", "rgba(56, 189, 248, 0.02)"]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
      ) : null}

      {isSelected ? (
        <LinearGradient
          colors={["#38BDF8", "#0EA5E9", "#0284C7"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.iconBox}
        >
          {icon("#FFFFFF")}
        </LinearGradient>
      ) : (
        <View style={[styles.iconBox, styles.iconBoxIdle]}>
          {icon("#7DD3FC")}
        </View>
      )}

      <View style={styles.textGroup}>
        <Text style={[styles.title, isSelected && styles.titleSelected]}>
          {title}
        </Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>

      <View style={[styles.radio, isSelected && styles.radioSelected]}>
        {isSelected ? (
          <Check size={12} color="#04121C" strokeWidth={3.2} />
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    width: "100%",
    height: 84,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: "rgba(148, 163, 184, 0.12)",
    backgroundColor: "#111A25",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    overflow: "hidden",
  },
  cardSelected: {
    borderColor: ACCENT,
  },
  iconBox: {
    width: 54,
    height: 54,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  iconBoxIdle: {
    backgroundColor: "rgba(56, 189, 248, 0.10)",
    borderWidth: 1,
    borderColor: "rgba(56, 189, 248, 0.16)",
  },
  textGroup: {
    flex: 1,
  },
  title: {
    ...typography.cardTitle,
    letterSpacing: 0.8,
    color: "#CBD5E1",
  },
  titleSelected: {
    color: "#FFFFFF",
  },
  subtitle: {
    ...typography.bodySmall,
    color: "#7B8CA3",
    marginTop: 2,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: "rgba(148, 163, 184, 0.3)",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 10,
  },
  radioSelected: {
    borderColor: ACCENT,
    backgroundColor: ACCENT,
  },
});
