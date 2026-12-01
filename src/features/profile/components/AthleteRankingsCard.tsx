import { AthleteBoardStanding, RankingContextId } from "@/shared/types/progress";
import { Text } from "@/shared/components/typography";
import { typography } from "@/theme/typography";
import { LinearGradient } from "expo-linear-gradient";
import {
  ArrowDownRight,
  ArrowUpRight,
  Dumbbell,
  Equal,
  House,
  Trophy,
} from "lucide-react-native";
import React from "react";
import { StyleSheet, View } from "react-native";

const SURFACE_WASH = [
  "rgba(45,212,191,0.10)",
  "rgba(56,189,248,0.06)",
  "rgba(255,255,255,0.02)",
] as const;
const TEAL = "#2DD4BF";
const MINT = "#99F6E4";
const MEDAL: Record<number, string> = { 1: "#FFD166", 2: "#D5D9E2", 3: "#FFB68C" };
const MEDAL_NAME: Record<number, string> = { 1: "GOLD", 2: "SILVER", 3: "BRONZE" };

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
}: {
  boards: Partial<Record<RankingContextId, AthleteBoardStanding>>;
  /** The signed-in user's standing, for the comparison strip. */
  viewerBoards: Partial<Record<RankingContextId, AthleteBoardStanding>>;
  unit?: string;
}) {
  const ranks = Object.values(boards).map((b) => b!.rank);
  const best = ranks.length ? Math.min(...ranks) : null;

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
        {best !== null ? (
          <View style={styles.bestChip}>
            <Text style={styles.bestLabel}>BEST</Text>
            <Text style={[styles.bestValue, MEDAL[best] ? { color: MEDAL[best] } : null]}>
              #{best}
            </Text>
          </View>
        ) : null}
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
}: {
  label: string;
  Icon: typeof Dumbbell;
  standing?: AthleteBoardStanding;
  viewer?: AthleteBoardStanding;
  unit: string;
}) {
  const medal = standing ? MEDAL[standing.rank] : undefined;
  const accent = medal ?? MINT;
  const diff = standing && viewer ? standing.score - viewer.score : null;

  // The direction lives in the label so the pill only holds a short number.
  const compare =
    diff === null
      ? null
      : diff > 0
        ? { Icon: ArrowUpRight, label: "AHEAD OF YOU", text: `${fmt(diff)} ${unit}`, color: MINT }
        : diff < 0
          ? { Icon: ArrowDownRight, label: "BEHIND YOU", text: `${fmt(-diff)} ${unit}`, color: "#94A3B8" }
          : { Icon: Equal, label: "VS YOU", text: "Level", color: "#94A3B8" };

  return (
    <View
      accessible
      accessibilityLabel={
        standing
          ? `${label} board, rank ${standing.rank}, ${standing.score} ${unit}.${compare ? ` ${compare.label.toLowerCase()}: ${compare.text}.` : ""}`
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
      <View style={styles.watermark} pointerEvents="none">
        <Icon size={72} color="#FFFFFF" strokeWidth={1.6} />
      </View>

      {/* Board label */}
      <View style={styles.tileHeader}>
        <View style={styles.boardLabelRow}>
          <View style={[styles.boardIcon, !standing && styles.boardIconEmpty]}>
            <Icon size={12} color={standing ? "#7DD3FC" : "#475569"} strokeWidth={2.4} />
          </View>
          <Text style={[styles.boardLabel, !standing && styles.muted]}>{label}</Text>
        </View>
        {medal ? (
          <View style={[styles.medalTag, { backgroundColor: `${medal}1F`, borderColor: `${medal}55` }]}>
            <Text style={[styles.medalTagText, { color: medal }]}>
              {MEDAL_NAME[standing!.rank]}
            </Text>
          </View>
        ) : null}
      </View>

      {/* Rank + score */}
      {standing ? (
        <>
          <Text style={styles.rankLabel}>RANK</Text>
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
          <Text style={styles.rankLabel}>RANK</Text>
          <Text style={[styles.rank, styles.muted]}>—</Text>
          <Text style={[styles.score, styles.muted]}>Not ranked yet</Text>
        </>
      )}

      {/* Versus you */}
      <View style={styles.compare}>
        <Text style={styles.compareLabel}>{compare?.label ?? "VS YOU"}</Text>
        <View
          style={[
            styles.comparePill,
            compare?.color === MINT ? styles.comparePillAhead : null,
            !compare && styles.comparePillEmpty,
          ]}
        >
          {compare ? (
            <>
              <compare.Icon size={12} color={compare.color} strokeWidth={2.6} />
              <Text
                style={[styles.compareValue, { color: compare.color }]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.8}
              >
                {compare.text}
              </Text>
            </>
          ) : (
            <Text style={[styles.compareValue, styles.muted]}>—</Text>
          )}
        </View>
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
    gap: 14,
    marginBottom: 14,
    overflow: "hidden",
  },
  header: { flexDirection: "row", alignItems: "center", gap: 10 },
  bestChip: {
    marginLeft: "auto",
    flexDirection: "row",
    alignItems: "baseline",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "rgba(45,212,191,0.10)",
    borderWidth: 1,
    borderColor: "rgba(45,212,191,0.26)",
  },
  bestLabel: {
    ...typography.microTag,
    color: "#94A3B8",
    letterSpacing: 1,
  },
  bestValue: {
    ...typography.badge,
    color: MINT,
    fontVariant: ["tabular-nums"],
  },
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
  boardLabelRow: { flexDirection: "row", alignItems: "center", gap: 7 },
  boardIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(56,189,248,0.10)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.24)",
  },
  boardIconEmpty: {
    backgroundColor: "rgba(148,163,184,0.06)",
    borderColor: "rgba(148,163,184,0.16)",
  },
  medalTag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
    borderWidth: 1,
  },
  medalTagText: {
    ...typography.microTag,
    letterSpacing: 0.8,
  },
  watermark: {
    position: "absolute",
    right: -14,
    bottom: 34,
    opacity: 0.04,
    transform: [{ rotate: "-12deg" }],
  },
  rankLabel: {
    ...typography.microTag,
    color: "#64748B",
    letterSpacing: 1.2,
    marginTop: 12,
  },
  boardLabel: {
    ...typography.overline,
    color: "#CBD5E1",
  },

  rank: {
    ...typography.metricLarge,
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
  comparePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: "rgba(148,163,184,0.08)",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.14)",
  },
  comparePillAhead: {
    backgroundColor: "rgba(45,212,191,0.10)",
    borderColor: "rgba(45,212,191,0.28)",
  },
  comparePillEmpty: {
    backgroundColor: "transparent",
    borderStyle: "dashed",
  },
  compareValue: {
    ...typography.caption,
    fontWeight: "700",
    flexShrink: 1,
  },
  muted: { color: "#475569" },
});
