import { LeaderboardEntry } from "@/shared/types/progress";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Crosshair } from "lucide-react-native";
import React from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Defs, RadialGradient, Rect, Stop } from "react-native-svg";
import { Text } from "@/shared/components/typography";
import { typography } from "@/theme/typography";
import { RANK_MINT, RANK_TEAL, RankNeighbour, RankRaceBar } from "./RankRaceBar";

const SURFACE_WASH = [
  "rgba(45,212,191,0.10)",
  "rgba(56,189,248,0.06)",
  "rgba(255,255,255,0.02)",
] as const;
const RING = ["#99F6E4", "#2DD4BF", "#38BDF8"] as const;
const MEDAL = 64;
const MEDAL_FILL = ["#123534", "#0C1B24", "#0A121C"] as const;

const toNeighbour = (e?: LeaderboardEntry): RankNeighbour | undefined =>
  e && { rank: e.rank, score: e.score, name: e.fullName, avatarUrl: e.avatarUrl };

/**
 * "Your position" card: identity on the left, a framed rank medallion on the
 * right, and a race panel showing your lead over the athlete below and the
 * gap to the athlete above.
 */
export function StandingCard({
  entry,
  entries = [],
  scoreUnit,
  boardLabel,
}: {
  entry?: LeaderboardEntry;
  entries?: LeaderboardEntry[];
  /** Kept for API compatibility. */
  scoreLabel?: string;
  scoreUnit: string;
  /** Which board this card describes, e.g. "GYM". */
  boardLabel?: string;
}) {
  // Neighbours by score: the next rank to chase and the athlete chasing you.
  const above = entry
    ? entries.filter((e) => e.score > entry.score).sort((a, b) => a.score - b.score)[0]
    : undefined;
  const below = entry
    ? entries.filter((e) => e.score < entry.score).sort((a, b) => b.score - a.score)[0]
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
      {/* Soft teal light behind the rank medallion */}
      <Svg style={styles.glow} width={220} height={220} pointerEvents="none">
        <Defs>
          <RadialGradient id="rankGlow" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={RANK_TEAL} stopOpacity="0.22" />
            <Stop offset="1" stopColor={RANK_TEAL} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect width="220" height="220" fill="url(#rankGlow)" />
      </Svg>

      {entry ? (
        <>
          <View style={styles.top}>
            <LinearGradient
              colors={RING}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.avatarRing}
            >
              <Image cachePolicy="memory-disk" source={{ uri: entry.avatarUrl }} style={styles.avatar} />
            </LinearGradient>

            <View style={styles.identity}>
              <View style={styles.kickerRow}>
                <Text style={styles.kicker}>YOUR POSITION</Text>
                {boardLabel ? (
                  <View style={styles.boardChip}>
                    <Text style={styles.boardText}>{boardLabel}</Text>
                  </View>
                ) : null}
              </View>
              <Text style={styles.name} numberOfLines={1}>
                {entry.fullName}
              </Text>
              <Text style={styles.score}>
                {entry.score.toLocaleString()}
                <Text style={styles.scoreUnit}> {scoreUnit}</Text>
              </Text>
            </View>

            {/* Rank medallion */}
            <LinearGradient
              colors={RING}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.medalRing}
            >
              <LinearGradient
                colors={MEDAL_FILL}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={styles.medal}
              >
                <Text style={styles.rankLabel}>RANK</Text>
                <Text
                  style={styles.rank}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.5}
                  accessibilityLabel={`Rank ${entry.rank}`}
                >
                  {entry.rank}
                </Text>
              </LinearGradient>
            </LinearGradient>
          </View>

          {/* Race panel */}
          <View style={styles.panel}>
            <View style={styles.statsRow}>
              <View style={styles.stat}>
                <Text style={styles.statLabel}>LEAD</Text>
                <Text style={[styles.statValue, !below && styles.statValueMuted]}>
                  {below ? (
                    <>
                      +{lead.toLocaleString()}
                      <Text style={styles.statUnit}> {scoreUnit}</Text>
                    </>
                  ) : (
                    "—"
                  )}
                </Text>
              </View>
              <View style={styles.statDivider} />
              <View style={[styles.stat, styles.statRight]}>
                <Text style={styles.statLabel}>TO NEXT RANK</Text>
                <Text style={[styles.statValue, styles.statValueAccent]}>
                  {above ? (
                    <>
                      {gap.toLocaleString()}
                      <Text style={styles.statUnitAccent}> {scoreUnit}</Text>
                    </>
                  ) : (
                    "TOP SPOT"
                  )}
                </Text>
              </View>
            </View>

            <RankRaceBar
              rank={entry.rank}
              score={entry.score}
              above={toNeighbour(above)}
              below={toNeighbour(below)}
              unit={scoreUnit}
            />
          </View>
        </>
      ) : (
        <View style={styles.top}>
          <View style={styles.crosshair}>
            <Crosshair size={22} color={RANK_TEAL} />
          </View>
          <View style={styles.identity}>
            <View style={styles.kickerRow}>
              <Text style={styles.kicker}>YOUR POSITION</Text>
              {boardLabel ? (
                <View style={styles.boardChip}>
                  <Text style={styles.boardText}>{boardLabel}</Text>
                </View>
              ) : null}
            </View>
            <Text style={styles.name}>Not ranked yet</Text>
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
    borderColor: "rgba(45,212,191,0.22)",
    padding: 16,
    gap: 16,
    marginBottom: 18,
    overflow: "hidden",
  },
  glow: { position: "absolute", top: -90, right: -80 },

  top: { flexDirection: "row", alignItems: "center" },
  avatarRing: {
    width: 56,
    height: 56,
    borderRadius: 20,
    padding: 2,
    marginRight: 12,
  },
  avatar: {
    flex: 1,
    borderRadius: 18,
    backgroundColor: "#0D141E",
  },
  identity: { flex: 1, minWidth: 0, gap: 2 },
  kickerRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  kicker: {
    ...typography.overline,
    color: RANK_MINT,
  },
  boardChip: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 999,
    backgroundColor: "rgba(56,189,248,0.12)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.26)",
  },
  boardText: {
    ...typography.microTag,
    color: "#7DD3FC",
    letterSpacing: 0.8,
  },
  name: {
    ...typography.cardTitle,
    color: "#F8FAFC",
  },
  score: {
    ...typography.bodySmall,
    fontWeight: "700",
    color: "#CBD5E1",
    fontVariant: ["tabular-nums"],
  },
  scoreUnit: {
    ...typography.badge,
    color: "#64748B",
  },

  medalRing: {
    width: MEDAL,
    height: MEDAL,
    borderRadius: 20,
    padding: 1.5,
    marginLeft: 10,
  },
  medal: {
    flex: 1,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
    overflow: "hidden",
  },
  rankLabel: {
    ...typography.microTag,
    color: RANK_MINT,
    letterSpacing: 1.4,
  },
  rank: {
    ...typography.metricLarge,
    color: "#FFFFFF",
    fontVariant: ["tabular-nums"],
    textAlign: "center",
    includeFontPadding: false,
  },

  panel: {
    borderRadius: 18,
    padding: 12,
    gap: 12,
    backgroundColor: "rgba(5,10,18,0.45)",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.10)",
  },
  statsRow: { flexDirection: "row", alignItems: "center" },
  stat: { flex: 1, gap: 2 },
  statRight: { alignItems: "flex-end" },
  statDivider: {
    width: 1,
    height: 26,
    backgroundColor: "rgba(255,255,255,0.08)",
    marginHorizontal: 12,
  },
  statLabel: {
    ...typography.overline,
    color: "#64748B",
  },
  statValue: {
    ...typography.cardTitle,
    fontSize: 16,
    lineHeight: 20,
    color: "#E2E8F0",
    fontVariant: ["tabular-nums"],
  },
  statValueMuted: { color: "#475569" },
  statValueAccent: { color: RANK_MINT },
  statUnit: {
    ...typography.badge,
    color: "#64748B",
  },
  statUnitAccent: {
    ...typography.badge,
    color: "#5EEAD4",
  },

  crosshair: {
    width: 56,
    height: 56,
    borderRadius: 20,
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
