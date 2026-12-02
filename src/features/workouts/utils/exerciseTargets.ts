/** Default rep target when an exercise subtitle doesn't state one. */
export const DEFAULT_TARGET_REPS = 10;
/** Default set count when an exercise subtitle doesn't state one. */
export const DEFAULT_TARGET_SETS = 4;

/**
 * Reads the rep and set targets from an exercise subtitle such as
 * "4 Sets × 8-10 Reps" → { reps: 10, sets: 4 }.
 * The camera screen and the stats screen both use this so they always agree.
 */
export function parseExerciseTargets(subtitle?: string) {
  const reps = subtitle?.match(/(\d+)\s*reps/i);
  const sets = subtitle?.match(/(\d+)\s*sets/i);
  return {
    reps: reps ? parseInt(reps[1], 10) : DEFAULT_TARGET_REPS,
    sets: sets ? parseInt(sets[1], 10) : DEFAULT_TARGET_SETS,
  };
}

/** What the camera recorded for one exercise, handed to the stats screen. */
export interface ExerciseRecordResult {
  reps: number;
  accuracy: number;
}
