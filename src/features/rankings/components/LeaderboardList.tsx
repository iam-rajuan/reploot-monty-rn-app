import { LeaderboardEntry } from "@/shared/types/progress";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { ListOrdered, Medal } from "lucide-react-native";
import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Text } from "@/shared/components/typography";
import { typography } from "@/theme/typography";

interface Props {
  entries: LeaderboardEntry[];
  scoreUnit: string;
  /** True while a search filter is applied. */
  isSearching?: boolean;
  onSelectEntry: (entry: LeaderboardEntry) => void;
}

/** Medal colours for the top three places. */
const MEDAL: Record<number, string> = {
  1: "#FFD166",
  2: "#D5D9E2",
  3: "#FFB68C",
};
const YOU = "#38BDF8";

/** One row card per athlete; medals for the top three, sky highlight for you. */
export function LeaderboardList({
  entries,
  scoreUnit,
  isSearching = false,
  onSelectEntry,
}: Props) {
  if (entries.length === 0) {
    return (
      <View style={styles.empty}>
        <View style={styles.emptyIcon}>
          <Medal size={22} color="#94A3B8" />
        </View>
        <Text style={styles.emptyTitle}>
          {isSearching ? "NO ATHLETES FOUND" : "NO RANKING DATA"}
        </Text>
        <Text style={styles.emptyBody}>
          {isSearching
            ? "Try a different name."
            : "Rankings will appear here when eligible challenge results are available."}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionLeft}>
          <View style={styles.iconChip}>
            <ListOrdered size={14} color={YOU} strokeWidth={2.4} />
          </View>
          <Text style={styles.sectionTitle}>
            {isSearching ? "SEARCH RESULTS" : "LEADERBOARD"}
          </Text>
        </View>
        <Text style={styles.sectionMeta}>
          {entries.length} {entries.length === 1 ? "ATHLETE" : "ATHLETES"}
        </Text>
      </View>

      <View style={styles.list}>
        {entries.map((entry) => (
          <LeaderboardRow
            key={entry.userId}
            entry={entry}
            scoreUnit={scoreUnit}
            onPress={() => onSelectEntry(entry)}
          />
        ))}
      </View>
    </View>
  );
}

function LeaderboardRow({
  entry,
  scoreUnit,
  onPress,
}: {
  entry: LeaderboardEntry;
  scoreUnit: string;
  onPress: () => void;
}) {
  const medal = MEDAL[entry.rank];
  const accent = entry.isCurrentUser ? YOU : medal;

  return (
    <TouchableOpacity
      activeOpacity={0.78}
      accessibilityRole="button"
      accessibilityLabel={`Rank ${entry.rank}, ${entry.fullName}, ${entry.score} ${scoreUnit}`}
      onPress={onPress}
      style={[
        styles.row,
        accent && { borderColor: `${accent}3D` },
        entry.isCurrentUser && styles.rowYou,
      ]}
    >
      {accent ? (
        <>
          {/* Soft accent wash from the left edge */}
          <LinearGradient
            pointerEvents="none"
            colors={[`${accent}1F`, `${accent}00`]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 0.7, y: 0.5 }}
            style={StyleSheet.absoluteFill}
          />
          <View style={[styles.edge, { backgroundColor: accent }]} />
        </>
      ) : null}

      {/* Rank */}
      <View style={styles.rankCol}>
        {medal ? (
          <View
            style={[
              styles.medal,
              { backgroundColor: `${medal}1F`, borderColor: `${medal}66` },
            ]}
          >
            <Text style={[styles.medalText, { color: medal }]}>{entry.rank}</Text>
          </View>
        ) : (
          <Text style={[styles.rankText, entry.isCurrentUser && { color: YOU }]}>
            {entry.rank}
          </Text>
        )}
      </View>

      {/* Athlete */}
      <Image cachePolicy="memory-disk"
        source={{ uri: entry.avatarUrl }}
        style={[styles.avatar, accent && { borderColor: `${accent}99` }]}
      />
      <View style={styles.identity}>
        <Text
          style={[styles.name, !accent && styles.nameMuted]}
          numberOfLines={1}
        >
          {entry.fullName}
        </Text>
        {entry.isCurrentUser ? (
          <View style={styles.youPill}>
            <Text style={styles.youText}>YOU</Text>
          </View>
        ) : null}
      </View>

      {/* Score */}
      <View style={styles.scoreCol}>
        <Text
          style={[
            styles.score,
            !accent && styles.scoreMuted,
            accent && { color: accent === "#D5D9E2" ? "#F8FAFC" : accent },
          ]}
        >
          {entry.score.toLocaleString()}
        </Text>
        <Text style={styles.scoreUnit}>{scoreUnit}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { width: "100%", paddingBottom: 20 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  sectionLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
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
  sectionTitle: {
    ...typography.sectionTitle,
    color: "#E5EEF8",
  },
  sectionMeta: {
    ...typography.overline,
    color: "#64748B",
  },
  list: { gap: 10 },

  row: {
    height: 66,
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 12,
    paddingRight: 16,
    borderRadius: 18,
    backgroundColor: "#111A25",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.10)",
    overflow: "hidden",
  },
  rowYou: {
    backgroundColor: "#0F1D2C",
  },
  edge: {
    position: "absolute",
    left: 0,
    top: 14,
    bottom: 14,
    width: 3,
    borderTopRightRadius: 2,
    borderBottomRightRadius: 2,
  },

  rankCol: { width: 34, alignItems: "center", marginRight: 10 },
  medal: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  medalText: {
    ...typography.badge,
    fontSize: 12,
    fontVariant: ["tabular-nums"],
  },
  rankText: {
    ...typography.cardTitle,
    fontSize: 14,
    lineHeight: 18,
    color: "#64748B",
    fontVariant: ["tabular-nums"],
  },

  avatar: {
    width: 40,
    height: 40,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.16)",
    backgroundColor: "#0D141E",
    marginRight: 12,
  },
  identity: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  name: {
    ...typography.bodySmall,
    fontWeight: "700",
    color: "#F8FAFC",
    flexShrink: 1,
  },
  nameMuted: { color: "#CBD5E1", fontWeight: "600" },
  youPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: "rgba(56,189,248,0.14)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.3)",
  },
  youText: {
    ...typography.microTag,
    color: YOU,
    letterSpacing: 0.8,
  },

  scoreCol: { alignItems: "flex-end", marginLeft: 10 },
  score: {
    ...typography.cardTitle,
    fontSize: 14,
    lineHeight: 18,
    color: "#F8FAFC",
    fontVariant: ["tabular-nums"],
  },
  scoreMuted: { color: "#CBD5E1" },
  scoreUnit: {
    ...typography.microTag,
    color: "#64748B",
    marginTop: 1,
  },

  empty: {
    width: "100%",
    alignItems: "center",
    paddingVertical: 32,
    paddingHorizontal: 28,
    marginBottom: 20,
    borderRadius: 24,
    backgroundColor: "#111A25",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.18)",
  },
  emptyIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(148,163,184,0.10)",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.2)",
  },
  emptyTitle: {
    ...typography.sectionTitle,
    color: "#FFFFFF",
    marginTop: 12,
  },
  emptyBody: {
    ...typography.caption,
    maxWidth: 250,
    color: "#94A3B8",
    textAlign: "center",
    marginTop: 6,
  },
});

export default LeaderboardList;
