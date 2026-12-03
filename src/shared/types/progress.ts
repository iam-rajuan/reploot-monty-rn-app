/**
 * REPLOOT Progress, Gamification & Analytics Domain Models
 */

export type TierLevel = "Bronze" | "Silver" | "Gold" | "Elite" | "Master";

export interface TierConfig {
  name: TierLevel;
  minXP: number;
  badgeColor: string;
  glowColor: string;
}

export interface XPProgress {
  currentLevel: number;
  currentXP: number;
  nextLevelXP: number;
  tier: TierLevel;
  dayStreak: number;
  totalWorkoutsCompleted: number;
  seasonXP: number;
  globalRank: number;
  xpToNextTier: number;
  tierProgressPercent: number;
}

export interface WeightEntry {
  id: string;
  weightKg: number;
  date: string;
  notes?: string;
}

export type BadgeIconType =
  | "medal"
  | "lightning"
  | "drop"
  | "flame"
  | "arm"
  | "salad"
  | "ribbon"
  | "lifter"
  | "trophy";

export interface Achievement {
  id: string;
  title: string;
  description: string;
  category: "streak" | "workout" | "accuracy" | "nutrition" | "level" | "special";
  isUnlocked: boolean;
  unlockedAt?: string;
  iconName: string;
  iconType?: BadgeIconType;
  glowColor?: string;
  xpReward: number;
  progressPercent: number;
  currentProgress?: number;
  targetProgress?: number;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  fullName: string;
  avatarUrl?: string;
  score: number;
  weeklyXP: number;
  isCurrentUser: boolean;
}

export type RankingContextId = "gym" | "home";

export interface RankingContext {
  id: RankingContextId;
  title: string;
  scoreLabel: string;
  scoreUnit: string;
  scoringStatus: "configured" | "pending";
  developmentData: boolean;
  entries: LeaderboardEntry[];
}

export interface PersonalRecord {
  id: string;
  exerciseName: string;
  category: string;
  metric: string;
  value: string;
  unit?: string;
  date: string;
  peakStatus?: "PEAK" | "OPTIMAL" | "RECORD";
}

export interface ProgressReport {
  period: "daily" | "weekly" | "monthly";
  totalWorkouts: number;
  totalDurationMinutes: number;
  totalCaloriesBurned: number;
  averageAccuracyPercent: number;
  aiInsights: string[];
  daysActivity: {
    dayLabel: "M" | "T" | "W" | "T" | "F" | "S" | "S";
    activeMinutes: number;
    completionPercent: number;
  }[];
}

/** Board standing shown on a public athlete profile. */
export interface AthleteBoardStanding {
  rank: number;
  score: number;
}

/**
 * Public view of another athlete. Contains only shareable information —
 * no email, plan, payments or settings.
 */
export interface AthleteProfile {
  userId: string;
  fullName: string;
  avatarUrl?: string;
  isCurrentUser: boolean;
  /** Public athlete pass code, e.g. "KX-8821". */
  athleteCode: string;
  profileUrl: string;
  level: number;
  levelXp: number;
  nextLevelXp: number;
  tierName: string;
  tierColor: string;
  dayStreak: number;
  totalWorkouts: number;
  memberSince: string;
  /** Unlocked badges, newest first (for the profile card preview). */
  badges: Achievement[];
  /** Every achievement with this athlete's unlock state and progress. */
  achievements: Achievement[];
  boards: Partial<Record<RankingContextId, AthleteBoardStanding>>;
}
