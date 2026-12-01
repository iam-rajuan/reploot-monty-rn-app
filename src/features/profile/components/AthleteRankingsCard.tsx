import { AthleteBoardStanding, RankingContextId } from "@/shared/types/progress";
import { Text } from "@/shared/components/typography";
import { typography } from "@/theme/typography";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import {
  ArrowDownRight,
  ArrowUpRight,
  ChevronRight,
  Dumbbell,
  Equal,
  House,
  Trophy,
} from "lucide-react-native";
import React from "react";
import { Platform, StyleSheet, TouchableOpacity, View } from "react-native";

const SURFACE_WASH = [
  "rgba(45,212,191,0.10)",
  "rgba(56,189,248,0.06)",
  "rgba(255,255,255,0.02)",
] as const;
const TEAL = "#2DD4BF";
const MINT = "#99F6E4";
const MEDAL: Record<number, string> = { 1: "#FFD166", 2: "#D5D9E2", 3: "#FFB68C" };

const BOARDS: { id: RankingContextId; label: string; Icon: typeof Dumbbell }[] = [
  { id: "gym", label: "GYM", Icon: Dumbbell },
  { id: "home", label: "HOME", Icon: House },
];

const fmt = (n: number) => n.toLocaleString("en-US");

/**
 * Public profile section: one tile per board with the athlete's rank, score
 * and how they compare with the signed-in user.
 */
export function AthleteRankingsCard({
  boards,
  viewerBoards,
  unit = "XP",
  onOpenBoard,
}: {
  boards: Partial<Record<RankingContextId, AthleteBoardStanding>>;
  /** The signed-in user's standing, for the comparison strip. */
  viewerBoards: Partial<Record<RankingContextId, AthleteBoardStanding>>;
  unit?: string;
  onOpenBoard: (board: RankingContextId) => void;
}) {
  const open = (board: RankingContextId) => {
    if (Platform.OS !== "web") {
      Haptics.selectionAsync().catch(() => undefined);
    }
    onOpenBoard(board);
  };

  return (
    <View style={styles.card}>
      <LinearGradient
        colors={SURFACE_WASH}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      <View style={styles.header}>
        <View style={styles.iconChip}>
          <Trophy size={14} color={TEAL} strokeWidth={2.4} />
        </View>
        <Text style={styles.title}>RANKINGS</Text>
      </View>

      <View style={styles.tiles}>
        {BOARDS.map(({ id, label, Icon }) => (
          <BoardTile
            key={id}
            label={label}
            Icon={Icon}
            standing={boards[id]}
            viewer={viewerBoards[id]}
            unit={unit}
            onPress={() => open(id)}
          />
        ))}
      </View>
    </View>
  );
}

function BoardTile({
  label,
  Icon,
  standing,
  viewer,
  unit,
  onPress,
}: {
  label: string;
  Icon: typeof Dumbbell;
  standing?: AthleteBoardStanding;
  viewer?: AthleteBoardStanding;
  unit: string;
  onPress: () => void;
}) {
  const medal = standing ? MEDAL[standing.rank] : undefined;
  const accent = medal ?? MINT;
  const diff = standing && viewer ? standing.score - viewer.score : null;

  const compare =
    diff === null
      ? null
      : diff > 0
        ? { Icon: ArrowUpRight, text: `${fmt(diff)} ahead`, color: MINT }
        : diff < 0
          ? { Icon: ArrowDownRight, text: `${fmt(-diff)} behind`, color: "#94A3B8" }
          : { Icon: Equal, text: "Level with you", color: "#94A3B8" };

  return (
    <TouchableOpacity
      activeOpacity={0.78}
      disabled={!standing}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={
        standing
          ? `${label} board, rank ${standing.rank}, ${standing.score} ${unit}.${compare ? ` ${compare.text} you.` : ""} Open ${label} ranking.`
          : `${label} board, not ranked`
      }
      style={[styles.tile, !standing && styles.tileEmpty]}
    >
      {standing ? (
        <LinearGradient
          pointerEvents="none"
          colors={[`${accent}1A`, `${accent}00`]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 0.8 }}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      {standing ? <View style={[styles.topLine, { backgroundColor: accent }]} /> : null}

      {/* Board label */}
      <View style={styles.tileHeader}>
        <View style={styles.boardLabelRow}>
          <Icon size={13} color={standing ? "#7DD3FC" : "#475569"} strokeWidth={2.4} />
          <Text style={[styles.boardLabel, !standing && styles.muted]}>{label}</Text>
        </View>
        {standing ? <ChevronRight size={14} color="#64748B" strokeWidth={2.4} /> : null}
      </View>

      {/* Rank + score */}
      {standing ? (
        <>
          <Text style={[styles.rank, { color: medal ?? "#FFFFFF" }]}>
            <Text style={[styles.rankHash, { color: accent }]}>#</Text>
            {standing.rank}
          </Text>
          <Text style={styles.score}>
            {fmt(standing.score)}
            <Text style={styles.scoreUnit}> {unit}</Text>
          </Text>
        </>
      ) : (
        <>
          <Text style={[styles.rank, styles.muted]}>—</Text>
          <Text style={[styles.score, styles.muted]}>Not ranked yet</Text>
        </>
      )}

      {/* Versus you */}
      <View style={styles.compare}>
        <Text style={styles.compareLabel}>VS YOU</Text>
        {compare ? (
          <View style={styles.compareValueRow}>
            <compare.Icon size={12} color={compare.color} strokeWidth={2.6} />
            <Text style={[styles.compareValue, { color: compare.color }]} numberOfLines={1}>
              {compare.text}
            </Text>
          </View>
        ) : (
          <Text style={[styles.compareValue, styles.muted]}>—</Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#111A25",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(45,212,191,0.22)",
    padding: 16,
    gap: 14,
    marginBottom: 14,
    overflow: "hidden",
  },
  header: { flexDirection: "row", alignItems: "center", gap: 10 },
  iconChip: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(45,212,191,0.10)",
    borderWidth: 1,
    borderColor: "rgba(45,212,191,0.24)",
  },
  title: {
    ...typography.sectionTitle,
    color: "#E5EEF8",
  },

  tiles: { flexDirection: "row", gap: 10 },
  tile: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 12,
    borderRadius: 18,
    backgroundColor: "rgba(5,10,18,0.45)",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.12)",
    overflow: "hidden",
  },
  tileEmpty: {
    backgroundColor: "rgba(5,10,18,0.25)",
    borderStyle: "dashed",
    borderColor: "rgba(148,163,184,0.18)",
  },
  topLine: {
    position: "absolute",
    top: 0,
    left: 18,
    right: 18,
    height: 2,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
  },
  tileHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  boardLabelRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  boardLabel: {
    ...typography.overline,
    color: "#CBD5E1",
  },

  rank: {
    ...typography.metricLarge,
    marginTop: 8,
    fontVariant: ["tabular-nums"],
  },
  rankHash: {
    ...typography.metric,
  },
  score: {
    ...typography.bodySmall,
    fontWeight: "700",
    color: "#E2E8F0",
    fontVariant: ["tabular-nums"],
  },
  scoreUnit: {
    ...typography.badge,
    color: "#64748B",
  },

  compare: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.06)",
    gap: 2,
  },
  compareLabel: {
    ...typography.microTag,
    color: "#64748B",
    letterSpacing: 1,
  },
  compareValueRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  compareValue: {
    ...typography.caption,
    fontWeight: "700",
    flexShrink: 1,
  },
  muted: { color: "#475569" },
});
