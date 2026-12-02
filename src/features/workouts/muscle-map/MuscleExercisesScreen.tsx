import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ChevronLeft, ChevronRight, HeartPulse } from "lucide-react-native";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ScreenBackground } from "@/shared/components/layout/ScreenBackground";
import { Text } from "@/shared/components/typography";
import { typography } from "@/theme/typography";
import { BodyFigure } from "./BodyFigure";
import {
  EQUIPMENT_LABEL,
  LEVEL_LABEL,
  MUSCLE_EXERCISES,
  type Equipment,
  type MuscleExercise,
} from "./muscleExercises";
import { MUSCLE_GROUPS, sideForGroup, type MuscleGroupId } from "./muscleGroups";

const ACCENT = "#38BDF8";
const ACCENT_SOFT = "#7DD3FC";
const SURFACE = "#111A25";

const tap = () => {
  if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
};

export interface MuscleExercisesScreenProps {
  muscleId: MuscleGroupId;
}

export const MuscleExercisesScreen: React.FC<MuscleExercisesScreenProps> = ({ muscleId }) => {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const group = MUSCLE_GROUPS[muscleId];
  const exercises = MUSCLE_EXERCISES[muscleId];
  const side = sideForGroup(muscleId);
  const [filter, setFilter] = useState<Equipment | "all">("all");

  // Equipment chips, most common first.
  const equipment = useMemo(() => {
    const counts = new Map<Equipment, number>();
    exercises.forEach((ex) => counts.set(ex.equipment, (counts.get(ex.equipment) ?? 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([eq]) => eq);
  }, [exercises]);

  const visible = filter === "all" ? exercises : exercises.filter((ex) => ex.equipment === filter);
  const beginnerCount = exercises.filter((ex) => ex.level === 1).length;

  const goBack = () => {
    tap();
    if (router.canGoBack()) router.back();
    else router.replace("/(tabs)/action");
  };

  const openExercise = (ex: MuscleExercise) => {
    tap();
    router.push({
      pathname: "/workouts/exercise-detail",
      params: {
        id: ex.id,
        title: ex.name,
        muscle: group.name,
        equipment: EQUIPMENT_LABEL[ex.equipment],
        level: String(ex.level),
        rx: ex.prescription,
      },
    });
  };

  const header = (
    <View>
      {/* Hero */}
      <View style={styles.hero}>
        <LinearGradient
          colors={["rgba(56,189,248,0.16)", "rgba(99,102,241,0.06)", "rgba(17,26,37,0)"]}
          start={{ x: 1, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.heroText}>
          <Text style={styles.kicker}>Muscle group</Text>
          <Text style={styles.title} numberOfLines={2}>
            {group.name}
          </Text>
          <Text style={styles.focus}>{group.focus}</Text>

          <View style={styles.statRow}>
            <Stat value={String(exercises.length)} label="Exercises" />
            <View style={styles.statDivider} />
            <Stat value={String(equipment.length)} label="Equipment" />
            <View style={styles.statDivider} />
            <Stat value={String(beginnerCount)} label="Beginner" />
          </View>
        </View>

        <View style={styles.heroFigure}>
          {muscleId === "cardio" ? (
            <View style={styles.cardioBadge}>
              <HeartPulse size={52} color={ACCENT} strokeWidth={1.8} />
            </View>
          ) : (
            <BodyFigure side={side} height={176} highlighted={group.slugs[side] ?? []} />
          )}
        </View>
      </View>

      {/* Equipment filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
      >
        {(["all", ...equipment] as const).map((eq) => {
          const on = filter === eq;
          return (
            <TouchableOpacity
              key={eq}
              activeOpacity={0.85}
              onPress={() => {
                tap();
                setFilter(eq);
              }}
              style={[styles.chip, on && styles.chipOn]}
              accessibilityState={{ selected: on }}
            >
              <Text style={[styles.chipText, on && styles.chipTextOn]}>
                {eq === "all" ? `All ${exercises.length}` : EQUIPMENT_LABEL[eq]}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );

  return (
    <View style={styles.root}>
      <ScreenBackground />
      <StatusBar style="light" />

      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={goBack}
          accessibilityLabel="Back"
          style={styles.backBtn}
        >
          <ChevronLeft size={22} color="#E2E8F0" strokeWidth={2.4} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={visible}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={header}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 32 }]}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        renderItem={({ item }) => (
          <ExerciseRow
            exercise={item}
            index={exercises.indexOf(item) + 1}
            onPress={() => openExercise(item)}
          />
        )}
      />
    </View>
  );
};

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function ExerciseRow({
  exercise,
  index,
  onPress,
}: {
  exercise: MuscleExercise;
  index: number;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={styles.row}>
      <View style={styles.indexTile}>
        <Text style={styles.indexText}>{String(index).padStart(2, "0")}</Text>
      </View>

      <View style={styles.rowText}>
        <Text style={styles.rowTitle} numberOfLines={1}>
          {exercise.name}
        </Text>
        <Text style={styles.rowMeta} numberOfLines={1}>
          {EQUIPMENT_LABEL[exercise.equipment]} · {exercise.prescription}
        </Text>
      </View>

      <View
        style={styles.level}
        accessibilityLabel={LEVEL_LABEL[exercise.level]}
      >
        {[1, 2, 3].map((bar) => (
          <View
            key={bar}
            style={[
              styles.levelBar,
              { height: 6 + bar * 4 },
              bar <= exercise.level && styles.levelBarOn,
            ]}
          />
        ))}
      </View>

      <ChevronRight size={18} color="#5B6B82" strokeWidth={2.2} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topBar: {
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(17,26,42,0.92)",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.18)",
  },
  list: { paddingHorizontal: 20, paddingTop: 0 },
  hero: {
    marginTop: 4,
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: SURFACE,
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.22)",
    flexDirection: "row",
    paddingLeft: 20,
    paddingVertical: 18,
    minHeight: 200,
  },
  heroText: { flex: 1, justifyContent: "center" },
  kicker: { ...typography.overline, color: ACCENT_SOFT },
  title: { ...typography.pageTitle, color: "#FFFFFF", marginTop: 4 },
  focus: { ...typography.caption, color: "#94A3B8", marginTop: 2 },
  statRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 18,
    gap: 14,
  },
  statDivider: { width: 1, height: 26, backgroundColor: "rgba(148,163,184,0.2)" },
  statValue: { ...typography.metric, fontSize: 20, lineHeight: 24, color: "#FFFFFF" },
  statLabel: { ...typography.overline, fontSize: 9, color: "#7C8BA1", marginTop: 2 },
  heroFigure: {
    width: 120,
    alignItems: "center",
    justifyContent: "center",
  },
  cardioBadge: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(56,189,248,0.12)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.35)",
  },
  filters: { gap: 8, paddingVertical: 18 },
  chip: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 18,
    justifyContent: "center",
    backgroundColor: SURFACE,
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.16)",
  },
  chipOn: { backgroundColor: "rgba(56,189,248,0.16)", borderColor: ACCENT },
  chipText: { ...typography.buttonSmall, color: "#94A3B8" },
  chipTextOn: { color: "#E0F2FE" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 72,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 18,
    backgroundColor: SURFACE,
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.10)",
  },
  indexTile: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(56,189,248,0.10)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.25)",
  },
  indexText: { ...typography.button, color: ACCENT_SOFT, fontVariant: ["tabular-nums"] },
  rowText: { flex: 1 },
  rowTitle: { ...typography.cardTitle, fontSize: 14, lineHeight: 20, color: "#FFFFFF" },
  rowMeta: { ...typography.caption, color: "#7C8BA1", marginTop: 3 },
  level: { flexDirection: "row", alignItems: "flex-end", gap: 3, height: 18 },
  levelBar: { width: 4, borderRadius: 2, backgroundColor: "rgba(148,163,184,0.22)" },
  levelBarOn: { backgroundColor: ACCENT },
});
