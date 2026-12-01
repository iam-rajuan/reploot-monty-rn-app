import { MOCK_PROGRESSION_RULES } from "@/features/progression/progressionRules.mock";
import { AthleteProfile, RankingContextId } from "@/shared/types/progress";
import {
  mockAchievements,
  mockRankingContexts,
  mockXPProgress,
} from "./progress.mock";

/** Small deterministic hash so each mock athlete keeps stable stats. */
const seedOf = (id: string) =>
  [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

const slug = (name: string) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

/**
 * Development stand-in for `GET /athletes/:id`. Builds a public profile from
 * the ranking boards; the backend will return the real values.
 */
export function buildMockAthleteProfile(userId: string): AthleteProfile | null {
  const boards: AthleteProfile["boards"] = {};
  let base: { fullName: string; avatarUrl?: string; isCurrentUser: boolean } | null = null;

  (Object.keys(mockRankingContexts) as RankingContextId[]).forEach((ctx) => {
    const entry = mockRankingContexts[ctx].entries.find((e) => e.userId === userId);
    if (!entry) return;
    boards[ctx] = { rank: entry.rank, score: entry.score };
    base ??= {
      fullName: entry.fullName,
      avatarUrl: entry.avatarUrl,
      isCurrentUser: entry.isCurrentUser,
    };
  });
  if (!base) return null;
  const { fullName, avatarUrl, isCurrentUser } = base;

  const seed = seedOf(userId);
  const tiers = MOCK_PROGRESSION_RULES.tiers;
  const bestScore = Math.max(...Object.values(boards).map((b) => b!.score));
  // Stronger competitors sit in higher tiers.
  const tier = tiers[Math.min(tiers.length - 1, Math.floor(bestScore / 20000))];
  // #1 on any board is the showcase athlete: every achievement unlocked.
  const isChampion = Object.values(boards).some((b) => b!.rank === 1);
  const unlockCount = isChampion
    ? mockAchievements.length
    : Math.max(1, Math.min(mockAchievements.length - 1, 2 + (seed % 6)));
  const achievements = mockAchievements.map((a, i) => {
    if (isCurrentUser) return a;
    if (i < unlockCount) {
      const day = 1 + ((seed + i * 7) % 27);
      return {
        ...a,
        isUnlocked: true,
        progressPercent: 100,
        currentProgress: a.targetProgress ?? a.currentProgress,
        unlockedAt: `2026-${String(9 + (i % 2)).padStart(2, "0")}-${String(day).padStart(2, "0")}T12:00:00Z`,
      };
    }
    const progress = 15 + ((seed >> i) % 70);
    return {
      ...a,
      isUnlocked: false,
      unlockedAt: undefined,
      progressPercent: progress,
      currentProgress: a.targetProgress
        ? Math.floor((a.targetProgress * progress) / 100)
        : a.currentProgress,
    };
  });
  const unlocked = achievements
    .filter((a) => a.isUnlocked)
    .sort((x, y) => new Date(y.unlockedAt ?? 0).getTime() - new Date(x.unlockedAt ?? 0).getTime());
  const code = `${String.fromCharCode(65 + (seed % 26))}${String.fromCharCode(65 + ((seed >> 5) % 26))}-${1000 + (seed % 9000)}`;

  return {
    userId,
    fullName,
    avatarUrl,
    isCurrentUser,
    athleteCode: code,
    profileUrl: `https://reploot.app/athlete/${slug(fullName)}?id=${code}`,
    level: isCurrentUser ? mockXPProgress.currentLevel : 12 + (seed % 48),
    levelXp: isCurrentUser ? mockXPProgress.currentXP : 400 + (seed % 2200),
    nextLevelXp: isCurrentUser ? mockXPProgress.nextLevelXP : 3000,
    tierName: tier.displayName,
    tierColor: tier.color,
    dayStreak: isCurrentUser ? mockXPProgress.dayStreak : 2 + (seed % 40),
    totalWorkouts: isCurrentUser ? mockXPProgress.totalWorkoutsCompleted : 20 + (seed % 180),
    memberSince: `${MONTHS[seed % 12]} ${2024 + (seed % 2)}`,
    badges: unlocked,
    achievements,
    boards,
  };
}
