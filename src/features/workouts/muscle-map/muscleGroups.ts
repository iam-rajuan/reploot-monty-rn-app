/**
 * Muscle groups shown on the interactive body map.
 *
 * Coordinates are in the anatomy artwork space (see bodyPaths.ts): the front
 * figure lives in x 40–690, the back figure in x 764–1414, both y 80–1360.
 */

export type BodySide = "front" | "back";

export type MuscleGroupId =
  | "shoulders"
  | "chest"
  | "biceps"
  | "forearms"
  | "abs"
  | "obliques"
  | "quads"
  | "adductors"
  | "traps"
  | "triceps"
  | "lats"
  | "lowerBack"
  | "abductors"
  | "glutes"
  | "hamstrings"
  | "calves"
  | "cardio";

export interface MuscleGroup {
  id: MuscleGroupId;
  name: string;
  /** Which side of the body the group is labelled on. */
  side: BodySide;
  /** Anatomy parts lit up when the group is selected, per side. */
  slugs: Partial<Record<BodySide, string[]>>;
  /** Short line under the name on the exercise list. */
  focus: string;
}

/** Visible artwork window for each side (x, y, width, height). */
export const BODY_VIEWBOX: Record<BodySide, { x: number; y: number; w: number; h: number }> = {
  front: { x: 40, y: 80, w: 650, h: 1280 },
  back: { x: 764, y: 80, w: 650, h: 1280 },
};

export const MUSCLE_GROUPS: Record<MuscleGroupId, MuscleGroup> = {
  shoulders: {
    id: "shoulders",
    name: "Shoulders",
    side: "front",
    slugs: { front: ["deltoids"], back: ["deltoids"] },
    focus: "Front, side & rear delts",
  },
  chest: {
    id: "chest",
    name: "Chest",
    side: "front",
    slugs: { front: ["chest"] },
    focus: "Upper, mid & lower pecs",
  },
  biceps: {
    id: "biceps",
    name: "Biceps",
    side: "front",
    slugs: { front: ["biceps"] },
    focus: "Biceps & brachialis",
  },
  forearms: {
    id: "forearms",
    name: "Forearms",
    side: "front",
    slugs: { front: ["forearm"], back: ["forearm"] },
    focus: "Grip, wrist flexors & extensors",
  },
  abs: {
    id: "abs",
    name: "Abs",
    side: "front",
    slugs: { front: ["abs"] },
    focus: "Rectus abdominis & core",
  },
  obliques: {
    id: "obliques",
    name: "Obliques",
    side: "front",
    slugs: { front: ["obliques"] },
    focus: "Rotation & side core",
  },
  quads: {
    id: "quads",
    name: "Quads",
    side: "front",
    slugs: { front: ["quadriceps"] },
    focus: "Front of the thigh",
  },
  adductors: {
    id: "adductors",
    name: "Adductors",
    side: "front",
    slugs: { front: ["adductors"], back: ["adductors"] },
    focus: "Inner thigh",
  },
  traps: {
    id: "traps",
    name: "Traps & Neck",
    side: "back",
    slugs: { front: ["trapezius", "neck"], back: ["trapezius", "neck"] },
    focus: "Upper traps & neck",
  },
  triceps: {
    id: "triceps",
    name: "Triceps",
    side: "back",
    slugs: { front: ["triceps"], back: ["triceps"] },
    focus: "All three triceps heads",
  },
  lats: {
    id: "lats",
    name: "Lats",
    side: "back",
    slugs: { back: ["upper-back"] },
    focus: "Lats & upper back",
  },
  lowerBack: {
    id: "lowerBack",
    name: "Lower back",
    side: "back",
    slugs: { back: ["lower-back"] },
    focus: "Spinal erectors",
  },
  abductors: {
    id: "abductors",
    name: "Abductors",
    side: "back",
    slugs: { back: ["gluteal"] },
    focus: "Outer hip & glute medius",
  },
  glutes: {
    id: "glutes",
    name: "Glutes",
    side: "back",
    slugs: { back: ["gluteal"] },
    focus: "Glute max & hip drive",
  },
  hamstrings: {
    id: "hamstrings",
    name: "Hamstrings",
    side: "back",
    slugs: { back: ["hamstring"] },
    focus: "Back of the thigh",
  },
  calves: {
    id: "calves",
    name: "Calves",
    side: "back",
    slugs: { front: ["calves", "tibialis"], back: ["calves"] },
    focus: "Gastrocnemius & soleus",
  },
  cardio: {
    id: "cardio",
    name: "Cardio",
    side: "front",
    slugs: {},
    focus: "Heart, lungs & endurance",
  },
};

