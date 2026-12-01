import { LeaderboardEntry } from "@/shared/types/progress";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Crosshair, Sparkles } from "lucide-react-native";
import React from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "@/shared/components/typography";

/**
 * "Your position" card. Layout: header row with a pill, a centred rank hero,
 * a name pill, then an inset score panel with progress toward the next rank.
 */
export function StandingCard({
  entry,
  entries = [],
  scoreLabel = "Score",
  scoreUnit,
}: {
  entry?: LeaderboardEntry;
  entries?: LeaderboardEntry[];
  scoreLabel?: string;
  scoreUnit: string;
}) {
  // Closest athlete ranked above the user (for "next rank" progress).
  const above = entry
    ? entries
        .filter((e) => e.score > entry.score)
        .sort((a, b) => a.score - b.score)[0]
    : undefined;
  const gap = above && entry ? above.score - entry.score : 0;
  const progress = above && entry ? Math.min(1, entry.score / above.score) : 1;

  return (
    <LinearGradient
      colors={[
        "rgba(68,234,195,0.15)",
        "rgba(79,172,254,0.08)",
        "rgba(18,22,36,0.92)",
      ]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.card}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.iconBadge}>
            <Sparkles size={14} color="#38EDD8" />
          </View>
          <Text style={styles.eyebrow}>YOUR POSITION</Text>
        </View>
        {entry ? (
          <View style={styles.youPill}>
            <View style={styles.liveDot} />
            <Text style={styles.youPillText}>YOU</Text>
          </View>
        ) : null}
      </View>

      {entry ? (
        <>
          {/* Rank hero */}
          <View style={styles.rankContent}>
            <View style={styles.rankRow}>
              <Text style={styles.rank}>#{entry.rank}</Text>
              <Text style={styles.rankLabel}>RANK</Text>
            </View>
            <View style={styles.namePill}>
              <Image source={{ uri: entry.avatarUrl }} style={styles.avatar} />
              <Text style={styles.name} numberOfLines={1}>
                {entry.fullName}
              </Text>
            </View>
          </View>

          {/* Score panel */}
          <View style={styles.panel}>
            <View style={styles.panelRow}>
              <View>
                <Text style={styles.panelLabel}>{scoreLabel.toUpperCase()}</Text>
                <Text style={styles.score}>
                  {entry.score.toLocaleString()} {scoreUnit}
                </Text>
              </View>
              <View style={styles.panelRight}>
                <Text style={styles.panelLabel}>NEXT RANK</Text>
                <Text style={styles.panelTarget}>
                  {above
                    ? `${gap.toLocaleString()} ${scoreUnit} TO #${above.rank}`
                    : "TOP OF THE BOARD"}
                </Text>
              </View>
            </View>
            <View style={styles.track}>
              <LinearGradient
                colors={["#38EDD8", "#4FACFE"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.fill, { width: `${Math.max(4, progress * 100)}%` }]}
              />
            </View>
          </View>
        </>
      ) : (
        <View style={styles.unrankedRow}>
          <View style={styles.crosshair}>
            <Crosshair size={22} color="#38EDD8" />
          </View>
          <View style={styles.identity}>
            <Text style={styles.unrankedTitle}>NOT RANKED YET</Text>
            <Text style={styles.unrankedCopy}>
              Complete an eligible challenge to enter.
            </Text>
          </View>
        </View>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(56,237,216,0.24)",
    padding: 20,
    marginBottom: 20,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  headerLeft: { flexDirection: "row", alignItems: "center" },
  iconBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(56,237,216,0.1)",
    borderWidth: 1,
    borderColor: "rgba(56,237,216,0.22)",
    marginRight: 8,
  },
  eyebrow: {
    color: "#A7F3E8",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.2,
  },
  youPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: "rgba(56,237,216,0.12)",
    borderWidth: 1,
    borderColor: "rgba(56,237,216,0.3)",
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#38EDD8",
    marginRight: 5,
  },
  youPillText: {
    color: "#38EDD8",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  rankContent: { alignItems: "center", marginBottom: 16 },
  rankRow: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: 8,
  },
  rank: {
    color: "#FFFFFF",
    fontSize: 48,
    lineHeight: 54,
    fontWeight: "800",
  },
  rankLabel: {
    color: "#64748B",
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 1,
    marginLeft: 10,
  },
  namePill: {
    flexDirection: "row",
    alignItems: "center",
    maxWidth: "80%",
    paddingLeft: 4,
    paddingRight: 12,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "rgba(56,237,216,0.08)",
    borderWidth: 1,
    borderColor: "rgba(56,237,216,0.25)",
  },
  avatar: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: "rgba(56,237,216,0.55)",
    backgroundColor: "#161B26",
    marginRight: 7,
  },
  name: {
    flexShrink: 1,
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
  panel: {
    borderRadius: 16,
    padding: 14,
    backgroundColor: "rgba(8,13,24,0.55)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
  },
  panelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  panelRight: { alignItems: "flex-end", flexShrink: 1, marginLeft: 10 },
  panelLabel: {
    color: "#64748B",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 3,
  },
  score: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },
  panelTarget: {
    color: "#38EDD8",
    fontSize: 11,
    fontWeight: "800",
  },
  track: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  fill: { height: "100%", borderRadius: 3 },
  identity: { flex: 1, minWidth: 0 },
  unrankedRow: { flexDirection: "row", alignItems: "center" },
  crosshair: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(56,237,216,0.1)",
    marginRight: 12,
  },
  unrankedTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    lineHeight: 20,
    fontWeight: "800",
  },
  unrankedCopy: {
    color: "#94A3B8",
    fontSize: 11,
    lineHeight: 16,
    marginTop: 3,
  },
});

export default StandingCard;
