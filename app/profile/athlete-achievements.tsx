import { AthleteAchievementsView } from "@/features/profile/components/AthleteAchievementsView";
import { useLocalSearchParams } from "expo-router";
import React from "react";

/** Another athlete's achievements (read-only), opened from their profile's VIEW ALL. */
export default function AthleteAchievementsRoute() {
  const { userId } = useLocalSearchParams<{ userId?: string }>();
  return <AthleteAchievementsView userId={userId ?? ""} />;
}
