import { WorkoutHeader } from "@/features/workouts";
import { useAthleteProfile } from "@/hooks/queries/useProgress";
import { ScreenBackground } from "@/shared/components/layout/ScreenBackground";
import { Text } from "@/shared/components/typography";
import { badgeIconFor } from "@/shared/constants/badgeIcons";
import { Achievement } from "@/shared/types/progress";
import { typography } from "@/theme/typography";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Award, Check, Crown, Lock, Sparkles } from "lucide-react-native";
import React, { useMemo } from "react";
import {
  ActivityIndicator,
  Dimensions,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const ACCENT = "#38BDF8";
const ACCENT_SOFT = "#7DD3FC";
const GOLD = "#FFD166";
const SURFACE_WASH = [
  "rgba(56,189,248,0.12)",
  "rgba(139,92,246,0.06)",
  "rgba(255,255,255,0.02)",
] as const;
const CHAMPION_WASH = [
  "rgba(255,209,102,0.14)",
  "rgba(56,189,248,0.06)",
  "rgba(255,255,255,0.02)",
] as const;
const RING = ["#7DD3FC", "#38BDF8", "#6366F1"] as const;

// 3 equal columns inside the 20px page padding.
const BADGE_GAP = 10;
const BADGE_WIDTH = Math.floor((Dimensions.get("window").width - 40 - BADGE_GAP * 2) / 3);

const fmt = (n: number) => n.toLocaleString("en-US");
const unlockedOn = (iso?: string) =>
  iso
    ? new Date(iso)
        .toLocaleDateString("en-US", { month: "short", day: "numeric" })
        .toUpperCase()
    : "";

/**
 * Read-only achievements for another athlete (opened from their profile's
 * VIEW ALL). Summary, unlocked badges, then the ones still in progress.
 */
export function AthleteAchievementsView({ userId }: { userId: string }) {
  const insets = useSafeAreaInsets();
  const { data: athlete, isLoading } = useAthleteProfile(userId);

  const { unlocked, locked, earnedXp } = useMemo(() => {
    const all = athlete?.achievements ?? [];
    const u = all
      .filter((a) => a.isUnlocked)
      .sort((x, y) => new Date(y.unlockedAt ?? 0).getTime() - new Date(x.unlockedAt ?? 0).getTime());
    const l = all.filter((a) => !a.isUnlocked).sort((x, y) => y.progressPercent - x.progressPercent);
    return { unlocked: u, locked: l, earnedXp: u.reduce((sum, a) => sum + a.xpReward, 0) };
  }, [athlete]);

  const total = unlocked.length + locked.length;
  const percent = total ? Math.round((unlocked.length / total) * 100) : 0;
  const isComplete = total > 0 && locked.length === 0;

  return (
    <View style={styles.screen}>
      <ScreenBackground />
      <StatusBar style="light" />
      <WorkoutHeader
        transparent
        showBackButton
        onPressBack={() => (router.canGoBack() ? router.back() : router.replace("/profile/global-rankings"))}
      />

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={ACCENT} />
        </View>
      ) : !athlete ? (
        <View style={styles.center}>
          <Text style={styles.emptyTitle}>ATHLETE NOT FOUND</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[
            styles.scrollContainer,
            { paddingBottom: Math.max(insets.bottom + 28, 40) },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.titleSection}>
            <Text style={styles.categoryBadge} numberOfLines={1}>
              {athlete.fullName.toUpperCase()}
            </Text>
            <Text style={styles.mainTitle} numberOfLines={1} adjustsFontSizeToFit>
              ACHIEVEMENTS
            </Text>
          </View>

          {/* Summary */}
          <View style={[styles.card, isComplete && styles.cardChampion]}>
            <LinearGradient
              colors={isComplete ? CHAMPION_WASH : SURFACE_WASH}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            />
            <View style={styles.summaryRow}>
              <LinearGradient colors={RING} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.avatarRing}>
                <Image cachePolicy="memory-disk" source={{ uri: athlete.avatarUrl }} style={styles.avatar} />
              </LinearGradient>
              <View style={styles.summaryCopy}>
                <Text style={styles.kicker}>COLLECTION</Text>
                <Text style={styles.summaryValue}>
                  {unlocked.length}
                  <Text style={styles.summaryTotal}> / {total} unlocked</Text>
                </Text>
              </View>
              {isComplete ? (
                <View style={styles.completePill}>
                  <Crown size={11} color="#3A2A00" strokeWidth={2.6} />
                  <Text style={styles.completeText}>ALL UNLOCKED</Text>
                </View>
              ) : (
                <Text style={styles.percent}>{percent}%</Text>
              )}
            </View>

            <View style={styles.track}>
              <LinearGradient
                colors={isComplete ? ["#FFE29A", GOLD, "#F59E0B"] : ["#6366F1", "#4F9DFB", ACCENT]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.fill, { width: `${Math.max(3, percent)}%` }]}
              />
            </View>

            <View style={styles.summaryFooter}>
              <Sparkles size={12} color={isComplete ? GOLD : ACCENT_SOFT} strokeWidth={2.4} />
              <Text style={styles.footerText}>
                <Text style={styles.footerStrong}>{fmt(earnedXp)} XP</Text> earned from badges
              </Text>
            </View>
          </View>

          {/* Unlocked */}
          <SectionHeader Icon={Award} title="UNLOCKED BADGES" count={unlocked.length} />
          {unlocked.length ? (
            <View style={styles.grid}>
              {unlocked.map((a) => (
                <BadgeTile key={a.id} achievement={a} />
              ))}
            </View>
          ) : (
            <Text style={styles.emptyText}>No badges unlocked yet.</Text>
          )}

          {/* In progress */}
          {locked.length ? (
            <>
              <SectionHeader Icon={Lock} title="IN PROGRESS" count={locked.length} />
              <View style={styles.grid}>
                {locked.map((a) => (
                  <BadgeTile key={a.id} achievement={a} />
                ))}
              </View>
            </>
          ) : null}
        </ScrollView>
      )}
    </View>
  );
}

