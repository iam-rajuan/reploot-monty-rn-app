import { CustomHeader } from "@/shared/components/navigation/CustomHeader";
import { useRankingContext } from "@/hooks/queries/useProgress";
import { LeaderboardEntry, RankingContextId } from "@/shared/types/progress";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Clock3, Gamepad2, ShieldCheck } from "lucide-react-native";
import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "@/shared/components/typography";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  GlobalSearchResults,
  LeaderboardList,
  SearchInput,
  StandingCard,
  WorkoutTabs,
} from "@/features/rankings";
import { typography } from "@/theme/typography";
import { ScreenBackground } from "@/shared/components/layout/ScreenBackground";

export default function GlobalRankingsRoute() {
  const router = useRouter();
  const params = useLocalSearchParams<{ context?: string }>();
  const insets = useSafeAreaInsets();
  const initialContext: RankingContextId =
    params.context === "home" ? "home" : "gym";
  const [activeTab, setActiveTab] = useState<RankingContextId>(initialContext);
  const [search, setSearch] = useState("");
  // Both boards are loaded so search can cover Gym and Home together.
  const gymQuery = useRankingContext("gym");
  const homeQuery = useRankingContext("home");
  const { data, isLoading } = activeTab === "home" ? homeQuery : gymQuery;
  const entries = data?.entries ?? [];
  const currentUser = entries.find((entry) => entry.isCurrentUser);
  const isSearching = search.trim().length > 0;
  // A board whose scoring is still pending has no ranks to search.
  const searchableEntries = (ctx?: typeof data) =>
    ctx && ctx.scoringStatus !== "pending" ? ctx.entries : [];

  const handleTabChange = (tab: string) => {
    setActiveTab(tab === "home" ? "home" : "gym");
  };

  const handleProfilePress = (
    entry: LeaderboardEntry,
    context: RankingContextId = activeTab,
  ) => {
    if (entry.isCurrentUser) router.push("/(tabs)/profile");
    else
      router.push({
        pathname: "/profile/athlete" as any,
        params: { userId: entry.userId, context },
      });
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(tabs)/profile");
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScreenBackground />

      <CustomHeader
        titleVariant="text"
        title=""
        showBackButton={true}
        onPressBack={handleBack}
        showNotifications={true}
        showAvatar={true}
        transparent={true}
      />

      <KeyboardAwareScrollView
        bottomOffset={16}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom + 40, 60) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.titleSection}>
          <View style={styles.titleEyebrow}>
            <Gamepad2 size={14} color="#38EDD8" />
            <Text style={styles.titleEyebrowText}>CHALLENGE ARENA</Text>
            <View style={styles.mockPill}>
              <Text style={styles.mockPillText}>MOCK DATA</Text>
            </View>
          </View>
          <View style={styles.maskedTitleWrapper}>
            <View style={styles.maskedTitleView}>
              <View style={styles.maskWrapper}>
                <Text
                  style={[styles.mainTitle, { color: "#F6F8FF" }]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  RANKINGS
                </Text>
              </View>
            </View>
          </View>
        </View>

        <SearchInput value={search} onChangeText={setSearch} />

        {isSearching ? (
          <GlobalSearchResults
            query={search}
            gymEntries={searchableEntries(gymQuery.data)}
            homeEntries={searchableEntries(homeQuery.data)}
            preferredContext={activeTab}
            onSelect={handleProfilePress}
          />
        ) : (
          <>
            <WorkoutTabs activeTab={activeTab} setActiveTab={handleTabChange} />
            {data?.scoringStatus === "pending" ? (
              <View style={styles.pendingCard}>
                <View style={styles.pendingIcon}>
                  <Clock3 size={24} color="#38EDD8" />
                </View>
                <Text style={styles.pendingKicker}>HOME CHALLENGE RANKING</Text>
                <Text style={styles.pendingTitle}>SCORING RULES IN REVIEW</Text>
                <Text style={styles.pendingBody}>
                  This ranking space is ready for Home challenges. Results will
                  stay separate from Gym rankings, and no comparison formula
                  will be shown until the backend rule is approved.
                </Text>
                <View style={styles.pendingSafety}>
                  <ShieldCheck size={14} color="#A7F3E8" />
                  <Text style={styles.pendingSafetyText}>
                    NO PLACEHOLDER CONVERSION APPLIED
                  </Text>
                </View>
              </View>
            ) : isLoading ? (
              <Text style={styles.loading}>SYNCING RANKING...</Text>
            ) : (
              <>
                <StandingCard
                  entry={currentUser}
                  entries={entries}
                  scoreLabel={data?.scoreLabel}
                  scoreUnit={data?.scoreUnit ?? "XP"}
                />
                <LeaderboardList
                  entries={entries}
                  scoreUnit={data?.scoreUnit ?? "XP"}
                  onSelectEntry={(entry) => handleProfilePress(entry)}
                />
              </>
            )}
          </>
        )}
      </KeyboardAwareScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#090A10",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  titleSection: {
    marginTop: 2,
    marginBottom: 18,
  },
  titleEyebrow: { flexDirection: "row", alignItems: "center", marginBottom: 7 },
  titleEyebrowText: {
    ...typography.overline,
    color: "#38EDD8",
    marginLeft: 7,
  },
  mockPill: {
    marginLeft: "auto",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.2)",
    backgroundColor: "rgba(15,23,42,0.6)",
  },
  mockPillText: {
    ...typography.microTag,
    color: "#64748B",
    letterSpacing: 0.8,
  },
  maskedTitleWrapper: {
    height: 40,
    width: "100%",
  },
  maskedTitleView: {
    flex: 1,
    width: "100%",
  },
  maskWrapper: {
    backgroundColor: "transparent",
    flex: 1,
    justifyContent: "center",
  },
  mainTitle: {
    ...typography.pageTitle,
    color: "#FFFFFF",
  },
  pendingCard: {
    alignItems: "center",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.18)",
    backgroundColor: "#111A25",
    paddingHorizontal: 22,
    paddingVertical: 28,
    marginBottom: 20,
  },
  pendingIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(56,237,216,0.1)",
    borderWidth: 1,
    borderColor: "rgba(56,237,216,0.22)",
    marginBottom: 16,
  },
  pendingKicker: {
    ...typography.overline,
    color: "#38EDD8",
    marginBottom: 6,
  },
  pendingTitle: {
    ...typography.cardTitle,
    fontSize: 18,
    lineHeight: 24,
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: 8,
  },
  pendingBody: {
    ...typography.caption,
    lineHeight: 18,
    color: "#94A3B8",
    textAlign: "center",
  },
  pendingSafety: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 18,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: "rgba(56,237,216,0.08)",
    borderWidth: 1,
    borderColor: "rgba(56,237,216,0.2)",
  },
  pendingSafetyText: {
    ...typography.microTag,
    color: "#A7F3E8",
    letterSpacing: 0.6,
    marginLeft: 6,
  },
  loading: {
    ...typography.overline,
    color: "#94A3B8",
    textAlign: "center",
    padding: 24,
  },
});
