import { CustomHeader } from "@/shared/components/navigation/CustomHeader";
import { WorkoutDayIcon } from "./WorkoutDayIcon";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  regenerateWorkout,
  removeExerciseFromWorkout,
  replaceExerciseInWorkout,
  reorderWorkoutExercises,
  setActiveWorkoutPathId,
  setSelectedWorkoutCategory,
} from "@/store/slices/workoutSlice";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
  ArrowDownToLine,
  ArrowRight,
  ArrowUpFromLine,
  BicepsFlexed,
  Check,
  Dumbbell,
  Footprints,
  PersonStanding,
  RefreshCw,
  type LucideIcon,
} from "lucide-react-native";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { ScreenBackground } from "@/shared/components/layout/ScreenBackground";
import { Text } from "@/shared/components/typography";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  DynamicWorkoutPathDetail,
  WORKOUT_PATH_DETAILS_MAP,
  WorkoutExerciseItem,
} from "../data/workoutPathDetailData";
import { PushDayExerciseList } from "./PushDayExerciseCard";
import { PushDayHeroCard } from "./PushDayHeroCard";
import { typography } from "@/theme/typography";

const ACCENT = "#38BDF8";
const EMPTY_IDS: string[] = [];
const ACCENT_SOFT = "#7DD3FC";
const BUTTON_GRADIENT = ["#38BDF8", "#0EA5E9", "#0284C7"] as const;
const SHEEN = ["rgba(255,255,255,0.22)", "rgba(255,255,255,0)"] as const;

export interface GenericWorkoutDetailScreenProps {
  workout?: DynamicWorkoutPathDetail;
  pathId?: string;
  /** Gym and Home library entry points show the full 20-exercise catalog. */
  showFullExerciseLibrary?: boolean;
  onBack?: () => void;
  onStartWorkout?: () => void;
  onSelectExercise?: (exerciseId: string) => void;
}

const WORKOUT_SPLIT_TABS: Array<{
  id: string;
  label: string;
  Icon: LucideIcon;
}> = [
  { id: "push", label: "PUSH DAY", Icon: ArrowUpFromLine },
  { id: "pull", label: "PULL DAY", Icon: ArrowDownToLine },
  { id: "chest", label: "CHEST DAY", Icon: Dumbbell },
  { id: "back", label: "BACK DAY", Icon: ArrowDownToLine },
  { id: "arms", label: "ARM DAY", Icon: BicepsFlexed },
  { id: "shoulders", label: "SHOULDER DAY", Icon: ArrowUpFromLine },
  { id: "upper", label: "UPPER BODY", Icon: BicepsFlexed },
  { id: "lower", label: "LOWER BODY", Icon: Footprints },
  { id: "fullbody", label: "FULL BODY", Icon: PersonStanding },
];

/* ---------------------------------------------------------------------------
 * One day's list. Each visited day keeps its own mounted list, so switching
 * tabs only toggles visibility instead of rebuilding 20 gesture-enabled cards.
 * It subscribes to *its own* workout only, so other days never re-render.
 * ------------------------------------------------------------------------ */
interface WorkoutPaneProps {
  pathId: string;
  isActive: boolean;
  fallbackWorkout?: DynamicWorkoutPathDetail;
  showFullLibrary: boolean;
  bottomPadding: number;
  /** Height of the floating action dock, so auto-scroll starts above it. */
  dockHeight: number;
  onExercisePress: (exercise: WorkoutExerciseItem, pathId: string) => void;
  onReplace: (pathId: string, exerciseId: string) => void;
  onDelete: (pathId: string, exerciseId: string) => void;
  onReorder: (pathId: string, orderedIds: string[]) => void;
}

const selectVisible = (workout: DynamicWorkoutPathDetail, showFullLibrary: boolean) =>
  showFullLibrary
    ? workout.exercises
    : workout.exercises.filter((exercise) => exercise.isAiRecommended !== false).slice(0, 8);

