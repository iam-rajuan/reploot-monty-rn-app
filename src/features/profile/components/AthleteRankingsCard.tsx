import { AthleteBoardStanding, RankingContextId } from "@/shared/types/progress";
import { Text } from "@/shared/components/typography";
import { typography } from "@/theme/typography";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { ChevronRight, Dumbbell, House, Trophy } from "lucide-react-native";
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
 * Public profile section: the athlete's standing on each board and how far
 * ahead of / behind the viewer they are.
 */
export function AthleteRankingsCard({
  boards,
  viewerBoards,
  unit = "XP",
  onOpenBoard,
}: {
  boards: Partial<Record<RankingContextId, AthleteBoardStanding>>;
  /** The signed-in user's standing, for the comparison line. */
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

      <View style={styles.rows}>
        {BOARDS.map(({ id, label, Icon }, i) => {
          const standing = boards[id];
          const viewer = viewerBoards[id];
          const medal = standing ? MEDAL[standing.rank] : undefined;
          const diff = standing && viewer ? standing.score - viewer.score : null;

          return (
            <TouchableOpacity
              key={id}
              activeOpacity={0.75}
              disabled={!standing}
              onPress={() => open(id)}
              accessibilityRole="button"
              accessibilityLabel={
                standing
                  ? `${label} board, rank ${standing.rank}, ${standing.score} ${unit}. Open ${label} ranking.`
                  : `${label} board, not ranked`
              }
              style={[styles.row, i > 0 && styles.rowDivider]}
            >
              <View style={styles.boardIcon}>
                <Icon size={15} color={standing ? "#7DD3FC" : "#475569"} strokeWidth={2.4} />
              </View>

              <View style={styles.rowBody}>
                <Text style={styles.boardLabel}>{label} BOARD</Text>
                {standing ? (
                  <Text style={styles.score}>
                    {fmt(standing.score)}
                    <Text style={styles.scoreUnit}> {unit}</Text>
                  </Text>
                ) : (
                  <Text style={styles.unranked}>Not ranked yet</Text>
                )}
                {diff !== null && diff !== 0 ? (
                  <Text style={[styles.compare, diff > 0 ? styles.compareAhead : styles.compareBehind]}>
                    {diff > 0
                      ? `${fmt(diff)} ${unit} ahead of you`
                      : `${fmt(-diff)} ${unit} behind you`}
                  </Text>
                ) : diff === 0 ? (
                  <Text style={[styles.compare, styles.compareBehind]}>Level with you</Text>
                ) : null}
              </View>

              {standing ? (
                <View
                  style={[
                    styles.rankBadge,
                    medal && { backgroundColor: `${medal}1F`, borderColor: `${medal}66` },
                  ]}
                >
                  <Text style={styles.rankLabel}>RANK</Text>
                  <Text style={[styles.rank, medal && { color: medal }]}>#{standing.rank}</Text>
                </View>
              ) : null}
              {standing ? <ChevronRight size={16} color="#64748B" strokeWidth={2.4} /> : null}
            </TouchableOpacity>
          );
        })}
      </View>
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
    gap: 12,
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
  rows: {
    borderRadius: 18,
    backgroundColor: "rgba(5,10,18,0.45)",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.10)",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  rowDivider: {
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.06)",
  },
  boardIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(56,189,248,0.10)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.22)",
  },
  rowBody: { flex: 1, minWidth: 0, gap: 1 },
  boardLabel: {
    ...typography.overline,
    color: "#94A3B8",
  },
  score: {
    ...typography.cardTitle,
    fontSize: 16,
    lineHeight: 20,
    color: "#F8FAFC",
    fontVariant: ["tabular-nums"],
  },
  scoreUnit: {
    ...typography.badge,
    color: "#64748B",
  },
  unranked: {
    ...typography.bodySmall,
    color: "#64748B",
  },
  compare: {
    ...typography.caption,
    fontWeight: "600",
  },
  compareAhead: { color: MINT },
  compareBehind: { color: "#94A3B8" },
  rankBadge: {
    minWidth: 52,
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: "rgba(45,212,191,0.10)",
    borderWidth: 1,
    borderColor: "rgba(45,212,191,0.3)",
  },
  rankLabel: {
    ...typography.microTag,
    color: "#94A3B8",
    letterSpacing: 1,
  },
  rank: {
    ...typography.cardTitle,
    fontSize: 16,
    lineHeight: 20,
    color: MINT,
    fontVariant: ["tabular-nums"],
  },
});
