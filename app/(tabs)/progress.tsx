import { WorkoutHeader } from "@/features/workouts";
import { LevelXpBar, useProgressionSnapshot } from "@/features/progression";
import { useWeeklyChallenge } from "@/hooks/queries/useChallenges";
import {
  useLeaderboard,
  usePersonalRecords,
  useXPProgress,
} from "@/hooks/queries/useProgress";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
  Award,
  BarChart3,
  ChevronRight,
  Crown,
  Flame,
  History,
  Medal,
  Trophy,
  Zap,
} from "lucide-react-native";
import React from "react";
import {
  type DimensionValue,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { Text } from "@/shared/components/typography";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { typography } from "@/theme/typography";
import { XP_COLORS } from "@/theme/xp";
import { ScreenBackground } from "@/shared/components/layout/ScreenBackground";

const MOTIVATION = [
  "Consistency turns effort into strength.",
  "One session closer to your strongest self.",
  "Train with intent. Recover with purpose.",
  "Small wins build lasting momentum.",
  "Progress is earned one rep at a time.",
  "Discipline is the bridge to your next level.",
];
const format = (value: number) => new Intl.NumberFormat().format(value);
function todayMotivation() {
  const now = new Date();
  const key = [now.getFullYear(), now.getMonth() + 1, now.getDate()].join("-");
  const seed = [...key].reduce(
    (sum, character) => sum + character.charCodeAt(0),
    0,
  );
  return MOTIVATION[seed % MOTIVATION.length];
}

export default function ProgressTabRoute() {
  const insets = useSafeAreaInsets();
  const { data: xp } = useXPProgress();
  const progression = useProgressionSnapshot();
  const { data: leaderboard } = useLeaderboard();
  const { data: records } = usePersonalRecords();
  const { data: challenge } = useWeeklyChallenge();
  const motivation = todayMotivation();
  const userRank = leaderboard?.find((entry) => entry.isCurrentUser);
  const record = records?.[0];
  const xpRatio = xp?.nextLevelXP ? xp.currentXP / xp.nextLevelXP : 0;
  const go = (path: string) => {
    if (Platform.OS !== "web")
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    router.push(path as never);
  };

  return (
    <View style={styles.screen}>
      <ScreenBackground />
      <StatusBar style="light" />
      <WorkoutHeader transparent style={styles.header} />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom + 128, 152) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>LEVEL UP</Text>
        <View style={styles.workoutCard}>
          <LinearGradient
            colors={["rgba(56,189,248,0.14)", "rgba(99,102,241,0.10)", "rgba(255,255,255,0.02)"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />

          <View style={styles.cardHeader}>
            <View style={styles.cardHeaderLeft}>
              <View style={styles.levelIcon}>
                <Zap size={14} color="#38BDF8" strokeWidth={2.6} />
              </View>
              <Text style={styles.cardKicker}>CURRENT LEVEL</Text>
            </View>
            <View style={styles.tierPill}>
              <Medal size={11} color="#7DD3FC" strokeWidth={2.4} />
              <Text style={styles.tierPillText}>
                {progression.tier.displayName.toUpperCase()}
              </Text>
            </View>
          </View>

          <View style={styles.levelRow}>
            <View style={styles.levelCopy}>
              <Text style={styles.level} numberOfLines={1} adjustsFontSizeToFit>
                {xp ? "Level " + xp.currentLevel : "Level —"}
              </Text>
              <Text style={styles.levelSub}>Keep training to level up</Text>
            </View>
            <View style={styles.streak}>
              <Flame size={16} color="#FFB68C" fill="#FFB68C" />
              <View>
                <Text style={styles.streakValue}>{xp?.dayStreak ?? "—"}</Text>
                <Text style={styles.streakText}>DAY STREAK</Text>
              </View>
            </View>
          </View>

          <View style={styles.xpSection}>
            <View style={styles.xpHeading}>
              <Text style={styles.label}>WORKOUT XP</Text>
              <Text style={styles.xpValue}>
                {xp ? (
                  <>
                    {format(xp.currentXP)}
                    <Text style={styles.xpTotal}> / {format(xp.nextLevelXP)} XP</Text>
                  </>
                ) : (
                  "Loading…"
                )}
              </Text>
            </View>
            <LevelXpBar percent={xpRatio * 100} />
            <Text style={styles.xpRemaining}>
              {xp
                ? format(Math.max(0, xp.nextLevelXP - xp.currentXP)) + " XP to next level"
                : " "}
            </Text>
          </View>
        </View>
        <View style={styles.motivation}>
          <Text style={styles.quote}>“</Text>
          <Text style={styles.motivationText}>{motivation}</Text>
        </View>
        <View style={styles.competitionCard}>
          <LinearGradient
            colors={["rgba(255,182,140,0.12)", "rgba(255,255,255,0.02)"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.rankRow}>
            <View>
              <Text style={styles.label}>GLOBAL RANKING</Text>
              <Text style={styles.rank}>
                {userRank ? "#" + userRank.rank : "—"}
              </Text>
            </View>
            <Pressable
              style={styles.rankButton}
              onPress={() => go("/profile/global-rankings")}
            >
              <Crown size={16} color="#FFB68C" />
              <Text style={styles.rankButtonText}>VIEW RANKING</Text>
              <ChevronRight size={15} color="#FFB68C" />
            </Pressable>
          </View>
          <View style={styles.divider} />
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <View style={styles.statLabel}>
                <Trophy size={15} color="#C5C0FF" />
                <Text style={styles.personalLabel}>PERSONAL RECORD</Text>
              </View>
              <Text style={styles.statTitle} numberOfLines={2}>
                {record?.exerciseName ?? "No records yet"}
              </Text>
              {record ? (
                <Text style={styles.statSub}>
                  {record.value} {record.unit} · {record.metric}
                </Text>
              ) : null}
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <View style={styles.statLabel}>
                <Award size={15} color="#FFB68C" />
                <Text style={styles.challengeLabel}>CHALLENGE XP</Text>
              </View>
              <Text style={styles.challengeXP}>
                {userRank ? format(userRank.weeklyXP) + " XP" : "—"}
              </Text>
              <Text style={styles.statSub}>COMPETITIVE TOTAL</Text>
            </View>
          </View>
          <Pressable
            style={styles.challenge}
            onPress={() => go("/workouts/challenges")}
          >
            <View style={styles.challengeTop}>
              <View>
                <Text style={styles.label}>WEEKLY CHALLENGE</Text>
                <Text style={styles.challengeTitle} numberOfLines={1}>
                  {challenge?.title ?? "Loading challenge…"}
                </Text>
              </View>
              <View style={styles.reward}>
                <Text style={styles.rewardText}>
                  +{challenge?.xpReward ?? 0} XP
                </Text>
              </View>
            </View>
            <View style={styles.challengeTrack}>
              <View
                style={[
                  styles.challengeFill,
                  {
                    width: (String(challenge?.percentCompleted ?? 0) +
                      "%") as DimensionValue,
                  },
                ]}
              />
            </View>
            <View style={styles.challengeFooter}>
              <Text style={styles.challengeProgress}>
                {challenge
                  ? String(challenge.completedSegments) +
                    " / " +
                    String(challenge.totalSegments) +
                    " COMPLETE"
                  : " "}
              </Text>
              <ChevronRight size={16} color="#FFB68C" />
            </View>
          </Pressable>
          <Pressable
            style={styles.achievements}
            onPress={() => go("/achievements")}
          >
            <Medal size={16} color="#C5C0FF" />
            <Text style={styles.achievementsText}>VIEW ACHIEVEMENTS</Text>
            <ChevronRight size={15} color="#C5C0FF" />
          </Pressable>
        </View>
        <View style={styles.tracking}>
          <Text style={styles.trackingTitle}>TRACKING</Text>
          <Pressable
            style={styles.navRow}
            onPress={() => go("/weight-progress")}
          >
            <View style={styles.navIcon}>
              <BarChart3 size={18} color="#38BDF8" />
            </View>
            <Text style={styles.navText}>BODY METRICS</Text>
            <ChevronRight size={18} color="#94A3B8" />
          </Pressable>
          <Pressable style={styles.navRow} onPress={() => go("/your-workouts")}>
            <View style={[styles.navIcon, styles.logIcon]}>
              <History size={18} color="#44EAC3" />
            </View>
            <Text style={styles.navText}>WORKOUT LOGS</Text>
            <ChevronRight size={18} color="#94A3B8" />
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#060810" },
  header: { backgroundColor: "transparent" },
  content: { paddingHorizontal: 24, paddingTop: 16, gap: 24 },
  title: {
    ...typography.pageTitle,
    color: "#F6F8FF",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  cardKicker: {
    ...typography.overline,
    color: "#CBD5E1",
  },
  tierPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "rgba(56,189,248,0.10)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.28)",
  },
  tierPillText: {
    ...typography.badge,
    color: "#7DD3FC",
  },
  levelCopy: {
    flex: 1,
    minWidth: 0,
  },
  levelSub: {
    ...typography.caption,
    color: "#7C8BA1",
  },
  xpTotal: {
    ...typography.badge,
    color: "#7C8BA1",
  },
  workoutCard: {
    overflow: "hidden",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.22)",
    backgroundColor: "#111A25",
    padding: 18,
    gap: 16,
  },
  workoutTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  levelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  levelIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(56,189,248,0.10)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.22)",
  },
  label: {
    ...typography.overline,
    color: "#94A3B8",
  },
  level: {
    ...typography.metricLarge,
    color: "#F8FAFC",
  },
  tier: {
    ...typography.badge,
    color: "#7DD3FC",
  },
  streak: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: "rgba(255,182,140,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,182,140,0.22)",
  },
  streakValue: {
    ...typography.metric,
    fontSize: 20,
    lineHeight: 22,
    color: "#FFB68C",
  },
  streakText: {
    ...typography.microTag,
    letterSpacing: 0.6,
    color: "#C8C4D8",
  },
  xpSection: {
    gap: 8,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "rgba(148,163,184,0.10)",
  },
  xpHeading: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: 12,
  },
  xpValue: {
    ...typography.badge,
    color: "#F8FAFC",
    fontVariant: ["tabular-nums"],
    flexShrink: 1,
    textAlign: "right",
  },
  xpRemaining: {
    ...typography.caption,
    color: "#7DD3FC",
  },
  motivation: {
    minHeight: 62,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  quote: {
    color: "#44EAC3",
    fontSize: 28,
    height: 24,
    lineHeight: 31,
    fontWeight: "800",
  },
  motivationText: {
    color: "#E3E1E9",
    textAlign: "center",
    fontSize: 20,
    lineHeight: 25,
    fontWeight: "600",
  },
  competitionCard: {
    overflow: "hidden",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(255,182,140,0.30)",
    backgroundColor: "rgba(255,255,255,0.05)",
    padding: 18,
  },
  rankRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 12,
  },
  rank: {
    color: "#FFF",
    fontSize: 40,
    lineHeight: 44,
    fontWeight: "800",
    letterSpacing: -1,
    marginTop: 2,
  },
  rankButton: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
  },
  rankButtonText: {
    color: "#FFB68C",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.10)",
    marginVertical: 14,
  },
  statsRow: { flexDirection: "row", alignItems: "stretch" },
  stat: { flex: 1, minWidth: 0 },
  statDivider: {
    width: 1,
    marginHorizontal: 12,
    backgroundColor: "rgba(255,255,255,0.10)",
  },
  statLabel: { flexDirection: "row", alignItems: "center", gap: 6 },
  personalLabel: {
    color: "#C5C0FF",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 0.3,
    flexShrink: 1,
  },
  challengeLabel: {
    color: "#FFB68C",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  statTitle: {
    color: "#FFF",
    fontSize: 14,
    lineHeight: 18,
    fontWeight: "800",
    marginTop: 6,
  },
  statSub: {
    color: "#C8C4D8",
    fontSize: 9,
    lineHeight: 14,
    marginTop: 3,
  },
  challengeXP: {
    color: "#FFB68C",
    fontSize: 20,
    lineHeight: 22,
    fontWeight: "800",
    marginTop: 6,
  },
  challenge: {
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.10)",
  },
  challengeTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  challengeTitle: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "800",
    marginTop: 4,
  },
  reward: {
    borderRadius: 99,
    backgroundColor: XP_COLORS.bg,
    borderWidth: 1,
    borderColor: XP_COLORS.border,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  rewardText: {
    color: XP_COLORS.text,
    fontSize: 10,
    fontWeight: "700",
  },
  challengeTrack: {
    height: 8,
    borderRadius: 99,
    overflow: "hidden",
    backgroundColor: "rgba(255,255,255,0.08)",
    marginTop: 14,
  },
  challengeFill: {
    height: "100%",
    borderRadius: 99,
    backgroundColor: "#FFB68C",
  },
  challengeFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 9,
  },
  challengeProgress: {
    color: "#FFB68C",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.7,
  },
  achievements: {
    minHeight: 44,
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
  },
  achievementsText: {
    color: "#C5C0FF",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  tracking: { gap: 10 },
  trackingTitle: {
    color: "#94A3B8",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.2,
    marginBottom: 2,
  },
  navRow: {
    minHeight: 68,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
    backgroundColor: "rgba(255,255,255,0.05)",
    paddingHorizontal: 16,
    gap: 12,
  },
  navIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(56,189,248,0.12)",
  },
  logIcon: { backgroundColor: "rgba(68,234,195,0.12)" },
  navText: {
    flex: 1,
    color: "#E3E1E9",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.6,
  },
});
