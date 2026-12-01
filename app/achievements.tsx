import { WorkoutHeader } from "@/features/workouts";
import { XpBadge } from "@/shared/components/ui/XpBadge";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import {
  AthleteAchievementsView,
  BadgeGrid,
  SectionHeader,
} from "@/features/profile/components/AthleteAchievementsView";
import { useAchievements } from "@/hooks/queries/useProgress";
import { StatusBar } from "expo-status-bar";
import { ArrowRight, Award, Check, Lock } from "lucide-react-native";
import React, { useMemo } from "react";
import {
  Dimensions,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { Text } from "@/shared/components/typography";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { typography } from "@/theme/typography";
import { XP_COLORS } from "@/theme/xp";
import { badgeIconFor } from "@/shared/constants/badgeIcons";
import { Achievement } from "@/shared/types/progress";
import { ScreenBackground } from "@/shared/components/layout/ScreenBackground";

// One accent for the whole page.
const ACCENT = "#38BDF8";
const ACCENT_SOFT = "#7DD3FC";
const BUTTON_GRADIENT = ["#38BDF8", "#0EA5E9", "#0284C7"] as const;
const SHEEN = ["rgba(255,255,255,0.22)", "rgba(255,255,255,0)"] as const;
const SURFACE_WASH = [
  "rgba(56,189,248,0.12)",
  "rgba(139,92,246,0.06)",
  "rgba(255,255,255,0.02)",
] as const;


// 3 equal columns inside the 20px page padding.
const BADGE_GAP = 10;

/** What a badge's progress counts, for the Next Up card. */
const PROGRESS_UNIT: Record<Achievement["category"], string> = {
  streak: "DAYS",
  workout: "WORKOUTS",
  accuracy: "SETS",
  nutrition: "DAYS",
  level: "WORKOUTS",
  special: "STEPS",
};
const BADGE_WIDTH = Math.floor((Dimensions.get("window").width - 40 - BADGE_GAP * 2) / 3);




export default function AchievementsRoute() {
  // `?userId=` shows another athlete's achievements (read-only).
  const { userId } = useLocalSearchParams<{ userId?: string }>();
  if (userId) return <AthleteAchievementsView userId={userId} />;
  return <AchievementsScreen />;
}

function AchievementsScreen() {
  const insets = useSafeAreaInsets();
  const { data: achievements } = useAchievements();
  const { unlocked, locked } = useMemo(() => {
    const all = achievements ?? [];
    return {
      unlocked: all
        .filter((a) => a.isUnlocked)
        .sort(
          (x, y) => new Date(y.unlockedAt ?? 0).getTime() - new Date(x.unlockedAt ?? 0).getTime(),
        ),
      locked: all
        .filter((a) => !a.isUnlocked)
        .sort((x, y) => y.progressPercent - x.progressPercent),
    };
  }, [achievements]);
  const total = unlocked.length + locked.length;
  // Closest locked badge (locked is sorted by progress, highest first).
  const next = locked[0];
  const allDone = total > 0 && !next;

  const triggerHaptic = (
    style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light,
  ) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(style).catch(() => {});
    }
  };

  const handleGoToProfile = () => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
    // `navigate` returns to the existing tabs and selects Profile instead of
    // stacking a second copy (this page is usually opened from Profile).
    router.navigate("/(tabs)/profile");
  };

  return (
    <View style={styles.screen}>
      <ScreenBackground />
      <StatusBar style="light" />

      {/* Unified WorkoutHeader with back button enabled */}
      <WorkoutHeader
        transparent={true}
        showBackButton={true}
        onPressBack={() => {
          triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
          router.canGoBack()
            ? router.back()
            : router.replace("/(tabs)/progress");
        }}
      />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContainer,
          { paddingBottom: Math.max(insets.bottom + 28, 40) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.titleSection}>
          <Text style={styles.categoryBadge}>ACHIEVEMENTS</Text>
          <Text style={styles.mainTitle} numberOfLines={1} adjustsFontSizeToFit>
            UNLOCK NEXT LEVEL
          </Text>
        </View>

        {/* Next up: the badge closest to unlocking, from live data */}
        {total > 0 ? (
          <View style={styles.card}>
            <LinearGradient
              colors={SURFACE_WASH}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            />
            <View style={styles.milestoneRow}>
              <View style={styles.milestoneMedal}>
                <Image
                  source={badgeIconFor(next ? next.iconType ?? next.iconName : "trophy")}
                  style={styles.milestoneIcon}
                  contentFit="contain"
                />
              </View>
              <View style={styles.milestoneCopy}>
                <Text style={styles.kicker}>{next ? "NEXT UP" : "COLLECTION COMPLETE"}</Text>
                <Text style={styles.milestoneTitle} numberOfLines={1}>
                  {next ? next.title : "All badges unlocked"}
                </Text>
                <View style={styles.milestoneMeta}>
                  <View style={styles.donePill}>
                    {next ? null : <Check size={10} color="#FFFFFF" strokeWidth={3.4} />}
                    <Text style={styles.donePillText}>
                      {next ? `${next.progressPercent}% DONE` : "COMPLETE"}
                    </Text>
                  </View>
                  <XpBadge
                    label={next ? next.xpReward : unlocked.reduce((sum, a) => sum + a.xpReward, 0)}
                    size="sm"
                  />
                </View>
              </View>
            </View>

            <View style={styles.progressBlock}>
              <View style={styles.progressLabels}>
                <Text style={styles.progressLabel}>
                  {next ? PROGRESS_UNIT[next.category] : "BADGES"}
                </Text>
                <Text style={styles.progressValue}>
                  {next && next.targetProgress ? (
                    <>
                      {next.currentProgress ?? 0}
                      <Text style={styles.progressTotal}> / {next.targetProgress}</Text>
                    </>
                  ) : next ? (
                    `${next.progressPercent}%`
                  ) : (
                    <>
                      {unlocked.length}
                      <Text style={styles.progressTotal}> / {total}</Text>
                    </>
                  )}
                </Text>
              </View>
              <View style={styles.progressBarTrack}>
                <LinearGradient
                  colors={["#6366F1", "#4F9DFB", "#38BDF8"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[
                    styles.progressBarFill,
                    { width: `${Math.max(3, next ? next.progressPercent : 100)}%` },
                  ]}
                />
              </View>
            </View>
          </View>
        ) : null}

        {/* Unlocked badges */}
        <SectionHeader Icon={Award} title="UNLOCKED BADGES" count={unlocked.length} />
        {unlocked.length ? (
          <BadgeGrid achievements={unlocked} />
        ) : (
          <Text style={styles.emptyText}>Complete your first workout to earn a badge.</Text>
        )}

        {/* Still locked, closest to unlocking first */}
        {locked.length ? (
          <>
            <SectionHeader Icon={Lock} title="IN PROGRESS" count={locked.length} />
            <BadgeGrid achievements={locked} />
          </>
        ) : null}

        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.primaryBtn}
          onPress={handleGoToProfile}
          accessibilityRole="button"
          accessibilityLabel="View my profile"
        >
          <LinearGradient
            colors={BUTTON_GRADIENT}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <LinearGradient
            colors={SHEEN}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.primarySheen}
            pointerEvents="none"
          />
          <Text style={styles.primaryBtnText}>VIEW MY PROFILE</Text>
          <View style={styles.primaryTrail}>
            <ArrowRight size={14} color="#FFFFFF" strokeWidth={2.6} />
          </View>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#060810",
  },
  scrollContainer: {
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  titleSection: {
    marginTop: 4,
    marginBottom: 18,
    gap: 4,
  },
  categoryBadge: {
    ...typography.overline,
    fontSize: 11,
    lineHeight: 16,
    color: ACCENT_SOFT,
  },
  mainTitle: {
    ...typography.pageTitle,
    color: "#F6F8FF",
  },

  // Milestone card
  card: {
    backgroundColor: "#111A25",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.18)",
    padding: 16,
    gap: 16,
    marginBottom: 24,
    overflow: "hidden",
  },
  milestoneRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  milestoneMedal: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(56,189,248,0.12)",
    borderWidth: 2,
    borderColor: "rgba(56,189,248,0.45)",
  },
  milestoneIcon: {
    width: 40,
    height: 40,
  },
  milestoneCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  kicker: {
    ...typography.overline,
    color: ACCENT_SOFT,
  },
  milestoneTitle: {
    ...typography.metric,
    color: "#F8FAFC",
  },
  milestoneMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 2,
  },
  donePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: "#0EA5E9",
  },
  donePillText: {
    ...typography.badge,
    color: "#FFFFFF",
  },
  progressBlock: {
    gap: 8,
  },
  progressLabels: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
  },
  progressLabel: {
    ...typography.overline,
    color: "#7C8BA1",
  },
  progressValue: {
    ...typography.cardTitle,
    fontSize: 14,
    lineHeight: 18,
    color: "#F8FAFC",
    fontVariant: ["tabular-nums"],
  },
  progressTotal: {
    ...typography.caption,
    color: "#7C8BA1",
  },
  progressBarTrack: {
    height: 10,
    borderRadius: 999,
    overflow: "hidden",
    backgroundColor: "rgba(148,163,184,0.12)",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.10)",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 999,
  },

  // Section
  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 14,
  },
  sectionLeft: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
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
  pill: {
    minWidth: 28,
    alignItems: "center",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "rgba(56,189,248,0.10)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.25)",
  },
  pillText: {
    ...typography.badge,
    color: ACCENT_SOFT,
  },

  // Badges
  badgesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: BADGE_GAP,
    marginBottom: 24,
  },
  badgeCard: {
    width: BADGE_WIDTH,
    alignItems: "center",
    gap: 8,
    paddingTop: 14,
    paddingBottom: 12,
    paddingHorizontal: 6,
    borderRadius: 20,
    backgroundColor: "#111A25",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.16)",
  },
  badgeRing: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "rgba(56,189,248,0.45)",
    backgroundColor: "rgba(56,189,248,0.06)",
  },
  badgeInner: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(56,189,248,0.14)",
  },
  badgeIcon: {
    width: 36,
    height: 36,
  },
  badgeCheck: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0EA5E9",
    borderWidth: 2,
    borderColor: "#111A25",
  },
  badgeName: {
    ...typography.caption,
    fontWeight: "600",
    color: "#E2E8F0",
    textAlign: "center",
    minHeight: 32,
  },

  emptyText: {
    ...typography.bodySmall,
    color: "#64748B",
    marginBottom: 24,
  },

  // Button
  primaryBtn: {
    height: 52,
    borderRadius: 16,
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    ...Platform.select({
      ios: {
        shadowColor: ACCENT,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 14,
      },
      web: { boxShadow: "0 8px 22px rgba(56,189,248,0.28)" } as any,
      default: {},
    }),
  },
  primarySheen: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "55%",
  },
  primaryBtnText: {
    ...typography.button,
    letterSpacing: 1,
    color: "#FFFFFF",
  },
  primaryTrail: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.2)",
  },
});
