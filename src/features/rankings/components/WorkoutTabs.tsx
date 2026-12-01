import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { Dumbbell, House } from "lucide-react-native";
import React from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import { Text } from "@/shared/components/typography";
import { typography } from "@/theme/typography";

const ACTIVE_GRADIENT = ["#38BDF8", "#0EA5E9", "#0284C7"] as const;
const SHEEN = ["rgba(255,255,255,0.22)", "rgba(255,255,255,0)"] as const;

interface WorkoutTabsProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export function WorkoutTabs({ activeTab, setActiveTab }: WorkoutTabsProps) {
  const selectTab = (tab: string) => {
    if (tab === activeTab) return;
    if (Platform.OS !== "web") {
      Haptics.selectionAsync().catch(() => undefined);
    }
    setActiveTab(tab);
  };

  return (
    <View style={styles.container} accessibilityRole="tablist">
      <RankingTab
        label="GYM"
        active={activeTab === "gym"}
        Icon={Dumbbell}
        onPress={() => selectTab("gym")}
      />
      <RankingTab
        label="HOME"
        active={activeTab === "home"}
        Icon={House}
        onPress={() => selectTab("home")}
      />
    </View>
  );
}

function RankingTab({
  label,
  active,
  Icon,
  onPress,
}: {
  label: string;
  active: boolean;
  Icon: typeof Dumbbell;
  onPress: () => void;
}) {
  // The tab keeps the same children and style keys in both states; only
  // colours/opacity change. Mounting or unmounting the gradient layers when
  // the selection changed left the deselected tab blank on Android.
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      accessibilityLabel={`${label} ranking`}
      onPress={onPress}
      style={styles.pressable}
    >
      <View style={[styles.tab, active ? styles.tabActive : styles.tabIdle]}>
        <LinearGradient
          pointerEvents="none"
          colors={ACTIVE_GRADIENT}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[StyleSheet.absoluteFill, { opacity: active ? 1 : 0 }]}
        />
        <LinearGradient
          pointerEvents="none"
          colors={SHEEN}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={[styles.sheen, { opacity: active ? 1 : 0 }]}
        />
        <Icon size={15} color={active ? "#FFFFFF" : "#94A3B8"} strokeWidth={2.4} />
        <Text style={[styles.label, { color: active ? "#FFFFFF" : "#94A3B8" }]}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    height: 50,
    padding: 4,
    gap: 4,
    marginBottom: 20,
    borderRadius: 16,
    backgroundColor: "#111A25",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.18)",
  },
  pressable: { flex: 1, height: "100%" },
  tab: {
    flex: 1,
    height: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
  },
  tabActive: { borderColor: "rgba(255,255,255,0.18)" },
  tabIdle: { borderColor: "transparent" },
  sheen: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "55%",
  },
  label: {
    ...typography.buttonSmall,
    letterSpacing: 1,
  },
});

export default WorkoutTabs;
