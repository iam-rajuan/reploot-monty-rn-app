import { AthleteRankingsCard } from "@/features/profile/components/AthleteRankingsCard";
import { QRCodeCard } from "@/features/profile/components/QRCodeCard";
import { ProfileCardView } from "@/features/profile/components/TopProfileCard";
import { useAthleteProfile, useRankingContext } from "@/hooks/queries/useProgress";
import { ScreenBackground } from "@/shared/components/layout/ScreenBackground";
import { CustomHeader } from "@/shared/components/navigation/CustomHeader";
import { Text } from "@/shared/components/typography";
import { AthleteBoardStanding, RankingContextId } from "@/shared/types/progress";
import { typography } from "@/theme/typography";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { UserX } from "lucide-react-native";
import React, { useEffect } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/**
 * Public profile of another athlete, opened from Rankings (leaderboard or
 * search). Mirrors the signed-in Profile tab's design but shows only public
 * information: no edit, plan, payments or settings.
 */
export default function AthleteProfileRoute() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { userId, context } = useLocalSearchParams<{ userId?: string; context?: string }>();
  const board: RankingContextId = context === "home" ? "home" : "gym";
  const { data: athlete, isLoading } = useAthleteProfile(userId);

  // Viewer's own standing, for the "ahead of / behind you" comparison.
  const gym = useRankingContext("gym");
  const home = useRankingContext("home");
  const viewerBoards: Partial<Record<RankingContextId, AthleteBoardStanding>> = {};
  for (const [id, q] of [["gym", gym], ["home", home]] as const) {
    const me = q.data?.entries.find((e) => e.isCurrentUser);
    if (me) viewerBoards[id] = { rank: me.rank, score: me.score };
  }

  // Your own entry belongs on the Profile tab, not a public view of yourself.
  useEffect(() => {
    if (athlete?.isCurrentUser) router.replace("/(tabs)/profile");
  }, [athlete?.isCurrentUser, router]);

  const goBack = () =>
    router.canGoBack() ? router.back() : router.replace("/profile/global-rankings");

  const boardStanding = athlete?.boards[board] ?? athlete?.boards.gym ?? athlete?.boards.home;

  return (
    <View style={styles.screen}>
      <ScreenBackground />
      <StatusBar style="light" />
      <CustomHeader
        titleVariant="text"
        title=""
        showBackButton
        onPressBack={goBack}
        showNotifications
        showAvatar
        transparent
      />

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color="#38BDF8" />
        </View>
      ) : !athlete ? (
        <View style={styles.center}>
          <View style={styles.missingIcon}>
            <UserX size={24} color="#94A3B8" />
          </View>
          <Text style={styles.missingTitle}>ATHLETE NOT FOUND</Text>
          <Text style={styles.missingBody}>
            This profile may have been removed or is no longer ranked.
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom + 40, 60) },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.titleSection}>
            <Text style={styles.categoryBadge}>COMMUNITY</Text>
            <Text style={styles.mainTitle} numberOfLines={1} adjustsFontSizeToFit>
              ATHLETE PROFILE
            </Text>
          </View>

          <ProfileCardView
            name={athlete.fullName}
            avatarUrl={athlete.avatarUrl}
            kicker={`MEMBER SINCE ${athlete.memberSince}`}
            tierLabel={athlete.tierName}
            dayStreak={athlete.dayStreak}
            stats={[
              { key: "level", value: athlete.level, label: "LEVEL" },
              {
                key: "rank",
                value: boardStanding ? `#${boardStanding.rank}` : "—",
                label: "GLOBAL RANK",
              },
              { key: "workouts", value: athlete.totalWorkouts, label: "WORKOUTS" },
            ]}
            xp={{ current: athlete.levelXp, next: athlete.nextLevelXp }}
            badges={athlete.badges}
            onPressBadges={() =>
              router.push({ pathname: "/profile/athlete-achievements", params: { userId: athlete.userId } })
            }
          />

          <AthleteRankingsCard
            boards={athlete.boards}
            viewerBoards={viewerBoards}
          />

          <QRCodeCard
            athlete={{
              name: athlete.fullName,
              athleteCode: athlete.athleteCode,
              profileUrl: athlete.profileUrl,
              level: athlete.level,
              tier: athlete.tierName,
            }}
          />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#060810",
  },
  scrollContent: {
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
    color: "#7DD3FC",
  },
  mainTitle: {
    ...typography.pageTitle,
    color: "#F6F8FF",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    gap: 8,
  },
  missingIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(148,163,184,0.10)",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.2)",
    marginBottom: 6,
  },
  missingTitle: {
    ...typography.sectionTitle,
    color: "#FFFFFF",
  },
  missingBody: {
    ...typography.caption,
    color: "#94A3B8",
    textAlign: "center",
  },
});
