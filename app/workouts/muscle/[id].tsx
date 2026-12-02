import { MuscleExercisesScreen, isMuscleGroupId } from "@/features/workouts/muscle-map";
import { Redirect, useLocalSearchParams } from "expo-router";
import React from "react";

export default function MuscleExercisesRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  if (!isMuscleGroupId(id)) return <Redirect href="/(tabs)/action" />;
  return <MuscleExercisesScreen muscleId={id} />;
}