export function SectionHeader({
  Icon,
  title,
  count,
}: {
  Icon: typeof Award;
  title: string;
  count: number;
}) {
  return (
    <View style={styles.sectionRow}>
      <View style={styles.sectionLeft}>
        <View style={styles.iconChip}>
          <Icon size={14} color={ACCENT} strokeWidth={2.4} />
        </View>
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      <View style={styles.pill}>
        <Text style={styles.pillText}>{count}</Text>
      </View>
    </View>
  );
}

export function BadgeTile({ achievement: a }: { achievement: Achievement }) {
  const done = a.isUnlocked;
  return (
    <View
      style={[styles.badgeCard, !done && styles.badgeCardLocked]}
      accessible
      accessibilityLabel={
        done
          ? `${a.title}, unlocked ${unlockedOn(a.unlockedAt)}`
          : `${a.title}, locked, ${a.progressPercent}% complete`
      }
    >
      <View style={[styles.badgeRing, !done && styles.badgeRingLocked]}>
        <View style={[styles.badgeInner, !done && styles.badgeInnerLocked]}>
          <Image cachePolicy="memory-disk"
            source={badgeIconFor(a.iconType ?? a.iconName)}
            style={[styles.badgeIcon, !done && styles.badgeIconLocked]}
            contentFit="contain"
          />
        </View>
        <View style={[styles.badgeCheck, !done && styles.badgeLock]}>
          {done ? (
            <Check size={9} color="#FFFFFF" strokeWidth={3.6} />
          ) : (
            <Lock size={8} color="#CBD5E1" strokeWidth={3} />
          )}
        </View>
      </View>
      <Text style={[styles.badgeName, !done && styles.badgeNameLocked]} numberOfLines={2}>
        {a.title}
      </Text>
      {done ? (
        <Text style={styles.badgeMeta}>{unlockedOn(a.unlockedAt)}</Text>
      ) : (
        <View style={styles.miniTrack}>
          <View style={[styles.miniFill, { width: `${Math.max(4, a.progressPercent)}%` }]} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#060810" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  scrollContainer: { paddingHorizontal: 20, paddingTop: 4 },
  titleSection: { marginTop: 4, marginBottom: 18, gap: 4 },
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

  card: {
    backgroundColor: "#111A25",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.18)",
    padding: 16,
    gap: 14,
    marginBottom: 24,
    overflow: "hidden",
  },
  cardChampion: { borderColor: "rgba(255,209,102,0.35)" },
  summaryRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  avatarRing: { width: 52, height: 52, borderRadius: 18, padding: 2 },
  avatar: { flex: 1, borderRadius: 16, backgroundColor: "#0D141E" },
  summaryCopy: { flex: 1, minWidth: 0, gap: 2 },
  kicker: { ...typography.overline, color: "#94A3B8" },
  summaryValue: {
    ...typography.metric,
    color: "#F8FAFC",
    fontVariant: ["tabular-nums"],
  },
  summaryTotal: { ...typography.bodySmall, color: "#94A3B8" },
  percent: {
    ...typography.metric,
    color: ACCENT_SOFT,
    fontVariant: ["tabular-nums"],
  },
  completePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: GOLD,
  },
  completeText: { ...typography.badge, color: "#3A2A00" },
  track: {
    height: 8,
    borderRadius: 999,
    overflow: "hidden",
    backgroundColor: "rgba(148,163,184,0.12)",
  },
  fill: { height: "100%", borderRadius: 999 },
  summaryFooter: { flexDirection: "row", alignItems: "center", gap: 6 },
  footerText: { ...typography.caption, color: "#94A3B8" },
  footerStrong: { ...typography.caption, fontWeight: "700", color: "#E2E8F0" },

  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 14,
  },
  sectionLeft: { flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: 10 },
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
  sectionTitle: { ...typography.sectionTitle, color: "#E5EEF8" },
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
  pillText: { ...typography.badge, color: ACCENT_SOFT },

  grid: { flexDirection: "row", flexWrap: "wrap", gap: BADGE_GAP, marginBottom: 24 },
  badgeCard: {
    width: BADGE_WIDTH,
    alignItems: "center",
    gap: 6,
    paddingTop: 14,
    paddingBottom: 12,
    paddingHorizontal: 6,
    borderRadius: 20,
    backgroundColor: "#111A25",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.16)",
  },
  badgeCardLocked: {
    backgroundColor: "rgba(17,26,37,0.6)",
    borderColor: "rgba(148,163,184,0.12)",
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
  badgeRingLocked: {
    borderColor: "rgba(148,163,184,0.22)",
    backgroundColor: "rgba(148,163,184,0.04)",
  },
  badgeInner: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(56,189,248,0.14)",
  },
  badgeInnerLocked: { backgroundColor: "rgba(148,163,184,0.08)" },
  badgeIcon: { width: 36, height: 36 },
  badgeIconLocked: { opacity: 0.35 },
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
  badgeLock: { backgroundColor: "#334155" },
  badgeName: {
    ...typography.caption,
    fontWeight: "600",
    color: "#E2E8F0",
    textAlign: "center",
    minHeight: 32,
  },
  badgeNameLocked: { color: "#94A3B8" },
  badgeMeta: {
    ...typography.microTag,
    color: "#64748B",
    letterSpacing: 0.8,
  },
  miniTrack: {
    width: "70%",
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
    backgroundColor: "rgba(148,163,184,0.14)",
    marginTop: 3,
  },
  miniFill: { height: "100%", borderRadius: 2, backgroundColor: "#64748B" },
  emptyText: { ...typography.bodySmall, color: "#64748B", marginBottom: 24 },
  emptyTitle: { ...typography.sectionTitle, color: "#FFFFFF" },
});

/** 3-column badge grid used by both achievements views. */
export function BadgeGrid({ achievements }: { achievements: Achievement[] }) {
  return (
    <View style={styles.grid}>
      {achievements.map((a) => (
        <BadgeTile key={a.id} achievement={a} />
      ))}
    </View>
  );
}
