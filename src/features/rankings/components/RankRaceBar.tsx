import { LinearGradient } from "expo-linear-gradient";
import { ChevronsDown, Flag } from "lucide-react-native";
import React from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "@/shared/components/typography";
import { typography } from "@/theme/typography";

/**
 * Ranking XP bar — a *range* between the athletes either side of you, not a
 * 0 → goal fill like the level-up `LevelXpBar`.
 *
 *   left node  = athlete just below you (the chaser)
 *   right flag = athlete just above you (the next rank)
 *   marker     = you, placed by score between the two
 *   teal fill  = your lead over the chaser; empty track = gap to next rank
 *
 * Use only for ranking / leaderboard XP — never for level progress.
 */

export const RANK_TEAL = "#2DD4BF";
export const RANK_MINT = "#99F6E4";
const FILL = ["rgba(45,212,191,0.30)", RANK_TEAL, RANK_MINT] as const;

const TRACK_H = 6;
const KNOB = 16;
const NODE = 22;

export interface RankNeighbour {
  rank: number;
  score: number;
}

interface Props {
  rank: number;
  score: number;
  /** Athlete just above (next rank). Omit when you lead the board. */
  above?: RankNeighbour;
  /** Athlete just below (chaser). Omit when you are last. */
  below?: RankNeighbour;
  unit: string;
}

const fmt = (n: number) => n.toLocaleString("en-US");

export function RankRaceBar({ rank, score, above, below, unit }: Props) {
  const low = below?.score ?? score;
  const high = above?.score ?? score;
  const span = high - low;
  // Where you sit between the chaser (0) and the next rank (1).
  const position = span > 0 ? (score - low) / span : above ? 0 : 1;
  const percent = `${position * 100}%` as const;
  const isLeader = !above;
  const isLast = !below;

  const a11y = [
    `Rank ${rank}, ${fmt(score)} ${unit}.`,
    above ? `${fmt(above.score - score)} behind rank ${above.rank}.` : "Leading the board.",
    below ? `${fmt(score - below.score)} ahead of rank ${below.rank}.` : "",
  ].join(" ");

  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={a11y}>
      <View style={styles.rail}>
        {/* Chaser node */}
        <View style={[styles.node, styles.nodeLeft, isLast && styles.nodeMuted]}>
          <ChevronsDown size={12} color={isLast ? "#475569" : "#94A3B8"} strokeWidth={2.6} />
        </View>

        {/* Track between the two nodes; marker shares this box */}
        <View style={styles.trackArea}>
          <View style={styles.track}>
            <LinearGradient
              colors={FILL}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={[styles.fill, { width: percent }]}
            />
          </View>
          <View style={[styles.knobWrap, { left: percent }]} pointerEvents="none">
            <View style={styles.knob} />
          </View>
        </View>

        {/* Next-rank flag */}
        <View style={[styles.node, styles.nodeRight, isLeader && styles.nodeLeader]}>
          <Flag size={11} color={isLeader ? "#05070E" : RANK_MINT} strokeWidth={2.6} />
        </View>
      </View>

      <View style={styles.ends}>
        <Text style={styles.endText} numberOfLines={1}>
          {below ? (
            <>
              <Text style={styles.endRank}>#{below.rank}</Text> {fmt(below.score)}
            </>
          ) : (
            <Text style={styles.endRankMuted}>NO ONE BELOW</Text>
          )}
        </Text>
        <Text style={[styles.endText, styles.endRight]} numberOfLines={1}>
          {above ? (
            <>
              {fmt(above.score)} <Text style={styles.endRankTarget}>#{above.rank}</Text>
            </>
          ) : (
            <Text style={styles.endRankTarget}>YOU LEAD</Text>
          )}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  rail: {
    height: NODE,
    flexDirection: "row",
    alignItems: "center",
  },
  node: {
    width: NODE,
    height: NODE,
    borderRadius: NODE / 2,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  nodeLeft: {
    backgroundColor: "rgba(148,163,184,0.10)",
    borderColor: "rgba(148,163,184,0.28)",
  },
  nodeMuted: {
    backgroundColor: "rgba(148,163,184,0.04)",
    borderColor: "rgba(148,163,184,0.12)",
  },
  nodeRight: {
    backgroundColor: "rgba(45,212,191,0.14)",
    borderColor: "rgba(45,212,191,0.4)",
  },
  nodeLeader: {
    backgroundColor: RANK_TEAL,
    borderColor: RANK_MINT,
  },
  trackArea: {
    flex: 1,
    height: NODE,
    justifyContent: "center",
    marginHorizontal: 6,
  },
  track: {
    height: TRACK_H,
    borderRadius: TRACK_H / 2,
    backgroundColor: "rgba(45,212,191,0.08)",
    borderWidth: 1,
    borderColor: "rgba(45,212,191,0.14)",
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: TRACK_H / 2,
  },
  knobWrap: {
    position: "absolute",
    top: (NODE - KNOB) / 2,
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
    shadowOpacity: 0.7,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
    elevation: 3,
  },
  ends: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 6,
  },
  endText: {
    ...typography.caption,
    color: "#94A3B8",
    fontVariant: ["tabular-nums"],
    flexShrink: 1,
  },
  endRight: { textAlign: "right" },
  endRank: {
    ...typography.badge,
    color: "#CBD5E1",
  },
  endRankMuted: {
    ...typography.badge,
    color: "#475569",
  },
  endRankTarget: {
    ...typography.badge,
    color: RANK_MINT,
  },
});