const WorkoutPane = React.memo(function WorkoutPane({
  pathId,
  isActive,
  fallbackWorkout,
  showFullLibrary,
  bottomPadding,
  dockHeight,
  onExercisePress,
  onReplace,
  onDelete,
  onReorder,
}: WorkoutPaneProps) {
  const stored = useAppSelector((state) => state.workout?.workoutsByPath?.[pathId]);
  const workout: DynamicWorkoutPathDetail =
    stored || fallbackWorkout || WORKOUT_PATH_DETAILS_MAP[pathId] || WORKOUT_PATH_DETAILS_MAP.push;
  const completedIds = useAppSelector(
    (state) => state.workout?.completedExerciseIds ?? EMPTY_IDS,
  );

  const visibleExercises = useMemo(
    () => selectVisible(workout, showFullLibrary),
    [workout, showFullLibrary],
  );
  const completedCount = useMemo(
    () => visibleExercises.filter((exercise) => completedIds.includes(exercise.id)).length,
    [completedIds, visibleExercises],
  );

  const handlePress = useCallback(
    (exercise: WorkoutExerciseItem) => onExercisePress(exercise, pathId),
    [onExercisePress, pathId],
  );
  const handleReplace = useCallback((id: string) => onReplace(pathId, id), [onReplace, pathId]);
  const handleDelete = useCallback((id: string) => onDelete(pathId, id), [onDelete, pathId]);
  const handleReorder = useCallback(
    (ids: string[]) => onReorder(pathId, ids),
    [onReorder, pathId],
  );

  const header = useMemo(
    () => (
      <>
        <View style={styles.titleSection}>
          <Text style={styles.mainTitle} numberOfLines={1} adjustsFontSizeToFit>
            {workout.title}
          </Text>
          <Text style={styles.subtitle}>
            {visibleExercises.length} exercises · hold a card to reorder
          </Text>
        </View>

        <PushDayHeroCard
          image={workout.heroImage}
          xpText={workout.xpText}
          durationText={workout.durationText}
          caloriesText={workout.caloriesText}
        />

        {completedCount > 0 ? (
          <View style={styles.completedHeaderRow}>
            <View style={styles.completedPill}>
              <Check size={12} color={ACCENT_SOFT} strokeWidth={3} />
              <Text style={styles.completedCountText}>
                {completedCount} OF {visibleExercises.length} COMPLETED
              </Text>
            </View>
          </View>
        ) : null}
      </>
    ),
    [
      workout.title,
      workout.heroImage,
      workout.xpText,
      workout.durationText,
      workout.caloriesText,
      visibleExercises.length,
      completedCount,
    ],
  );

  const listStyle = useMemo(
    () => [styles.scrollContent, { paddingBottom: bottomPadding }],
    [bottomPadding],
  );

  // Memoised so showing/hiding the pane never re-renders the list itself.
  const list = useMemo(
    () => (
      <PushDayExerciseList
        exercises={visibleExercises}
        showRecommendationSections={showFullLibrary}
        onExercisePress={handlePress}
        onReplaceExercise={handleReplace}
        onDeleteExercise={handleDelete}
        onReorderExercises={handleReorder}
        autoscrollBottomInset={dockHeight}
        style={listStyle}
        ListHeaderComponent={header}
      />
    ),
    [visibleExercises, showFullLibrary, handlePress, handleReplace, handleDelete, handleReorder, dockHeight, listStyle, header],
  );

  return (
    <View
      style={[StyleSheet.absoluteFill, !isActive && styles.paneHidden]}
      pointerEvents={isActive ? "auto" : "none"}
      accessibilityElementsHidden={!isActive}
      importantForAccessibility={isActive ? "auto" : "no-hide-descendants"}
    >
      {list}
    </View>
  );
});

/** Day ids sorted by distance from the active tab, for background pre-warming. */
const prewarmOrder = (activeId: string) => {
  const ids = WORKOUT_SPLIT_TABS.map((tab) => tab.id);
  const start = Math.max(0, ids.indexOf(activeId));
  return [...ids].sort((a, b) => Math.abs(ids.indexOf(a) - start) - Math.abs(ids.indexOf(b) - start));
};

export const GenericWorkoutDetailScreen: React.FC<
  GenericWorkoutDetailScreenProps
