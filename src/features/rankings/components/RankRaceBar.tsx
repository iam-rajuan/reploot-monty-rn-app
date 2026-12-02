import { Image } from "expo-image";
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
 *   right node = athlete just above you (the next rank)
 *   marker     = you, placed by score between the two
 *   teal fill  = your lead over the chaser; empty track = gap to next rank
 *
 * Use only for ranking / leaderboard XP — never for level progress.
 */

export const RANK_TEAL = "#2DD4BF";
export const RANK_MINT = "#99F6E4";
const FILL = ["rgba(45,212,191,0.25)", RANK_TEAL, RANK_MINT] as const;

const TRACK_H = 6;
const KNOB = 16;
const NODE = 28;
const BADGE = 14;

export interface RankNeighbour {
  rank: number;
  score: number;
  name?: string;
  avatarUrl?: string;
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

  const a11y = [
    `Rank ${rank}, ${fmt(score)} ${unit}.`,
    above
      ? `${fmt(above.score - score)} behind ${above.name ?? `rank ${above.rank}`}.`
      : "Leading the board.",
    below ? `${fmt(score - below.score)} ahead of ${below.name ?? `rank ${below.rank}`}.` : "",
  ].join(" ");

  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={a11y}>
      <View style={styles.rail}>
        <Node athlete={below} side="below" />

        {/* Track between the two nodes; the marker shares this box */}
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

        <Node athlete={above} side="above" />
      </View>

      <View style={styles.ends}>
        <Text style={[styles.endText, !below && styles.endMuted]} numberOfLines={1}>
          {below ? (
            <>
              <Text style={styles.endRank}>#{below.rank} </Text>
              {below.name ?? fmt(below.score)}
            </>
          ) : (
            "NO ONE BELOW"
          )}
        </Text>
        <Text style={[styles.endText, styles.endRight]} numberOfLines={1}>
          {above ? (
            <>
              {above.name ?? fmt(above.score)}
              <Text style={styles.endRankTarget}> #{above.rank}</Text>
            </>
          ) : (
            <Text style={styles.endRankTarget}>YOU LEAD</Text>
          )}
        </Text>
      </View>
    </View>
  );
}

/** Neighbour avatar (or placeholder) with a small role badge. */
function Node({ athlete, side }: { athlete?: RankNeighbour; side: "above" | "below" }) {
  const isAbove = side === "above";
  const Badge = isAbove ? Flag : ChevronsDown;
  const empty = !athlete;
  const leader = isAbove && empty;

  return (
    <View
      style={[
        styles.node,
        isAbove ? styles.nodeAbove : styles.nodeBelow,
        empty && !leader && styles.nodeEmpty,
        leader && styles.nodeLeader,
      ]}
    >
      {athlete?.avatarUrl ? (
        <Image cachePolicy="memory-disk" source={{ uri: athlete.avatarUrl }} style={styles.nodeAvatar} />
      ) : (
        <Badge
          size={12}
          color={leader ? "#05070E" : empty ? "#475569" : isAbove ? RANK_MINT : "#94A3B8"}
          strokeWidth={2.6}
        />
      )}
      {athlete?.avatarUrl ? (
        <View style={[styles.badge, isAbove ? styles.badgeAbove : styles.badgeBelow]}>
          <Badge size={8} color={isAbove ? "#05070E" : "#E2E8F0"} strokeWidth={3} />
        </View>
      ) : null}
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
    borderWidth: 1.5,
    backgroundColor: "#0D141E",
  },
  nodeBelow: { borderColor: "rgba(148,163,184,0.45)" },
  nodeAbove: { borderColor: RANK_TEAL },
  nodeEmpty: {
    borderColor: "rgba(148,163,184,0.16)",
    backgroundColor: "rgba(148,163,184,0.04)",
  },
  nodeLeader: { backgroundColor: RANK_TEAL, borderColor: RANK_MINT },
  nodeAvatar: {
    width: NODE - 5,
    height: NODE - 5,
    borderRadius: (NODE - 5) / 2,
  },
  badge: {
    position: "absolute",
    right: -4,
    bottom: -4,
    width: BADGE,
    height: BADGE,
    borderRadius: BADGE / 2,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#111A25",
  },
  badgeAbove: { backgroundColor: RANK_TEAL },
  badgeBelow: { backgroundColor: "#475569" },

  trackArea: {
    flex: 1,
    height: NODE,
    justifyContent: "center",
    marginHorizontal: 8,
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
    marginTop: 8,
  },
  endText: {
    ...typography.caption,
    color: "#CBD5E1",
    flexShrink: 1,
    maxWidth: "48%",
  },
  endMuted: { color: "#475569" },
  endRight: { textAlign: "right" },
  endRank: {
    ...typography.badge,
    color: "#94A3B8",
  },
  endRankTarget: {
    ...typography.badge,
    color: RANK_MINT,
  },
});
