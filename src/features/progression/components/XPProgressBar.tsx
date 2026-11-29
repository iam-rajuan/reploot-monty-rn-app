import React from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "@/shared/components/typography";
import { LevelXpBar } from "./LevelXpBar";

interface Props { currentXp: number; thresholdXp: number; lifetimeXp?: number; compact?: boolean; }

export function XPProgressBar({ currentXp, thresholdXp, lifetimeXp }: Props) {
  const progress = thresholdXp > 0 ? Math.min((currentXp / thresholdXp) * 100, 100) : 0;
  return <View style={styles.container}>
    <LevelXpBar percent={progress} />
    <View style={styles.values}><Text style={styles.current}>{currentXp.toLocaleString()} <Text style={styles.muted}>/ {thresholdXp.toLocaleString()} XP</Text></Text>{lifetimeXp !== undefined && <Text style={styles.lifetime}>{lifetimeXp.toLocaleString()} LIFETIME XP</Text>}</View>
  </View>;
}

const styles = StyleSheet.create({
  container: { width: "100%" },
  values: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 9 }, current: { color: "#FFFFFF", fontSize: 11, fontWeight: "700" }, muted: { color: "#94A3B8", fontWeight: "700" }, lifetime: { color: "#64748B", fontSize: 9, fontWeight: "700", letterSpacing: 0.5 },
});
