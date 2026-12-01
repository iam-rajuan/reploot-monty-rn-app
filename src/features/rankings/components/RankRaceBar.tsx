import { LinearGradient } from "expo-linear-gradient";
import { Flag } from "lucide-react-native";
import React from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "@/shared/components/typography";
import { typography } from "@/theme/typography";

/**
 * Ranking XP bar ("rank race"). Deliberately different from the level-up
 * `LevelXpBar`: teal/mint fill, a position marker for the athlete and a flag
 * node for the score they are chasing, with both ends labelled.
 *
 * Use it only for ranking / leaderboard XP — never for level progress.
 */

export const RANK_TEAL = "#2DD4BF";
export const RANK_MINT = "#99F6E4";
const FILL = ["rgba(45,212,191,0.35)", RANK_TEAL, RANK_MINT] as const;
const TRACK_H = 6;
const KNOB = 14;
const FLAG_NODE = 22;

interface Props {
  /** Athlete's own rank and score. */
  rank: number;
  score: number;
  /** Rank/score being chased. Omit when the athlete is #1. */
  targetRank?: number;
  targetScore?: number;
  unit: string;
}

export function RankRaceBar({
  rank,
  score,
  targetRank,
  targetScore,
  unit,
}: Props) {
  const isLeader = targetScore === undefined || targetRank === undefined;
  const progress = isLeader
    ? 1
    : Math.min(0.97, Math.max(0.04, score / Math.max(1, targetScore)));
  const percent = `${progress * 100}%` as const;

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={
        isLeader
          ? `Rank ${rank}, leading with ${score} ${unit}`
          : `Rank ${rank}, ${targetScore! - score} ${unit} behind rank ${targetRank}`
      }
    >
      <View style={styles.rail}>
        <View style={styles.trackArea}>
          <View style={styles.track}>
            <LinearGradient
              colors={FILL}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={[styles.fill, { width: percent }]}
            />
          </View>

          {/* Athlete marker */}
          <View
            style={[styles.knobWrap, { left: percent }]}
            pointerEvents="none"
          >
            <View style={styles.knob} />
          </View>
        </View>

        {/* Target flag */}
        <View
          style={[styles.flagNode, isLeader && styles.flagNodeLeader]}
          pointerEvents="none"
        >
          <Flag
            size={11}
            color={isLeader ? "#05070E" : RANK_MINT}
            strokeWidth={2.6}
          />
        </View>
      </View>

      <View style={styles.ends}>
        <Text style={styles.endText}>
          <Text style={styles.endRankYou}>YOU #{rank}</Text>
          {"  "}
          {score.toLocaleString()}
        </Text>
        <Text style={[styles.endText, styles.endRight]}>
          {isLeader ? (
            <Text style={styles.endRankTarget}>LEADING</Text>
          ) : (
            <>
              {targetScore!.toLocaleString()}
              {"  "}
              <Text style={styles.endRankTarget}>#{targetRank}</Text>
            </>
          )}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  rail: {
    height: FLAG_NODE,
    justifyContent: "center",
  },
  /** Track + marker share this box, so the marker sits exactly on the fill's end. */
  trackArea: {
    height: FLAG_NODE,
    justifyContent: "center",
    marginRight: FLAG_NODE / 2,
  },
  track: {
    height: TRACK_H,
    borderRadius: TRACK_H / 2,
    backgroundColor: "rgba(45,212,191,0.10)",
    borderWidth: 1,
    borderColor: "rgba(45,212,191,0.16)",
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: TRACK_H / 2,
  },
  knobWrap: {
    position: "absolute",
    top: (FLAG_NODE - KNOB) / 2,
    marginLeft: -KNOB / 2,
  },
  knob: {
    width: KNOB,
    height: KNOB,
    borderRadius: KNOB / 2,
    backgroundColor: "#0B1220",
    borderWidth: 3,
    borderColor: RANK_MINT,
    shadowColor: RANK_TEAL,
    shadowOpacity: 0.6,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
    elevation: 3,
  },
  flagNode: {
    position: "absolute",
    right: 0,
    top: 0,
    width: FLAG_NODE,
    height: FLAG_NODE,
    borderRadius: FLAG_NODE / 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(45,212,191,0.14)",
    borderWidth: 1,
    borderColor: "rgba(45,212,191,0.4)",
  },
  flagNodeLeader: {
    backgroundColor: RANK_TEAL,
    borderColor: RANK_MINT,
  },
  ends: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  endText: {
    ...typography.caption,
    color: "#94A3B8",
    fontVariant: ["tabular-nums"],
  },
  endRight: { textAlign: "right" },
  endRankYou: {
    ...typography.badge,
    color: RANK_MINT,
  },
  endRankTarget: {
    ...typography.badge,
    color: "#E2E8F0",
  },
});