export interface MuscleCallout {
  id: MuscleGroupId;
  /** Which screen edge the label sits on. */
  align: "left" | "right";
  /** y of the label's leader line. */
  labelY: number;
  /** Dot position on the figure. */
  anchor: [number, number];
}

/** Callouts per side: label on the edge, dotted leader to a dot on the muscle. */
export const MUSCLE_CALLOUTS: Record<BodySide, MuscleCallout[]> = {
  front: [
    { id: "shoulders", align: "left", labelY: 330, anchor: [236, 345] },
    { id: "chest", align: "left", labelY: 450, anchor: [305, 378] },
    { id: "forearms", align: "left", labelY: 570, anchor: [168, 592] },
    { id: "obliques", align: "left", labelY: 690, anchor: [283, 600] },
    { id: "quads", align: "left", labelY: 840, anchor: [284, 800] },
    { id: "cardio", align: "right", labelY: 215, anchor: [470, 215] },
    { id: "biceps", align: "right", labelY: 450, anchor: [526, 450] },
    { id: "abs", align: "right", labelY: 570, anchor: [395, 545] },
    { id: "adductors", align: "right", labelY: 890, anchor: [398, 770] },
  ],
  back: [
    { id: "traps", align: "left", labelY: 300, anchor: [1045, 330] },
    { id: "triceps", align: "left", labelY: 450, anchor: [930, 455] },
    { id: "abductors", align: "left", labelY: 680, anchor: [988, 690] },
    { id: "hamstrings", align: "left", labelY: 870, anchor: [1008, 870] },
    { id: "calves", align: "left", labelY: 1080, anchor: [1006, 1080] },
    { id: "cardio", align: "right", labelY: 215, anchor: [1194, 215] },
    { id: "lats", align: "right", labelY: 450, anchor: [1160, 450] },
    { id: "lowerBack", align: "right", labelY: 590, anchor: [1124, 560] },
    { id: "glutes", align: "right", labelY: 760, anchor: [1140, 700] },
  ],
};

/** Tapping any anatomy part on the figure opens the group it belongs to. */
export const SLUG_TO_GROUP: Record<BodySide, Record<string, MuscleGroupId>> = {
  front: {
    deltoids: "shoulders",
    chest: "chest",
    biceps: "biceps",
    triceps: "triceps",
    forearm: "forearms",
    abs: "abs",
    obliques: "obliques",
    quadriceps: "quads",
    knees: "quads",
    adductors: "adductors",
    trapezius: "traps",
    neck: "traps",
    calves: "calves",
    tibialis: "calves",
  },
  back: {
    neck: "traps",
    trapezius: "traps",
    deltoids: "shoulders",
    "upper-back": "lats",
    triceps: "triceps",
    "lower-back": "lowerBack",
    forearm: "forearms",
    gluteal: "glutes",
    adductors: "adductors",
    hamstring: "hamstrings",
    calves: "calves",
  },
};

/** Side that shows a group best (the side it is labelled on, else the one with its parts). */
export const sideForGroup = (id: MuscleGroupId): BodySide => {
  const group = MUSCLE_GROUPS[id];
  if (group.slugs[group.side]) return group.side;
  return group.slugs.front ? "front" : "back";
};

export const isMuscleGroupId = (value: unknown): value is MuscleGroupId =>
  typeof value === "string" && value in MUSCLE_GROUPS;
