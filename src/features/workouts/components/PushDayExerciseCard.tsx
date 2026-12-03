import { useAppSelector } from "@/store/hooks";
import { XpBadge } from "@/shared/components/ui/XpBadge";
import * as Haptics from "expo-haptics";
import { Image, ImageSource } from "expo-image";
import { typography } from "@/theme/typography";

const ACCENT = "#38BDF8";
const ACCENT_SOFT = "#7DD3FC";
import {
  Check,
  Play,
  RefreshCw,
  Sparkles,
  Trash2,
} from "lucide-react-native";
import React, {
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Gesture,
  GestureDetector,
  ScrollView as GHScrollView,
} from "react-native-gesture-handler";
import ReanimatedSwipeable, {
  type SwipeableMethods,
} from "react-native-gesture-handler/ReanimatedSwipeable";
import Animated, {
  measure,
  scrollTo,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useFrameCallback,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import {
  Platform,
  Pressable,
  TouchableOpacity,
  type LayoutChangeEvent,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from "react-native";
import { Text } from "@/shared/components/typography";
import { PushDayExercise } from "../data/pushDayData";
import { WorkoutExerciseItem } from "../data/workoutPathDetailData";

const ITEM_GAP = 12;
const SECTION_DIVIDER_HEIGHT = 48;
/** Fixed card height keeps every slot identical, so drag maths never needs measuring. */
const CARD_HEIGHT = 88;
const EMPTY_IDS: string[] = [];

/* ---------------------------------------------------------------------------
 * Sortable list geometry
 * ------------------------------------------------------------------------ */

/** One card plus the gap below it. */
const SLOT = CARD_HEIGHT + ITEM_GAP;
/** The first 8 cards are the "AI RECOMMENDED" picks. */
const AI_PICKS = 8;
/** Extra room the fixed "REGULAR EXERCISES" divider adds between slot 7 and 8. */
const DIVIDER_EXTRA = SECTION_DIVIDER_HEIGHT - ITEM_GAP;
/** Hold time before a card lifts. Moving earlier scrolls or swipes instead. */
const LONG_PRESS_MS = 280;
/** Distance from the visible top/bottom edge where auto-scroll kicks in. */
const AUTOSCROLL_ZONE = 88;
/** Auto-scroll speed at the very edge, in px per 60 fps frame. */
const AUTOSCROLL_MAX_SPEED = 13;
const LIFT_SCALE = 1.03;
const SHIFT_SPRING = { damping: 28, stiffness: 340, mass: 0.6 };
const DROP_SPRING = { damping: 26, stiffness: 300, mass: 0.7, overshootClamping: true };

const AnimatedScrollView = Animated.createAnimatedComponent(GHScrollView);

/** Top of a slot inside the card area; slots after the AI picks sit below the divider. */
const slotTop = (slot: number, sectioned: boolean) => {
  "worklet";
  return slot * SLOT + (sectioned && slot >= AI_PICKS ? DIVIDER_EXTRA : 0);
};

/** Slot whose centre is closest to a card drawn at `top`. */
const slotAt = (top: number, count: number, sectioned: boolean) => {
  "worklet";
  const center = top + CARD_HEIGHT / 2;
  let best = 0;
  let bestDist = Number.MAX_VALUE;
  for (let slot = 0; slot < count; slot++) {
    const dist = Math.abs(slotTop(slot, sectioned) + CARD_HEIGHT / 2 - center);
    if (dist < bestDist) {
      bestDist = dist;
      best = slot;
    }
  }
  return best;
};

export interface PushDayExerciseCardProps {
  exercise?: PushDayExercise | WorkoutExerciseItem;
  index?: string;
  title?: string;
  subtitle?: string;
  targetMuscle?: string;
  image?: ImageSource | number | string;
  isCompleted?: boolean;
  onSwipeStart?: () => void;
  onSwipeOpen?: (closeActiveRow: () => void) => void;
  onSwipeClose?: () => void;
  onPress?: () => void;
  onReplace?: () => void;
  onDelete?: () => void;
  onLongPress?: () => void;
  isDragging?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export const PushDayExerciseCard: React.FC<PushDayExerciseCardProps> =
  React.memo(
    ({
      exercise,
      index = exercise?.index,
      title = exercise?.title,
      subtitle = exercise?.subtitle,
      targetMuscle = (exercise as WorkoutExerciseItem)?.targetMuscle,
      image = exercise?.image,
      isCompleted = false,
      onSwipeStart,
      onSwipeOpen,
      onSwipeClose,
      onPress,
      onReplace,
      onDelete,
      onLongPress,
      isDragging = false,
      style,
      testID,
    }) => {
      const hasActions = Boolean(onReplace || onDelete);
      const xpReward = exercise?.xp ?? "+40 XP";
      const actionDrawerWidth = (onReplace ? 68 : 0) + (onDelete ? 68 : 0) + 8;

      const swipeableRef = useRef<SwipeableMethods | null>(null);
      const isOpenRef = useRef(false);
      const isSwipingRef = useRef(false);

      const handlePressIn = () => {
        isSwipingRef.current = false;
      };

      const handleLongPress = () => {
        // A slow left swipe must never turn into a drag.
        if (isSwipingRef.current || isOpenRef.current) return;
        onLongPress?.();
      };

      const closeRow = (callback?: () => void) => {
        swipeableRef.current?.close();
        callback?.();
      };

      const handleCardPress = () => {
        if (isOpenRef.current) {
          closeRow();
          return;
        }
        if (Platform.OS !== "web") {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(
            () => {},
          );
        }
        onPress?.();
      };

      const handleReplacePress = () => {
        if (Platform.OS !== "web") {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(
            () => {},
          );
        }
        closeRow(() => {
          onReplace?.();
        });
      };

      const handleDeletePress = () => {
        if (Platform.OS !== "web") {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(
            () => {},
          );
        }
        closeRow(() => {
          onDelete?.();
        });
      };

      const cardContent = (
        <View style={styles.animatedCardContainer}>
          <Pressable
            onPress={handleCardPress}
            onPressIn={handlePressIn}
            onLongPress={onLongPress ? handleLongPress : undefined}
            delayLongPress={300}
            style={[
              styles.exerciseCard,
              isCompleted && styles.exerciseCardCompleted,
            ]}
            accessibilityRole="button"
            accessibilityLabel={`${title}, ${isCompleted ? "Completed" : subtitle}`}
          >
            {/* Exercise Thumbnail */}
            <View style={styles.thumbnailWrapper}>
              {image && (
                <Image cachePolicy="memory-disk"
                  source={image}
                  style={[
                    styles.thumbnailImage,
                    isCompleted && styles.thumbnailImageCompleted,
                  ]}
                  contentFit="cover"
                />
              )}
              {index ? (
                <View
                  style={[
                    styles.indexBadge,
                    isCompleted && styles.indexBadgeCompleted,
                  ]}
                >
                  <Text
                    style={[
                      styles.indexBadgeText,
                      isCompleted && styles.indexBadgeTextCompleted,
                    ]}
                  >
                    {index}
                  </Text>
                </View>
              ) : null}

              {isCompleted && (
                <View style={styles.thumbnailCheckBadge}>
                  <Check size={11} color={ACCENT} strokeWidth={3.5} />
                </View>
              )}
            </View>

            {/* Title & Sets/Reps */}
            <View style={styles.exerciseTextContainer}>
              <Text
                style={[
                  styles.exerciseTitle,
                  isCompleted && styles.exerciseTitleCompleted,
                ]}
                numberOfLines={2}
              >
                {title}
              </Text>

              <View style={styles.exerciseMetaRow}>
                {isCompleted ? (
                  <View style={styles.completedStatusRow}>
                    <View style={styles.completedDot} />
                    <Text style={styles.completedStatusText}>COMPLETED</Text>
                  </View>
                ) : (
                  <Text style={styles.exerciseSubtitle} numberOfLines={1}>
                    {subtitle}
                  </Text>
                )}
                <XpBadge
                  label={xpReward}
                  size="sm"
                  style={styles.exerciseXpBadge}
                />
              </View>
            </View>

            {/* Resting State Action Indicator (Play Button or Completed Checkmark) */}
            <View style={styles.restingActionContainer}>
              {isCompleted ? (
                <View style={styles.completedCheckCircle}>
                  <Check size={15} color="#FFFFFF" strokeWidth={3.2} />
                </View>
              ) : (
                <View style={styles.playButton}>
                  <Play
                    size={12}
                    color={ACCENT_SOFT}
                    fill={ACCENT_SOFT}
                    style={styles.playIcon}
                  />
                </View>
              )}
            </View>
          </Pressable>
        </View>
      );

      if (!hasActions) {
        return (
          <View style={[styles.cardWrapper, style]} testID={testID}>
            {cardContent}
          </View>
        );
      }

      return (
        <ReanimatedSwipeable
          ref={swipeableRef}
          enabled={hasActions && !isDragging}
          friction={1}
          rightThreshold={40}
          dragOffsetFromRightEdge={12}
          overshootRight={false}
          containerStyle={[styles.cardWrapper, style]}
          renderRightActions={() => (
            <View
              style={[
                styles.revealedActionsBackground,
                { width: actionDrawerWidth },
              ]}
            >
              {onReplace ? (
                <TouchableOpacity
                  onPress={handleReplacePress}
                  activeOpacity={0.7}
                  style={styles.actionItemCol}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={`Replace ${title}`}
                >
                  <View style={styles.replaceCircleBtn}>
                    <RefreshCw size={18} color="#FFFFFF" strokeWidth={2.4} />
                  </View>
                  <Text style={styles.replaceActionLabel}>Replace</Text>
                </TouchableOpacity>
              ) : null}

              {onDelete ? (
                <TouchableOpacity
                  onPress={handleDeletePress}
                  activeOpacity={0.7}
                  style={styles.actionItemCol}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={`Delete ${title}`}
                >
                  <View style={styles.deleteCircleBtn}>
                    <Trash2 size={18} color="#FFFFFF" strokeWidth={2.4} />
                  </View>
                  <Text style={styles.deleteActionLabel}>Delete</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          )}
          onSwipeableOpenStartDrag={(direction) => {
            isSwipingRef.current = true;
            if (direction === "left") onSwipeStart?.();
          }}
          onSwipeableCloseStartDrag={() => {
            isSwipingRef.current = true;
          }}
          onSwipeableWillOpen={(direction) => {
            if (direction !== "left") return;
            isOpenRef.current = true;
            // Reset the previously active row instantly so this new swipe can
            // take over without waiting for another row's close animation.
            onSwipeOpen?.(() => swipeableRef.current?.reset());
            if (Platform.OS !== "web") {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(
                () => {},
              );
            }
          }}
          onSwipeableWillClose={() => {
            isOpenRef.current = false;
            onSwipeClose?.();
          }}
          testID={testID}
        >
          {cardContent}
        </ReanimatedSwipeable>
      );
    },
  );
export interface PushDayExerciseListProps {
  exercises: (PushDayExercise | WorkoutExerciseItem)[];
  completedExerciseIds?: string[];
  showRecommendationSections?: boolean;
  onExercisePress?: (exercise: PushDayExercise | WorkoutExerciseItem) => void;
  onReplaceExercise?: (exerciseId: string) => void;
  onDeleteExercise?: (exerciseId: string) => void;
  onReorderExercises?: (orderedExerciseIds: string[]) => void;
  /** Called when a card lifts (true) and after it has settled (false). */
  onDragStateChange?: (isDragging: boolean) => void;
  /**
   * Height of anything floating over the bottom of the list (e.g. an action
   * dock). Auto-scroll starts just above it instead of underneath it.
   */
  autoscrollBottomInset?: number;
  style?: StyleProp<ViewStyle>;
  ListHeaderComponent?: React.ReactElement | null;
  ListFooterComponent?: React.ReactElement | null;
}

type ListExercise = PushDayExercise | WorkoutExerciseItem;

/** Latest callbacks, read through a ref so rows never re-render for them. */
interface RowHandlers {
  onExercisePress?: (exercise: ListExercise) => void;
  onReplaceExercise?: (exerciseId: string) => void;
  onDeleteExercise?: (exerciseId: string) => void;
  activeSwipeCloser: (() => void) | null;
  /** True from lift until shortly after the drop: the release is not a tap. */
  suppressPress: boolean;
}

/** UI-thread drag state shared by every row of one list. */
interface SortState {
  /** id → slot. Updated live while a card is dragged. */
  positions: SharedValue<Record<string, number>>;
  /** id of the lifted card, or null. */
  activeId: SharedValue<string | null>;
  /** True while the dropped card springs into its slot. */
  dropping: SharedValue<boolean>;
  /** Top of the lifted card inside the card area. */
  dragTop: SharedValue<number>;
  sectioned: SharedValue<boolean>;
  makeGesture: (id: string) => ReturnType<typeof Gesture.Pan>;
}

interface ExerciseRowProps {
  item: ListExercise;
  slot: number;
  displayIndex: number;
  isCompleted: boolean;
  canReplace: boolean;
  canDelete: boolean;
  handlersRef: React.MutableRefObject<RowHandlers>;
  sort: SortState;
}

const ExerciseRow = React.memo(
  ({
    item,
    slot,
    displayIndex,
    isCompleted,
    canReplace,
    canDelete,
    handlersRef,
    sort,
  }: ExerciseRowProps) => {
    const { positions, activeId, dropping, dragTop, sectioned, makeGesture } = sort;
    const id = item.id;

    const handlePress = useCallback(() => {
      if (handlersRef.current.suppressPress) return;
      handlersRef.current.onExercisePress?.(item);
    }, [handlersRef, item]);
    const handleReplace = useCallback(() => {
      handlersRef.current.onReplaceExercise?.(id);
    }, [handlersRef, id]);
    const handleDelete = useCallback(() => {
      handlersRef.current.onDeleteExercise?.(id);
    }, [handlersRef, id]);
    const closeOtherRow = useCallback(() => {
      handlersRef.current.activeSwipeCloser?.();
    }, [handlersRef]);
    const handleSwipeOpen = useCallback(
      (closeRow: () => void) => {
        handlersRef.current.activeSwipeCloser = closeRow;
      },
      [handlersRef],
    );
    const handleSwipeClose = useCallback(() => {
      handlersRef.current.activeSwipeCloser = null;
    }, [handlersRef]);

    const gesture = useMemo(() => makeGesture(id), [makeGesture, id]);

    const animatedStyle = useAnimatedStyle(() => {
      const isActive = activeId.value === id;
      const target = slotTop(positions.value[id] ?? slot, sectioned.value);
      return {
        zIndex: isActive ? 10 : 1,
        transform: [
          { translateY: isActive ? dragTop.value : withSpring(target, SHIFT_SPRING) },
          {
            scale: withTiming(isActive && !dropping.value ? LIFT_SCALE : 1, {
              duration: 160,
            }),
          },
        ],
        opacity: withTiming(isActive && !dropping.value ? 0.97 : 1, { duration: 160 }),
      };
    }, [id, slot]);

    return (
      <GestureDetector gesture={gesture}>
        <Animated.View style={[styles.sortableRow, animatedStyle]}>
          <PushDayExerciseCard
            exercise={item}
            index={String(displayIndex).padStart(2, "0")}
            isCompleted={isCompleted}
            onSwipeStart={closeOtherRow}
            onSwipeOpen={handleSwipeOpen}
            onSwipeClose={handleSwipeClose}
            onPress={handlePress}
            onReplace={canReplace ? handleReplace : undefined}
            onDelete={canDelete ? handleDelete : undefined}
          />
        </Animated.View>
      </GestureDetector>
    );
  },
);

const orderKey = (list: ListExercise[]) => list.map((exercise) => exercise.id).join("|");

/**
 * Exercise list with press-and-hold reordering.
 *
 * Every card has the same height, so each card is absolutely positioned in a
 * numbered slot and the whole drag runs on the UI thread:
 *  - the drag gesture only activates after a still hold (Pan +
 *    activateAfterLongPress), so moving earlier scrolls or swipes instead and
 *    nothing races between threads;
 *  - `onFinalize` always drops the card into a slot, so a cancelled gesture
 *    can never leave a card stuck in the air;
 *  - the "REGULAR EXERCISES" divider is fixed; cards flow around it;
 *  - auto-scroll runs per frame on the UI thread and starts above any
 *    floating dock (`autoscrollBottomInset`);
 *  - the new order is saved only after the drop animation has finished.
 */
export const PushDayExerciseList: React.FC<PushDayExerciseListProps> = ({
  exercises,
  completedExerciseIds: propCompletedIds,
  showRecommendationSections = false,
  onExercisePress,
  onReplaceExercise,
  onDeleteExercise,
  onReorderExercises,
  onDragStateChange,
  autoscrollBottomInset = 0,
  style,
  ListHeaderComponent,
  ListFooterComponent,
}) => {
  const handlersRef = useRef<RowHandlers>({ activeSwipeCloser: null, suppressPress: false });
  handlersRef.current.onExercisePress = onExercisePress;
  handlersRef.current.onReplaceExercise = onReplaceExercise;
  handlersRef.current.onDeleteExercise = onDeleteExercise;
  const reorderRef = useRef(onReorderExercises);
  reorderRef.current = onReorderExercises;
  const dragStateRef = useRef(onDragStateChange);
  dragStateRef.current = onDragStateChange;

  // Keep a local copy so a drop shows instantly; resync during render (no extra paint).
  const [sourceExercises, setSourceExercises] = useState(exercises);
  const [displayExercises, setDisplayExercises] = useState(exercises);
  if (sourceExercises !== exercises) {
    setSourceExercises(exercises);
    setDisplayExercises(exercises);
  }
  const displayRef = useRef(displayExercises);
  displayRef.current = displayExercises;

  const reduxCompletedIds = useAppSelector(
    (state) => state.workout?.completedExerciseIds ?? EMPTY_IDS,
  );
  const completedIds = propCompletedIds ?? reduxCompletedIds;
  const completedIdSet = useMemo(() => new Set(completedIds), [completedIds]);

  const count = displayExercises.length;
  const hasSections = showRecommendationSections && count > AI_PICKS;
  const aiCount = showRecommendationSections ? Math.min(AI_PICKS, count) : 0;
  const regularCount = Math.max(0, count - AI_PICKS);
  const areaHeight = count > 0 ? slotTop(count - 1, hasSections) + CARD_HEIGHT : 0;

  /* ---- UI-thread state ---------------------------------------------- */
  const scrollRef = useAnimatedRef<any>();
  const positions = useSharedValue<Record<string, number>>(
    Object.fromEntries(displayExercises.map((exercise, i) => [exercise.id, i])),
  );
  const activeId = useSharedValue<string | null>(null);
  const dropping = useSharedValue(false);
  const dragTop = useSharedValue(0);
  const startTop = useSharedValue(0);
  const startScroll = useSharedValue(0);
  const translation = useSharedValue(0);
  const fingerY = useSharedValue(-1);
  const scrollY = useSharedValue(0);
  const viewportTop = useSharedValue(0);
  const viewportHeight = useSharedValue(0);
  const contentHeight = useSharedValue(0);
  const countSV = useSharedValue(count);
  const sectioned = useSharedValue(hasSections);
  const bottomInsetSV = useSharedValue(autoscrollBottomInset);

  // Slots follow the list order. On a normal drop they already match, so
  // nothing moves; after a delete/replace the remaining cards glide into place.
  const order = orderKey(displayExercises);
  useLayoutEffect(() => {
    positions.value = Object.fromEntries(
      displayRef.current.map((exercise, i) => [exercise.id, i]),
    );
    countSV.value = displayRef.current.length;
  }, [order, positions, countSV]);
  useLayoutEffect(() => {
    sectioned.value = hasSections;
  }, [hasSections, sectioned]);
  useLayoutEffect(() => {
    bottomInsetSV.value = autoscrollBottomInset;
  }, [autoscrollBottomInset, bottomInsetSV]);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  /* ---- JS-side callbacks -------------------------------------------- */
  // Normal scrolling is locked while a card is lifted (auto-scroll still works).
  const [isDragging, setIsDragging] = useState(false);

  const handleLift = useCallback(() => {
    handlersRef.current.suppressPress = true;
    setIsDragging(true);
    handlersRef.current.activeSwipeCloser?.();
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    }
    dragStateRef.current?.(true);
  }, []);

  const handleSlotChange = useCallback(() => {
    if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
  }, []);

  const handleSettled = useCallback((orderedIds: string[]) => {
    setIsDragging(false);
    dragStateRef.current?.(false);
    // The finger-up that ended the drag must not open the exercise.
    setTimeout(() => {
      handlersRef.current.suppressPress = false;
    }, 120);
    const current = displayRef.current;
    if (orderedIds.join("|") === orderKey(current)) return;
    const byId = new Map(current.map((exercise) => [exercise.id, exercise]));
    const ordered = orderedIds
      .map((id) => byId.get(id))
      .filter((exercise): exercise is ListExercise => Boolean(exercise));
    if (ordered.length !== current.length) return;
    setDisplayExercises(ordered);
    reorderRef.current?.(orderedIds);
  }, []);

  /* ---- Drag worklets -------------------------------------------------- */
  // Recomputes the lifted card position and pushes neighbours out of its way.
  const followFinger = useCallback(() => {
    "worklet";
    const id = activeId.value;
    if (id === null || dropping.value) return;
    const lastTop = slotTop(countSV.value - 1, sectioned.value);
    const rawTop = startTop.value + translation.value + (scrollY.value - startScroll.value);
    dragTop.value = Math.min(
      Math.max(rawTop, -CARD_HEIGHT * 0.5),
      lastTop + CARD_HEIGHT * 0.5,
    );

    const from = positions.value[id];
    const to = slotAt(dragTop.value, countSV.value, sectioned.value);
    if (from === undefined || to === from) return;
    const next: Record<string, number> = {};
    const current = positions.value;
    for (const key in current) {
      const slot = current[key];
      if (key === id) next[key] = to;
      else if (from < to && slot > from && slot <= to) next[key] = slot - 1;
      else if (from > to && slot >= to && slot < from) next[key] = slot + 1;
      else next[key] = slot;
    }
    positions.value = next;
    scheduleOnRN(handleSlotChange);
  }, [activeId, dropping, countSV, sectioned, startTop, translation, scrollY, startScroll, dragTop, positions, handleSlotChange]);

  const autoScroll = useFrameCallback((frame) => {
    if (activeId.value === null || dropping.value || fingerY.value < 0) return;
    const y = fingerY.value;
    const bottomEdge = viewportHeight.value - bottomInsetSV.value;
    let speed = 0;
    if (y < AUTOSCROLL_ZONE) {
      speed = -AUTOSCROLL_MAX_SPEED * Math.min(1, 1 - y / AUTOSCROLL_ZONE);
    } else if (y > bottomEdge - AUTOSCROLL_ZONE) {
      speed =
        AUTOSCROLL_MAX_SPEED *
        Math.min(1, (y - (bottomEdge - AUTOSCROLL_ZONE)) / AUTOSCROLL_ZONE);
    }
    if (speed === 0) return;
    const step = speed * Math.min(2, (frame.timeSincePreviousFrame ?? 16.7) / 16.7);
    const maxScroll = Math.max(0, contentHeight.value - viewportHeight.value);
    const next = Math.min(Math.max(scrollY.value + step, 0), maxScroll);
    if (Math.abs(next - scrollY.value) < 0.5) return;
    scrollTo(scrollRef, 0, next, false);
    scrollY.value = next;
    followFinger();
  }, false);

  const autoScrollRef = useRef(autoScroll);
  autoScrollRef.current = autoScroll;
  const setAutoScroll = useCallback(
    (active: boolean) => autoScrollRef.current.setActive(active),
    [],
  );

  // Springs the lifted card into its slot, then hands the order to JS.
  const drop = useCallback(() => {
    "worklet";
    const id = activeId.value;
    if (id === null || dropping.value) return;
    dropping.value = true;
    fingerY.value = -1;
    scheduleOnRN(setAutoScroll, false);
    const target = slotTop(positions.value[id] ?? 0, sectioned.value);
    dragTop.value = withSpring(target, DROP_SPRING, () => {
      const current = positions.value;
      const orderedIds = Object.keys(current).sort((a, b) => current[a] - current[b]);
      activeId.value = null;
      dropping.value = false;
      scheduleOnRN(handleSettled, orderedIds);
    });
  }, [activeId, dropping, fingerY, setAutoScroll, positions, sectioned, dragTop, handleSettled]);

  const makeGesture = useCallback(
    (id: string) =>
      Gesture.Pan()
        .activateAfterLongPress(LONG_PRESS_MS)
        .onStart(() => {
          // One card at a time; ignore a second finger or a lift mid-drop.
          if (activeId.value !== null) return;
          const slot = positions.value[id];
          if (slot === undefined) return;
          const layout = measure(scrollRef);
          if (layout) {
            viewportTop.value = layout.pageY;
            viewportHeight.value = layout.height;
          }
          startTop.value = slotTop(slot, sectioned.value);
          dragTop.value = startTop.value;
          startScroll.value = scrollY.value;
          translation.value = 0;
          fingerY.value = -1;
          activeId.value = id;
          scheduleOnRN(handleLift);
          scheduleOnRN(setAutoScroll, true);
        })
        .onUpdate((event) => {
          if (activeId.value !== id || dropping.value) return;
          translation.value = event.translationY;
          fingerY.value = event.absoluteY - viewportTop.value;
          followFinger();
        })
        // Runs for every ending — release, cancel or interruption — so a card
        // can never stay lifted.
        .onFinalize(() => {
          if (activeId.value !== id) return;
          drop();
        }),
    [activeId, positions, scrollRef, viewportTop, viewportHeight, sectioned, startTop, dragTop, startScroll, scrollY, translation, fingerY, dropping, handleLift, setAutoScroll, followFinger, drop],
  );

  const sort = useMemo<SortState>(
    () => ({ positions, activeId, dropping, dragTop, sectioned, makeGesture }),
    [positions, activeId, dropping, dragTop, sectioned, makeGesture],
  );

  const canReplace = Boolean(onReplaceExercise);
  const canDelete = Boolean(onDeleteExercise);

  const handleViewportLayout = useCallback(
    (e: LayoutChangeEvent) => {
      viewportHeight.value = e.nativeEvent.layout.height;
    },
    [viewportHeight],
  );
  const handleContentSize = useCallback(
    (_w: number, h: number) => {
      contentHeight.value = h;
    },
    [contentHeight],
  );

  return (
    <AnimatedScrollView
      ref={scrollRef}
      onScroll={scrollHandler}
      scrollEventThrottle={16}
      onLayout={handleViewportLayout}
      onContentSizeChange={handleContentSize}
      scrollEnabled={!isDragging}
      style={styles.listContainer}
      contentContainerStyle={[styles.exerciseList, style]}
    >
      <View style={styles.listHeader}>
        {ListHeaderComponent}
        {showRecommendationSections && aiCount > 0 ? (
          <View style={styles.recommendationHeader}>
            <View style={styles.recommendationHeaderLead}>
              <View style={styles.recommendationIcon}>
                <Sparkles size={14} color={ACCENT} strokeWidth={2.4} />
              </View>
              <Text style={styles.recommendationTitle}>AI RECOMMENDED</Text>
            </View>
            <View style={styles.countPill}>
              <Text style={styles.countPillText}>{aiCount} PICKS</Text>
            </View>
          </View>
        ) : null}
      </View>

      <View style={{ height: areaHeight }}>
        {hasSections ? (
          <View
            style={[styles.regularHeader, { top: AI_PICKS * SLOT - ITEM_GAP }]}
            pointerEvents="none"
          >
            <Text style={styles.regularTitle}>REGULAR EXERCISES</Text>
            <View style={styles.regularRule} />
            <Text style={styles.recommendationCount}>{regularCount} MORE</Text>
          </View>
        ) : null}

        {displayExercises.map((item, i) => (
          <ExerciseRow
            key={item.id}
            item={item}
            slot={i}
            displayIndex={i + 1}
            isCompleted={completedIdSet.has(item.id)}
            canReplace={canReplace}
            canDelete={canDelete}
            handlersRef={handlersRef}
            sort={sort}
          />
        ))}
      </View>

      {ListFooterComponent}
    </AnimatedScrollView>
  );
};

// Reusable aliases
export const WorkoutExerciseCard = PushDayExerciseCard;
export const WorkoutExerciseList = PushDayExerciseList;

const styles = StyleSheet.create({
  exerciseList: {
    width: "100%",
  },
  listContainer: {
    flex: 1,
  },
  listHeader: {
    position: "relative",
  },
  sortableRow: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: CARD_HEIGHT,
  },
  recommendationHeader: {
    minHeight: 34,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 2,
    marginBottom: 4,
  },
  recommendationHeaderLead: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  recommendationIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(56,189,248,0.10)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.22)",
  },
  recommendationTitle: {
    ...typography.sectionTitle,
    color: "#E5EEF8",
  },
  recommendationCount: {
    ...typography.badge,
    color: "#7C8BA1",
  },
  regularHeader: {
    position: "absolute",
    left: 0,
    right: 0,
    height: SECTION_DIVIDER_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    zIndex: 100,
    elevation: 10,
  },
  regularTitle: {
    ...typography.badge,
    color: "#CBD5E1",
  },
  regularRule: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: "rgba(56,189,248,0.22)",
  },
  cardWrapper: {
    position: "relative",
    width: "100%",
  },
  revealedActionsBackground: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    paddingRight: 6,
    gap: 10,
    zIndex: 1,
  },
  actionItemCol: {
    alignItems: "center",
    justifyContent: "center",
    width: 60,
  },
  replaceCircleBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "rgba(56,189,248,0.14)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  replaceActionLabel: {
    ...typography.caption,
    color: ACCENT_SOFT,
    marginTop: 5,
  },
  deleteCircleBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "rgba(239,68,68,0.16)",
    borderWidth: 1,
    borderColor: "rgba(248,113,113,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  deleteActionLabel: {
    ...typography.caption,
    color: "#F87171",
    marginTop: 5,
  },
  animatedCardContainer: {
    width: "100%",
    zIndex: 2,
  },
  exerciseCard: {
    height: CARD_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#111A25",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.16)",
    borderRadius: 22,
    paddingHorizontal: 12,
  },
  exerciseCardCompleted: {
    borderColor: "rgba(56,189,248,0.45)",
    backgroundColor: "#0F1E2C",
  },
  thumbnailWrapper: {
    width: 62,
    height: 62,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#0B111B",
    position: "relative",
  },
  thumbnailImage: {
    width: "100%",
    height: "100%",
  },
  thumbnailImageCompleted: {
    opacity: 0.55,
  },
  indexBadge: {
    position: "absolute",
    top: 5,
    left: 5,
    minWidth: 22,
    alignItems: "center",
    backgroundColor: "rgba(6,8,16,0.72)",
    borderRadius: 999,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
  },
  indexBadgeCompleted: {
    backgroundColor: "rgba(6,8,16,0.85)",
    borderColor: "rgba(56,189,248,0.45)",
  },
  indexBadgeText: {
    ...typography.badge,
    letterSpacing: 0.4,
    color: "#FFFFFF",
  },
  indexBadgeTextCompleted: {
    color: ACCENT_SOFT,
  },
  thumbnailCheckBadge: {
    position: "absolute",
    bottom: 5,
    right: 5,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "rgba(6,8,16,0.9)",
    borderWidth: 1,
    borderColor: ACCENT,
    alignItems: "center",
    justifyContent: "center",
  },
  exerciseTextContainer: {
    flex: 1,
    minWidth: 0,
    marginLeft: 12,
    marginRight: 8,
    justifyContent: "center",
    gap: 6,
  },
  exerciseTitle: {
    ...typography.cardTitle,
    fontSize: 13,
    lineHeight: 17,
    height: 34,
    letterSpacing: 0.2,
    color: "#F8FAFC",
    textTransform: "uppercase",
  },
  exerciseTitleCompleted: {
    color: "#94A3B8",
  },
  exerciseSubtitle: {
    ...typography.caption,
    flex: 1,
    minWidth: 0,
    paddingRight: 76,
    color: "#8B9AB0",
  },
  exerciseMetaRow: {
    position: "relative",
    minHeight: 18,
    flexDirection: "row",
    alignItems: "center",
  },
  exerciseXpBadge: {
    position: "absolute",
    right: 0,
    top: 0,
  },
  completedStatusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
    minWidth: 0,
    paddingRight: 76,
  },
  completedDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: ACCENT,
  },
  completedStatusText: {
    ...typography.badge,
    color: ACCENT_SOFT,
  },
  restingActionContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  playButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.3)",
    backgroundColor: "rgba(56,189,248,0.10)",
    alignItems: "center",
    justifyContent: "center",
  },
  playIcon: {
    marginLeft: 2,
  },
  completedCheckCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#0EA5E9",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
    alignItems: "center",
    justifyContent: "center",
  },
  countPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "rgba(56,189,248,0.10)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.25)",
  },
  countPillText: {
    ...typography.badge,
    color: ACCENT_SOFT,
  },
});
