import { LeaderboardEntry } from "@/shared/types/progress";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Crosshair } from "lucide-react-native";
import React from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "@/shared/components/typography";
import { typography } from "@/theme/typography";
import { RANK_MINT, RANK_TEAL, RankRaceBar } from "./RankRaceBar";

const SURFACE_WASH = [
  "rgba(45,212,191,0.12)",
  "rgba(56,189,248,0.07)",
  "rgba(255,255,255,0.02)",
] as const;
const AVATAR_RING = ["#99F6E4", "#2DD4BF", "#38BDF8"] as const;

/**
 * Compact "your position" card: one identity row (avatar, name, rank) and a
 * slim next-rank panel with the ranking XP bar.
 */
export function StandingCard({
  entry,
  entries = [],
  scoreUnit,
}: {
  entry?: LeaderboardEntry;
  entries?: LeaderboardEntry[];
  /** Kept for API compatibility; the bar labels carry the score. */
  scoreLabel?: string;
  scoreUnit: string;
}) {
  // Neighbours by score: the next rank to chase and the athlete chasing you.
  const above = entry
    ? entries
        .filter((e) => e.score > entry.score)
        .sort((a, b) => a.score - b.score)[0]
    : undefined;
  const below = entry
    ? entries
        .filter((e) => e.score < entry.score)
        .sort((a, b) => b.score - a.score)[0]
    : undefined;
  const gap = above && entry ? above.score - entry.score : 0;
  const lead = below && entry ? entry.score - below.score : 0;

  return (
    <View style={styles.card}>
      <LinearGradient
        colors={SURFACE_WASH}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      {entry ? (
        <>
          {/* Identity + rank */}
          <View style={styles.identityRow}>
            <LinearGradient
              colors={AVATAR_RING}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.avatarRing}
            >
              <Image source={{ uri: entry.avatarUrl }} style={styles.avatar} />
            </LinearGradient>

            <View style={styles.identity}>
              <Text style={styles.kicker}>YOUR POSITION</Text>
              <Text style={styles.name} numberOfLines={1}>
                {entry.fullName}
              </Text>
            </View>

            <View style={styles.rankBlock}>
              <Text style={styles.rank}>
                <Text style={styles.rankHash}>#</Text>
                {entry.rank}
              </Text>
              <Text style={styles.rankLabel}>RANK</Text>
            </View>
          </View>

          {/* Next rank */}
          <View style={styles.panel}>
            <View style={styles.panelRow}>
              <View style={styles.stat}>
                <Text style={styles.panelLabel}>LEAD</Text>
                <Text style={styles.leadValue} numberOfLines={1}>
                  {below ? (
                    <>
                      +{lead.toLocaleString()}
                      <Text style={styles.leadUnit}> {scoreUnit}</Text>
                    </>
                  ) : (
                    "—"
                  )}
                </Text>
              </View>
              <View style={[styles.stat, styles.statRight]}>
                <Text style={styles.panelLabel}>NEXT RANK</Text>
                <Text style={styles.panelValue} numberOfLines={1}>
                  {above ? (
                    <>
                      {gap.toLocaleString()}
                      <Text style={styles.panelUnit}> {scoreUnit} TO GO</Text>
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
              above={above && { rank: above.rank, score: above.score }}
              below={below && { rank: below.rank, score: below.score }}
              unit={scoreUnit}
            />
          </View>
        </>
      ) : (
        <View style={styles.unrankedRow}>
          <View style={styles.crosshair}>
            <Crosshair size={20} color={RANK_TEAL} />
          </View>
          <View style={styles.identity}>
            <Text style={styles.kicker}>YOUR POSITION</Text>
            <Text style={styles.name}>NOT RANKED YET</Text>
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
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(45,212,191,0.22)",
    padding: 16,
    gap: 14,
    marginBottom: 18,
    overflow: "hidden",
  },

  identityRow: { flexDirection: "row", alignItems: "center" },
  avatarRing: {
    width: 52,
    height: 52,
    borderRadius: 18,
    padding: 2,
    marginRight: 12,
  },
  avatar: {
    flex: 1,
    borderRadius: 16,
    backgroundColor: "#0D141E",
  },
  identity: { flex: 1, minWidth: 0, gap: 2 },
  kicker: {
    ...typography.overline,
    color: RANK_MINT,
  },
  name: {
    ...typography.cardTitle,
    color: "#F8FAFC",
  },
  rankBlock: { alignItems: "flex-end", marginLeft: 10 },
  rank: {
    ...typography.metricLarge,
    color: "#FFFFFF",
    fontVariant: ["tabular-nums"],
    textShadowColor: "rgba(45,212,191,0.45)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
  },
  rankHash: {
    ...typography.metric,
    color: RANK_TEAL,
  },
  rankLabel: {
    ...typography.overline,
    color: "#64748B",
    marginTop: -4,
  },

  panel: {
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 10,
    gap: 6,
    backgroundColor: "rgba(5,10,18,0.45)",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.10)",
  },
  panelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 2,
  },
  stat: { flexShrink: 1, gap: 1 },
  statRight: { alignItems: "flex-end" },
  leadValue: {
    ...typography.cardTitle,
    fontSize: 14,
    lineHeight: 18,
    color: "#CBD5E1",
    fontVariant: ["tabular-nums"],
  },
  leadUnit: {
    ...typography.badge,
    color: "#64748B",
  },
  panelLabel: {
    ...typography.overline,
    color: "#94A3B8",
  },
  panelValue: {
    ...typography.cardTitle,
    fontSize: 14,
    lineHeight: 18,
    color: RANK_MINT,
    fontVariant: ["tabular-nums"],
    flexShrink: 1,
  },
  panelUnit: {
    ...typography.badge,
    color: "#5EEAD4",
  },

  unrankedRow: { flexDirection: "row", alignItems: "center" },
  crosshair: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(45,212,191,0.10)",
    borderWidth: 1,
    borderColor: "rgba(45,212,191,0.24)",
    marginRight: 12,
  },
  unrankedCopy: {
    ...typography.caption,
    color: "#94A3B8",
  },
});

export default StandingCard;