> = ({
  workout: propWorkout,
  pathId: propPathId,
  showFullExerciseLibrary = false,
  onBack,
  onStartWorkout,
  onSelectExercise,
}) => {
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 24);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const params = useLocalSearchParams<{
    pathId?: string;
    split?: string;
    source?: string;
  }>();

  const [selectedOverride, setSelectedOverride] = useState<string | null>(null);
  const reduxSelectedCategory = useAppSelector(
    (state) => state.workout?.selectedWorkoutCategory || "push",
  );
  const activePathId = (
    selectedOverride ||
    propPathId ||
    params.pathId ||
    params.split ||
    propWorkout?.id ||
    reduxSelectedCategory ||
    "push"
  ).toLowerCase();

  const isMission = params.source === "mission";
  const showFullLibrary = showFullExerciseLibrary || !isMission;
  const bottomPadding = bottomInset + 180;
  const [dockHeight, setDockHeight] = useState(0);

  // Days that have a mounted list. The active day is always included.
  const [mounted, setMounted] = useState<string[]>(() => [activePathId]);
  const mountedIds = mounted.includes(activePathId) ? mounted : [...mounted, activePathId];

  // Pre-warm the other days in the background, nearest tabs first, one at a
  // time during idle moments, so even the first tap on a day is instant.
  useEffect(() => {
    const queue = prewarmOrder(activePathId).filter((id) => !mounted.includes(id));
    if (!queue.length) return;
    const schedule: (cb: () => void) => number =
      typeof (globalThis as any).requestIdleCallback === "function"
        ? (cb) => (globalThis as any).requestIdleCallback(cb, { timeout: 600 })
        : (cb) => setTimeout(cb, 350) as unknown as number;
    const cancel: (id: number) => void =
      typeof (globalThis as any).cancelIdleCallback === "function"
        ? (id) => (globalThis as any).cancelIdleCallback(id)
        : (id) => clearTimeout(id as unknown as ReturnType<typeof setTimeout>);
    // Let the first screen paint before warming anything.
    const delay = setTimeout(() => {
      handle = schedule(() => {
        setMounted((current) =>
          current.includes(queue[0]) ? current : [...current, queue[0]],
        );
      });
    }, mounted.length === 1 ? 700 : 250);
    let handle = 0;
    return () => {
      clearTimeout(delay);
      if (handle) cancel(handle);
    };
  }, [activePathId, mounted]);

  // Keep the store's selected category in sync, after the switch has painted.
  useEffect(() => {
    if (!selectedOverride) return;
    const id = setTimeout(() => dispatch(setSelectedWorkoutCategory(selectedOverride)), 0);
    return () => clearTimeout(id);
  }, [dispatch, selectedOverride]);

  // Active day data for the dock / toast.
  const activeStored = useAppSelector((state) => state.workout?.workoutsByPath?.[activePathId]);
  const activeWorkout: DynamicWorkoutPathDetail =
    activeStored ||
    (propWorkout?.id === activePathId ? propWorkout : undefined) ||
    WORKOUT_PATH_DETAILS_MAP[activePathId] ||
    WORKOUT_PATH_DETAILS_MAP.push;

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    },
    [],
  );
  const showToast = useCallback((message: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMessage(message);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 2200);
  }, []);

  const handleBack = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    if (onBack) {
      onBack();
    } else if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/workouts");
    }
  };

  const handleTabChange = useCallback(
    (targetCategory: string) => {
      if (targetCategory === activePathId) return;
      if (Platform.OS !== "web") {
        Haptics.selectionAsync().catch(() => {});
      }
      setSelectedOverride(targetCategory);
    },
    [activePathId],
  );

  const handleStart = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    }
    dispatch(setActiveWorkoutPathId(activePathId));
    if (onStartWorkout) {
      onStartWorkout();
    } else {
      router.push({
        pathname: "/workouts/ai-session" as any,
        params: {
          pathId: activePathId,
          exerciseIds: selectVisible(activeWorkout, showFullLibrary)
            .slice(0, 8)
            .map((exercise) => exercise.id)
            .join(","),
        },
      });
    }
  };

  // Stable handlers shared by every pane (the pane passes its own pathId).
  const onSelectExerciseRef = useRef(onSelectExercise);
  onSelectExerciseRef.current = onSelectExercise;
  const handleExercisePress = useCallback(
    (exercise: WorkoutExerciseItem, pathId: string) => {
      if (Platform.OS !== "web") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      }
      if (onSelectExerciseRef.current) {
        onSelectExerciseRef.current(exercise.id);
      } else {
        router.push({
          pathname: "/workouts/exercise-detail" as any,
          params: {
            id: exercise.id,
            title: exercise.title.replace(/\n/g, " "),
            pathId,
          },
        });
      }
    },
    [router],
  );

  const handleDeleteExercise = useCallback(
    (pathId: string, exerciseId: string) => {
      dispatch(removeExerciseFromWorkout({ pathId, exerciseId }));
      showToast("EXERCISE REMOVED FROM ROUTINE");
    },
    [dispatch, showToast],
  );

  const handleReorderExercises = useCallback(
    (pathId: string, orderedExerciseIds: string[]) => {
      dispatch(reorderWorkoutExercises({ pathId, orderedExerciseIds }));
    },
    [dispatch],
  );

  const handleReplaceExercise = useCallback(
    (pathId: string, exerciseId: string) => {
      dispatch(replaceExerciseInWorkout({ pathId, exerciseId }));
      showToast("EXERCISE REPLACED WITH ALTERNATIVE");
    },
    [dispatch, showToast],
  );

  const handleRegenerate = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    }
    dispatch(regenerateWorkout({ pathId: activePathId }));
    showToast(`${activeWorkout.title} REGENERATED (AI SET)`);
  };

  return (
    <View style={styles.screen}>
      <ScreenBackground />
      <StatusBar style="light" />

      <CustomHeader
        transparent={true}
        showBackButton
        onPressBack={handleBack}
      />

      {/* Day tabs: fixed above the lists so switching never rebuilds them */}
      <View style={styles.categoryTabsWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryTabsScroll}
        >
          {WORKOUT_SPLIT_TABS.map((tab) => {
            const isActive = tab.id === activePathId;
            return (
              <TouchableOpacity
                key={tab.id}
                activeOpacity={0.8}
                onPress={() => handleTabChange(tab.id)}
                style={[styles.categoryPill, isActive && styles.categoryPillActive]}
                accessibilityRole="button"
                accessibilityState={{ selected: isActive }}
                accessibilityLabel={tab.label}
              >
                <WorkoutDayIcon
                  id={tab.id}
                  size={15}
                  color={isActive ? ACCENT : "#64748B"}
                  strokeWidth={2.4}
                />
                <Text
                  style={[styles.categoryPillText, isActive && styles.categoryPillTextActive]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.panes}>
        {mountedIds.map((id) => (
          <WorkoutPane
            key={id}
            pathId={id}
            isActive={id === activePathId}
            fallbackWorkout={propWorkout?.id === id ? propWorkout : undefined}
            showFullLibrary={showFullLibrary}
            bottomPadding={bottomPadding}
            dockHeight={dockHeight}
            onExercisePress={handleExercisePress}
            onReplace={handleReplaceExercise}
            onDelete={handleDeleteExercise}
            onReorder={handleReorderExercises}
          />
        ))}
      </View>

      {/* Floating HUD Feedback Toast */}
      {toastMessage ? (
        <View style={styles.hudToast}>
          <View style={styles.hudToastIcon}>
            <Check size={11} color={ACCENT} strokeWidth={3} />
          </View>
          <Text style={styles.hudToastText}>{toastMessage}</Text>
        </View>
      ) : null}

      {/* Floating Bottom Action Dock: REGENERATE WORKOUT and START AI WORKOUT */}
      <View
        style={[
          styles.bottomCtaContainer,
          { paddingBottom: bottomInset + 8 },
        ]}
        pointerEvents="box-none"
        onLayout={(e) => {
          const h = Math.round(e.nativeEvent.layout.height);
          setDockHeight((current) => (current === h ? current : h));
        }}
      >
        {/* Soft fade gradient above the dock so scrolling cards dissolve seamlessly */}
        <LinearGradient
          colors={["rgba(6,8,16,0)", "rgba(6,8,16,0.96)"]}
          style={styles.fadeGradient}
          pointerEvents="none"
        />

        <View style={styles.ctaButtonsCol}>
          <TouchableOpacity
            onPress={handleRegenerate}
            activeOpacity={0.75}
            hitSlop={5}
            style={styles.secondaryBtn}
            accessibilityRole="button"
            accessibilityLabel="Regenerate Workout"
          >
            <RefreshCw size={14} color={ACCENT_SOFT} strokeWidth={2.4} />
            <Text style={styles.secondaryBtnText} numberOfLines={1}>
              REGENERATE WORKOUT
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleStart}
            activeOpacity={0.85}
            hitSlop={5}
            style={styles.primaryBtn}
            accessibilityRole="button"
            accessibilityLabel="Start AI Workout"
          >
            <LinearGradient
              colors={BUTTON_GRADIENT}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <LinearGradient
              colors={SHEEN}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={styles.primarySheen}
              pointerEvents="none"
            />
            <Text style={styles.primaryBtnText} numberOfLines={1}>
              START AI WORKOUT
            </Text>
            <View style={styles.primaryTrail}>
              <ArrowRight size={14} color="#FFFFFF" strokeWidth={2.6} />
            </View>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#060810",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  categoryTabsWrapper: {
    paddingTop: 2,
    paddingBottom: 6,
  },
  panes: {
    flex: 1,
  },
  paneHidden: {
    display: "none",
  },
  categoryTabsScroll: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 20,
  },
  categoryPill: {
    height: 34,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 13,
    borderRadius: 17,
    backgroundColor: "rgba(255,255,255,0.03)",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.16)",
  },
  categoryPillActive: {
    backgroundColor: "rgba(56,189,248,0.12)",
    borderColor: "rgba(56,189,248,0.45)",
  },
  categoryPillText: {
    ...typography.badge,
    color: "#7C8BA1",
  },
  categoryPillTextActive: {
    color: ACCENT_SOFT,
  },
  switching: {
    opacity: 0.6,
  },
  titleSection: {
    marginTop: 2,
    marginBottom: 18,
    gap: 4,
  },
  mainTitle: {
    ...typography.pageTitle,
    color: "#F6F8FF",
  },
  subtitle: {
    ...typography.body,
    color: "#94A3B8",
  },
  completedHeaderRow: {
    marginBottom: 14,
    alignItems: "flex-start",
  },
  completedPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: "rgba(56,189,248,0.10)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.3)",
  },
  completedCountText: {
    ...typography.badge,
    color: ACCENT_SOFT,
  },
  hudToast: {
    position: "absolute",
    top: 70,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingLeft: 6,
    paddingRight: 14,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#111A25",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.3)",
    zIndex: 99,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.35,
        shadowRadius: 12,
      },
      android: { elevation: 6 },
      default: {},
    }),
  },
  hudToastIcon: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(56,189,248,0.14)",
  },
  hudToastText: {
    ...typography.badge,
    color: "#E2E8F0",
  },
  fadeGradient: {
    position: "absolute",
    top: -36,
    left: 0,
    right: 0,
    height: 36,
  },
  bottomCtaContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 12,
    zIndex: 99,
    backgroundColor: "rgba(6,8,16,0.96)",
    borderTopWidth: 1,
    borderTopColor: "rgba(56,189,248,0.12)",
  },
  ctaButtonsCol: {
    gap: 10,
    width: "100%",
    flexShrink: 0,
  },
  secondaryBtn: {
    height: 46,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "rgba(56,189,248,0.08)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.3)",
  },
  secondaryBtnText: {
    ...typography.button,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 1,
    color: ACCENT_SOFT,
  },
  primaryBtn: {
    height: 50,
    borderRadius: 16,
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    ...Platform.select({
      ios: {
        shadowColor: ACCENT,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 14,
      },
      web: { boxShadow: "0 8px 22px rgba(56,189,248,0.28)" } as any,
      default: {},
    }),
  },
  primarySheen: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "55%",
  },
  primaryBtnText: {
    ...typography.button,
    letterSpacing: 1,
    color: "#FFFFFF",
  },
  primaryTrail: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.2)",
  },
});
