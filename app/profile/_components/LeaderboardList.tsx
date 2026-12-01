import { LeaderboardEntry } from "@/shared/types/progress";
import { Image } from "expo-image";
import { Medal } from "lucide-react-native";
import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Text } from "@/shared/components/typography";

interface Props {
  entries: LeaderboardEntry[];
  scoreUnit: string;
  /** True while a search filter is applied. */
  isSearching?: boolean;
  onSelectEntry: (entry: LeaderboardEntry) => void;
}

/** Accent for the top three places (rank 1 gold, 2 silver, 3 teal). */
const PODIUM_ACCENT: Record<number, string> = {
  1: "#FFD166",
  2: "#D5D9E2",
  3: "#38EDD8",
};
const CURRENT_USER_ACCENT = "#38BDF8";

/** One card per athlete; the top three and the current user get an accent edge. */
export function LeaderboardList({
  entries,
  scoreUnit,
  isSearching = false,
  onSelectEntry,
}: Props) {
  if (entries.length === 0) {
    return (
      <View style={styles.empty}>
        <Medal size={28} color="#64748B" />
        <Text style={styles.emptyTitle}>NO RANKING DATA</Text>
        <Text style={styles.emptyBody}>
          Rankings will appear here when eligible challenge results are
          available.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          {isSearching ? "SEARCH RESULTS" : "LEADERBOARD"}
        </Text>
        <Text style={styles.sectionMeta}>RANK • PLAYER • SCORE</Text>
      </View>

      <View style={styles.list}>
        {entries.map((entry) => {
          const accent = entry.isCurrentUser
            ? CURRENT_USER_ACCENT
            : PODIUM_ACCENT[entry.rank];
          const isFeatured = Boolean(accent);
          return (
            <TouchableOpacity
              key={entry.userId}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel={`View ${entry.fullName}'s profile`}
              onPress={() => onSelectEntry(entry)}
              style={[
                styles.row,
                isFeatured ? styles.rowFeatured : styles.rowStandard,
                accent && {
                  borderColor: `${accent}4D`,
                  borderLeftColor: accent,
                  backgroundColor: entry.isCurrentUser
                    ? "rgba(56,189,248,0.1)"
                    : `${accent}0D`,
                },
              ]}
            >
              <Text
                style={[
                  styles.rowRank,
                  !isFeatured && styles.rowRankStandard,
                  accent && { color: accent },
                ]}
              >
                {entry.rank}
              </Text>
              <Image
                source={{ uri: entry.avatarUrl }}
                style={[
                  styles.rowAvatar,
                  !isFeatured && styles.rowAvatarStandard,
                  entry.isCurrentUser && styles.currentAvatar,
                ]}
              />
              <View style={styles.rowIdentity}>
                <View style={styles.rowNameLine}>
                  <Text
                    style={[styles.rowName, !isFeatured && styles.rowNameStandard]}
                    numberOfLines={1}
                  >
                    {entry.fullName}
                  </Text>
                  {entry.isCurrentUser && <Text style={styles.you}>YOU</Text>}
                </View>
              </View>
              <View style={styles.rowScore}>
                <Text
                  style={[
                    styles.rowScoreValue,
                    !isFeatured && styles.rowScoreValueStandard,
                    accent && { color: accent },
                  ]}
                >
                  {entry.score.toLocaleString()}
                </Text>
                <Text style={styles.rowScoreUnit}>{scoreUnit}</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: "100%", paddingBottom: 20 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
    paddingHorizontal: 2,
  },
  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.1,
  },
  sectionMeta: {
    color: "#64748B",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 0.6,
  },
  list: { gap: 10 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    backgroundColor: "rgba(11,17,30,0.76)",
    paddingHorizontal: 14,
  },
  rowFeatured: {
    paddingVertical: 14,
    borderLeftWidth: 3,
    paddingLeft: 12,
  },
  rowStandard: {
    paddingVertical: 12,
  },
  rowRank: {
    width: 28,
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "800",
    textAlign: "center",
    marginRight: 10,
  },
  rowRankStandard: {
    color: "#64748B",
    fontSize: 14,
  },
  rowAvatar: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#161B26",
    marginRight: 14,
  },
  rowAvatarStandard: {
    width: 36,
    height: 36,
    borderRadius: 10,
  },
  currentAvatar: { borderWidth: 1.5, borderColor: CURRENT_USER_ACCENT },
  rowIdentity: { flex: 1, minWidth: 0 },
  rowNameLine: { flexDirection: "row", alignItems: "center" },
  rowName: {
    flexShrink: 1,
    color: "#F8FAFC",
    fontSize: 14,
    fontWeight: "800",
  },
  rowNameStandard: {
    color: "#CBD5E1",
    fontSize: 13,
    fontWeight: "700",
  },
  you: {
    color: CURRENT_USER_ACCENT,
    fontSize: 9,
    fontWeight: "700",
    marginLeft: 6,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 5,
    backgroundColor: "rgba(56,189,248,0.16)",
  },
  rowScore: { minWidth: 62, alignItems: "flex-end", marginLeft: 6 },
  rowScoreValue: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  rowScoreValueStandard: {
    color: "#94A3B8",
    fontSize: 13,
  },
  rowScoreUnit: {
    color: "#64748B",
    fontSize: 9,
    fontWeight: "700",
    marginTop: 1,
  },
  empty: {
    width: "100%",
    minHeight: 190,
    alignItems: "center",
    justifyContent: "center",
    padding: 28,
    marginBottom: 20,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    backgroundColor: "rgba(11,17,30,0.76)",
  },
  emptyTitle: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 1,
    marginTop: 12,
  },
  emptyBody: {
    maxWidth: 250,
    color: "#94A3B8",
    fontSize: 11,
    lineHeight: 17,
    textAlign: "center",
    marginTop: 7,
  },
});

export default LeaderboardList;
