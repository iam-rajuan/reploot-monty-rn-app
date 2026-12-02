import { LeaderboardEntry, RankingContextId } from "@/shared/types/progress";
import { Image } from "expo-image";
import { Dumbbell, House, SearchX, Users } from "lucide-react-native";
import React, { useMemo } from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Text } from "@/shared/components/typography";
import { typography } from "@/theme/typography";

const YOU = "#38BDF8";

interface AthleteResult {
  userId: string;
  fullName: string;
  avatarUrl?: string;
  isCurrentUser: boolean;
  gym?: LeaderboardEntry;
  home?: LeaderboardEntry;
}

interface Props {
  query: string;
  gymEntries: LeaderboardEntry[];
  homeEntries: LeaderboardEntry[];
  /** Board the user was viewing; preferred when opening a profile. */
  preferredContext: RankingContextId;
  onSelect: (entry: LeaderboardEntry, context: RankingContextId) => void;
}

/**
 * Search across both leaderboards. Each athlete appears once with their Gym
 * and Home rank side by side.
 */
export function GlobalSearchResults({
  query,
  gymEntries,
  homeEntries,
  preferredContext,
  onSelect,
}: Props) {
  const results = useMemo(() => {
    const byId = new Map<string, AthleteResult>();
    const add = (entry: LeaderboardEntry, board: RankingContextId) => {
      const existing = byId.get(entry.userId) ?? {
        userId: entry.userId,
        fullName: entry.fullName,
        avatarUrl: entry.avatarUrl,
        isCurrentUser: entry.isCurrentUser,
      };
      existing[board] = entry;
      byId.set(entry.userId, existing);
    };
    gymEntries.forEach((e) => add(e, "gym"));
    homeEntries.forEach((e) => add(e, "home"));

    const q = query.trim().toLowerCase();
    const bestRank = (r: AthleteResult) =>
      Math.min(r.gym?.rank ?? Infinity, r.home?.rank ?? Infinity);
    return [...byId.values()]
      .filter((r) => r.fullName.toLowerCase().includes(q))
      .sort((a, b) => bestRank(a) - bestRank(b) || a.fullName.localeCompare(b.fullName));
  }, [query, gymEntries, homeEntries]);

  if (results.length === 0) {
    return (
      <View style={styles.empty}>
        <View style={styles.emptyIcon}>
          <SearchX size={22} color="#94A3B8" />
        </View>
        <Text style={styles.emptyTitle}>NO ATHLETES FOUND</Text>
        <Text style={styles.emptyBody}>
          No one on the Gym or Home board matches “{query.trim()}”.
        </Text>
      </View>
    );
  }

  const open = (r: AthleteResult) => {
    const preferred = r[preferredContext];
    if (preferred) return onSelect(preferred, preferredContext);
    if (r.gym) return onSelect(r.gym, "gym");
    if (r.home) onSelect(r.home, "home");
  };

  return (
    <View style={styles.container}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionLeft}>
          <View style={styles.iconChip}>
            <Users size={14} color={YOU} strokeWidth={2.4} />
          </View>
          <Text style={styles.sectionTitle}>SEARCH RESULTS</Text>
        </View>
        <Text style={styles.sectionMeta}>GYM + HOME</Text>
      </View>

      <View style={styles.list}>
        {results.map((r) => (
          <TouchableOpacity
            key={r.userId}
            activeOpacity={0.78}
            accessibilityRole="button"
            accessibilityLabel={`${r.fullName}. Gym ${r.gym ? `rank ${r.gym.rank}` : "unranked"}. Home ${r.home ? `rank ${r.home.rank}` : "unranked"}.`}
            onPress={() => open(r)}
            style={[styles.row, r.isCurrentUser && styles.rowYou]}
          >
            {r.isCurrentUser && <View style={styles.edge} />}
            <Image cachePolicy="memory-disk"
              source={{ uri: r.avatarUrl }}
              style={[styles.avatar, r.isCurrentUser && { borderColor: `${YOU}99` }]}
            />
            <View style={styles.identity}>
              <View style={styles.nameLine}>
                <Text style={styles.name} numberOfLines={1}>
                  {r.fullName}
                </Text>
                {r.isCurrentUser && (
                  <View style={styles.youPill}>
                    <Text style={styles.youText}>YOU</Text>
                  </View>
                )}
              </View>
              <View style={styles.chips}>
                <BoardChip label="GYM" Icon={Dumbbell} entry={r.gym} />
                <BoardChip label="HOME" Icon={House} entry={r.home} />
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

function BoardChip({
  label,
  Icon,
  entry,
}: {
  label: string;
  Icon: typeof Dumbbell;
  entry?: LeaderboardEntry;
}) {
  const ranked = Boolean(entry);
  return (
    <View style={[styles.chip, !ranked && styles.chipEmpty]}>
      <Icon size={10} color={ranked ? "#7DD3FC" : "#475569"} strokeWidth={2.6} />
      <Text style={[styles.chipText, !ranked && styles.chipTextEmpty]}>
        {label} {ranked ? `#${entry!.rank}` : "—"}
      </Text>
    </View>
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
    minHeight: 70,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 18,
    backgroundColor: "#111A25",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.10)",
    overflow: "hidden",
  },
  rowYou: {
    backgroundColor: "#0F1D2C",
    borderColor: "rgba(56,189,248,0.24)",
  },
  edge: {
    position: "absolute",
    left: 0,
    top: 14,
    bottom: 14,
    width: 3,
    borderTopRightRadius: 2,
    borderBottomRightRadius: 2,
    backgroundColor: YOU,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.16)",
    backgroundColor: "#0D141E",
    marginRight: 12,
  },
  identity: { flex: 1, minWidth: 0, gap: 6 },
  nameLine: { flexDirection: "row", alignItems: "center", gap: 8 },
  name: {
    ...typography.bodySmall,
    fontWeight: "700",
    color: "#F8FAFC",
    flexShrink: 1,
  },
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
  chips: { flexDirection: "row", gap: 6 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: "rgba(56,189,248,0.10)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.22)",
  },
  chipEmpty: {
    backgroundColor: "rgba(148,163,184,0.05)",
    borderColor: "rgba(148,163,184,0.12)",
  },
  chipText: {
    ...typography.badge,
    color: "#7DD3FC",
    fontVariant: ["tabular-nums"],
  },
  chipTextEmpty: { color: "#475569" },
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
    maxWidth: 260,
    color: "#94A3B8",
    textAlign: "center",
    marginTop: 6,
  },
});

export default GlobalSearchResults;
