import { LeaderboardEntry } from "@/shared/types/progress";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Crosshair, Trophy } from "lucide-react-native";
import React from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "@/shared/components/typography";
import { typography } from "@/theme/typography";
import { RANK_MINT, RANK_TEAL, RankRaceBar } from "./RankRaceBar";

const SURFACE_WASH = [
  "rgba(56,189,248,0.12)",
  "rgba(139,92,246,0.07)",
  "rgba(255,255,255,0.02)",
] as const;

/**
 * "Your position" card: header, centred rank hero with the athlete's name
 * pill, and an inset "next rank" panel driven by the ranking XP bar.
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
  // Nearest athlete with a higher score: the next rank to chase.
  const above = entry
    ? entries
        .filter((e) => e.score > entry.score)
        .sort((a, b) => a.score - b.score)[0]
    : undefined;
  const gap = above && entry ? above.score - entry.score : 0;

  return (
    <View style={styles.card}>
      <LinearGradient
        colors={SURFACE_WASH}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.iconChip}>
            <Trophy size={14} color="#38BDF8" strokeWidth={2.4} />
          </View>
          <Text style={styles.sectionLabel}>YOUR POSITION</Text>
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
          <View style={styles.hero}>
            <View style={styles.rankRow}>
              <Text style={styles.rankHash}>#</Text>
              <Text style={styles.rank}>{entry.rank}</Text>
              <Text style={styles.rankLabel}>RANK</Text>
            </View>
            <View style={styles.namePill}>
              <Image source={{ uri: entry.avatarUrl }} style={styles.avatar} />
              <Text style={styles.name} numberOfLines={1}>
                {entry.fullName}
              </Text>
            </View>
          </View>

          {/* Score + next rank */}
          <View style={styles.panel}>
            <View style={styles.panelRow}>
              <View style={styles.panelCol}>
                <Text style={styles.panelLabel}>{scoreLabel.toUpperCase()}</Text>
                <Text style={styles.score}>
                  {entry.score.toLocaleString()}
                  <Text style={styles.scoreUnit}> {scoreUnit}</Text>
                </Text>
              </View>
              <View style={[styles.panelCol, styles.panelColRight]}>
                <Text style={styles.panelLabel}>NEXT RANK</Text>
                <Text style={styles.target} numberOfLines={1}>
                  {above ? (
                    <>
                      {gap.toLocaleString()}
                      <Text style={styles.targetUnit}> {scoreUnit} TO GO</Text>
                    </>
                  ) : (
                    "TOP OF THE BOARD"
                  )}
                </Text>
              </View>
            </View>

            <RankRaceBar
              rank={entry.rank}
              score={entry.score}
              targetRank={above?.rank}
              targetScore={above?.score}
              unit={scoreUnit}
            />
          </View>
        </>
      ) : (
        <View style={styles.unrankedRow}>
          <View style={styles.crosshair}>
            <Crosshair size={22} color="#38BDF8" />
          </View>
          <View style={styles.identity}>
            <Text style={styles.unrankedTitle}>NOT RANKED YET</Text>
            <Text style={styles.unrankedCopy}>
              Complete an eligible challenge to enter.
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#111A25",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.18)",
    padding: 20,
    marginBottom: 16,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  iconChip: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(56,189,248,0.10)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.22)",
  },
  sectionLabel: {
    ...typography.sectionTitle,
    color: "#E5EEF8",
  },
  youPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "rgba(45,212,191,0.12)",
    borderWidth: 1,
    borderColor: "rgba(45,212,191,0.26)",
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: RANK_TEAL,
  },
  youPillText: {
    ...typography.badge,
    color: RANK_MINT,
  },

  hero: { alignItems: "center", marginTop: 14, marginBottom: 18 },
  rankRow: { flexDirection: "row", alignItems: "baseline" },
  rankHash: {
    ...typography.metric,
    color: "#64748B",
    marginRight: 2,
  },
  rank: {
    ...typography.metricHero,
    color: "#FFFFFF",
    fontVariant: ["tabular-nums"],
    textShadowColor: "rgba(45,212,191,0.35)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 14,
  },
  rankLabel: {
    ...typography.overline,
    color: "#94A3B8",
    marginLeft: 8,
  },
  namePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    maxWidth: "80%",
    marginTop: 8,
    paddingLeft: 4,
    paddingRight: 14,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.16)",
  },
  avatar: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "rgba(34,211,238,0.55)",
    backgroundColor: "#0D141E",
  },
  name: {
    ...typography.bodySmall,
    fontWeight: "700",
    color: "#F8FAFC",
    flexShrink: 1,
  },

  panel: {
    borderRadius: 18,
    padding: 14,
    gap: 12,
    backgroundColor: "rgba(255,255,255,0.03)",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.10)",
  },
  panelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  panelCol: { flexShrink: 1, gap: 3 },
  panelColRight: { alignItems: "flex-end" },
  panelLabel: {
    ...typography.overline,
    color: "#64748B",
  },
  score: {
    ...typography.metric,
    fontSize: 18,
    lineHeight: 22,
    color: "#F8FAFC",
    fontVariant: ["tabular-nums"],
  },
  scoreUnit: {
    ...typography.metricUnit,
    color: "#94A3B8",
  },
  target: {
    ...typography.metric,
    fontSize: 18,
    lineHeight: 22,
    color: RANK_MINT,
    fontVariant: ["tabular-nums"],
  },
  targetUnit: {
    ...typography.metricUnit,
    color: "#5EEAD4",
  },

  identity: { flex: 1, minWidth: 0 },
  unrankedRow: { flexDirection: "row", alignItems: "center", marginTop: 16 },
  crosshair: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(56,189,248,0.10)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.22)",
    marginRight: 12,
  },
  unrankedTitle: {
    ...typography.cardTitle,
    color: "#FFFFFF",
  },
  unrankedCopy: {
    ...typography.caption,
    color: "#94A3B8",
    marginTop: 3,
  },
});

export default StandingCard;
