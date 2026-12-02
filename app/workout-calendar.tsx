import { CustomHeader } from "@/shared/components/navigation/CustomHeader";
import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
  ArrowLeftRight,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  GripVertical,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react-native";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { Text } from "@/shared/components/typography";
import Svg, { Line as SvgLine } from "react-native-svg";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  assignWorkoutSchedule,
  getTodayDateKey,
  removeWorkoutSchedule,
  setActiveScheduleDate,
  setSelectedWorkoutCategory,
} from "@/store/slices/workoutSlice";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { typography } from "@/theme/typography";
import { ScreenBackground } from "@/shared/components/layout/ScreenBackground";

const { width } = Dimensions.get("window");

// Helper to resolve regional week configuration (Sunday vs Monday start according to locale/region)
export function getRegionWeekConfig(): {
  daysOfWeek: string[];
  firstDayOfWeek: number; // 0 for Sunday, 1 for Monday
} {
  try {
    const locale =
      Intl.DateTimeFormat().resolvedOptions().locale || "en-US";
    const intlLocale = new (Intl as any).Locale(locale);
    let firstDay = 1; // Default to Monday (ISO)
    if (intlLocale.weekInfo && typeof intlLocale.weekInfo.firstDay === "number") {
      firstDay = intlLocale.weekInfo.firstDay === 7 ? 0 : intlLocale.weekInfo.firstDay;
    } else {
      // Regions where week starts on Sunday: US, CA, MX, JP, SA, IL, PH, BR, AU, NZ, SG, HK, TW, KR, IN, BD, etc.
      const sundayLocales = /-(US|CA|MX|JP|SA|IL|PH|BR|AU|NZ|SG|HK|TW|KR|IN|BD)$/i;
      if (sundayLocales.test(locale) || locale.toLowerCase().startsWith("en-us")) {
        firstDay = 0;
      }
    }

    if (firstDay === 0) {
      return {
        firstDayOfWeek: 0,
        daysOfWeek: ["SU", "MO", "TU", "WE", "TH", "FR", "SA"],
      };
    }
  } catch {}

  return {
    firstDayOfWeek: 1,
    daysOfWeek: ["MO", "TU", "WE", "TH", "FR", "SA", "SU"],
  };
}

const DAYS_OF_WEEK = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];
const MONTH_NAMES = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
];

export interface WorkoutTemplate {
  id: string;
  name: string;
  tag: string;
  color: string;
  bgColor: string;
  borderColor: string;
  bgGrad: [string, string];
}

export const WORKOUT_SPLITS: WorkoutTemplate[] = [
  {
    id: "push",
    name: "Push Day",
    tag: "PUSH",
    color: "#38BDF8",
    bgColor: "rgba(56, 189, 248, 0.22)",
    borderColor: "#38BDF8",
    bgGrad: ["#0284C7", "#38BDF8"],
  },
  {
    id: "pull",
    name: "Pull Day",
    tag: "PULL",
    color: "#2DD4BF",
    bgColor: "rgba(45, 212, 191, 0.22)",
    borderColor: "#2DD4BF",
    bgGrad: ["#0F766E", "#2DD4BF"],
  },
  {
    id: "chest",
    name: "Chest Day",
    tag: "CHEST",
    color: "#38BDF8",
    bgColor: "rgba(56, 189, 248, 0.22)",
    borderColor: "#38BDF8",
    bgGrad: ["#0284C7", "#38BDF8"],
  },
  {
    id: "back",
    name: "Back Day",
    tag: "BACK",
    color: "#2DD4BF",
    bgColor: "rgba(45, 212, 191, 0.22)",
    borderColor: "#2DD4BF",
    bgGrad: ["#0F766E", "#2DD4BF"],
  },
  {
    id: "arms",
    name: "Arm Day",
    tag: "ARMS",
    color: "#38BDF8",
    bgColor: "rgba(56, 189, 248, 0.22)",
    borderColor: "#38BDF8",
    bgGrad: ["#0284C7", "#38BDF8"],
  },
  {
    id: "shoulders",
    name: "Shoulder Day",
    tag: "SHOULDER",
    color: "#2DD4BF",
    bgColor: "rgba(45, 212, 191, 0.22)",
    borderColor: "#2DD4BF",
    bgGrad: ["#0F766E", "#2DD4BF"],
  },
  {
    id: "upper",
    name: "Upper Body",
    tag: "UPPER",
    color: "#2DD4BF",
    bgColor: "rgba(45, 212, 191, 0.22)",
    borderColor: "#2DD4BF",
    bgGrad: ["#0F766E", "#2DD4BF"],
  },
  {
    id: "lower",
    name: "Lower Body",
    tag: "LOWER",
    color: "#38BDF8",
    bgColor: "rgba(56, 189, 248, 0.22)",
    borderColor: "#38BDF8",
    bgGrad: ["#0284C7", "#38BDF8"],
  },
  {
    id: "full",
    name: "Full Body",
    tag: "FULL",
    color: "#2DD4BF",
    bgColor: "rgba(45, 212, 191, 0.22)",
    borderColor: "#2DD4BF",
    bgGrad: ["#0F766E", "#2DD4BF"],
  },
];

const DRAG_ACCENT = "#38BDF8";
const DRAG_BACKGROUND = "rgba(56, 189, 248, 0.22)";
const DRAG_GRADIENT = ["#38BDF8", "#0284C7"] as const;
const BUTTON_GRADIENT = ["#38BDF8", "#0EA5E9", "#0284C7"] as const;
const SHEEN = ["rgba(255,255,255,0.22)", "rgba(255,255,255,0)"] as const;
const SURFACE_WASH = [
  "rgba(56,189,248,0.12)",
  "rgba(139,92,246,0.07)",
  "rgba(255,255,255,0.02)",
] as const;

interface CalendarCell {
  date: number;
  currentMonth: boolean;
  type?: "completed" | "scheduled" | "today";
  label?: string;
  color?: string;
  bgColor?: string;
  borderColor?: string;
  isCustom?: boolean;
}

// Helper to resolve workout category theme colors by label
function getCategoryColors(label?: string) {
  if (!label) return null;
  const normalized = label.trim().toLowerCase();
  const matchedSplit = WORKOUT_SPLITS.find(
    (s) =>
      s.name.toLowerCase() === normalized ||
      s.tag.toLowerCase() === normalized ||
      normalized.includes(s.name.toLowerCase()) ||
      normalized.includes(s.tag.toLowerCase()),
  );
  if (matchedSplit) {
    return {
      color: matchedSplit.color,
      bgColor: matchedSplit.bgColor,
      borderColor: matchedSplit.borderColor,
    };
  }
  if (normalized.includes("chest")) {
    return {
      color: "#38BDF8",
      bgColor: "rgba(56, 189, 248, 0.22)",
      borderColor: "#38BDF8",
    };
  }
  return null;
}

export function getSplitByLabel(label?: string): WorkoutTemplate {
  if (!label) return WORKOUT_SPLITS[0];
  const normalized = label.trim().toLowerCase();
  const matchedSplit = WORKOUT_SPLITS.find(
    (s) =>
      s.name.toLowerCase() === normalized ||
      s.tag.toLowerCase() === normalized ||
      normalized.includes(s.name.toLowerCase()) ||
      normalized.includes(s.tag.toLowerCase()),
  );
  if (matchedSplit) return matchedSplit;
  return {
    id: "custom",
    name: label,
    tag: label.slice(0, 4).toUpperCase(),
    color: "#38BDF8",
    bgColor: "rgba(56, 189, 248, 0.22)",
    borderColor: "#38BDF8",
    bgGrad: ["#0284C7", "#38BDF8"],
  };
}

function generateInitialCalendar(
  year: number,
  month: number,
  firstDayOfWeek: number = 1
): CalendarCell[] {
  const firstDay = new Date(year, month, 1).getDay();
  const startOffset =
    firstDayOfWeek === 0
      ? firstDay
      : firstDay === 0
        ? 6
        : firstDay - 1;

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const data: CalendarCell[] = [];

  for (let i = startOffset - 1; i >= 0; i--) {
    data.push({
      date: daysInPrevMonth - i,
      currentMonth: false,
    });
  }

  const today = new Date();
  for (let i = 1; i <= daysInMonth; i++) {
    const isToday =
      today.getFullYear() === year &&
      today.getMonth() === month &&
      today.getDate() === i;

    data.push({
      date: i,
      currentMonth: true,
      type: isToday ? "today" : undefined,
      label: "",
    });
  }

  const remainingCells = data.length % 7;
  const paddingEnd = remainingCells === 0 ? 0 : 7 - remainingCells;

  for (let i = 1; i <= paddingEnd; i++) {
    data.push({
      date: i,
      currentMonth: false,
    });
  }

  return data;
}

// Shortest tag form inside calendar days.
const SHORT_TAGS: Record<string, string> = { LOWER: "LOW", SHOULDER: "DELTS" };

// Draggable workout chip (tray). Hold to drag onto a day, or tap to select.
function DraggableSplitChip({
  split,
  isActive,
  onPress,
  onDragStart,
  onDragMove,
  onDragEnd,
}: {
  split: WorkoutTemplate;
  isActive: boolean;
  onPress: () => void;
  onDragStart: (split: WorkoutTemplate, startX: number, startY: number) => void;
  onDragMove: (x: number, y: number) => void;
  onDragEnd: (split: WorkoutTemplate, endX: number, endY: number) => void;
}) {
  const panGesture = useMemo(() => {
    return Gesture.Pan()
      .activateAfterLongPress(260)
      .onStart((e) => {
        "worklet";
        runOnJS(onDragStart)(split, e.absoluteX, e.absoluteY);
      })
      .onUpdate((e) => {
        "worklet";
        runOnJS(onDragMove)(e.absoluteX, e.absoluteY);
      })
      .onEnd((e) => {
        "worklet";
        runOnJS(onDragEnd)(split, e.absoluteX, e.absoluteY);
      })
      .onFinalize(() => {
        "worklet";
      });
  }, [split, onDragStart, onDragMove, onDragEnd]);

  return (
    <GestureDetector gesture={panGesture}>
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityState={{ selected: isActive }}
        accessibilityLabel={`${split.name}. Hold and drag onto a day, or tap to select.`}
        style={[styles.chip, isActive && styles.chipActive]}
      >
        {isActive && (
          <LinearGradient
            colors={DRAG_GRADIENT}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        )}
        <GripVertical size={11} color={isActive ? "rgba(255,255,255,0.8)" : "#64748B"} />
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.75}
          style={[styles.chipText, isActive && styles.chipTextActive]}
        >
          {split.name}
        </Text>
      </TouchableOpacity>
    </GestureDetector>
  );
}

// Calendar day cell: tap to view/assign, hold to move a scheduled workout.
interface DraggableCalendarCellProps {
  item: CalendarCell;
  isToday: boolean;
  isPast: boolean;
  isCompleted: boolean;
  isScheduled: boolean;
  isHovered: boolean;
  isCellDragging: boolean;
  onPress: (item: CalendarCell) => void;
  onDragStart: (item: CalendarCell, startX: number, startY: number) => void;
  onDragMove: (x: number, y: number) => void;
  onDragEnd: (item: CalendarCell, endX: number, endY: number) => void;
}

const DraggableCalendarCell = React.memo(function DraggableCalendarCell({
  item,
  isToday,
  isPast,
  isCompleted,
  isScheduled,
  isHovered,
  isCellDragging,
  onPress,
  onDragStart,
  onDragMove,
  onDragEnd,
}: DraggableCalendarCellProps) {
  const hasWorkout = Boolean(
    item.currentMonth && (item.label || isCompleted || isScheduled)
  );

  const panGesture = useMemo(() => {
    return Gesture.Pan()
      .enabled(hasWorkout)
      .activateAfterLongPress(260)
      .onStart((e) => {
        "worklet";
        runOnJS(onDragStart)(item, e.absoluteX, e.absoluteY);
      })
      .onUpdate((e) => {
        "worklet";
        runOnJS(onDragMove)(e.absoluteX, e.absoluteY);
      })
      .onEnd((e) => {
        "worklet";
        runOnJS(onDragEnd)(item, e.absoluteX, e.absoluteY);
      })
      .onFinalize(() => {
        "worklet";
      });
  }, [hasWorkout, item, onDragStart, onDragMove, onDragEnd]);

  const splitTag = useMemo(() => {
    if (!item.label) return "";
    const split = getSplitByLabel(item.label);
    const tag = split?.tag || item.label.slice(0, 5).toUpperCase();
    return SHORT_TAGS[tag] || tag;
  }, [item.label]);

  if (!item.currentMonth) {
    return (
      <View style={styles.cell} />
    );
  }

  const boxStyle = isToday
    ? styles.dayBoxToday
    : hasWorkout
      ? isPast
        ? styles.dayBoxPast
        : styles.dayBoxScheduled
      : styles.dayBoxRest;
  const numberStyle = isToday
    ? styles.dayNumberToday
    : hasWorkout
      ? isPast
        ? styles.dayNumberPast
        : styles.dayNumberScheduled
      : styles.dayNumberRest;

  return (
    <View style={styles.cell}>
      <GestureDetector gesture={panGesture}>
        <TouchableOpacity
          activeOpacity={0.78}
          onPress={() => onPress(item)}
          accessibilityRole="button"
          accessibilityLabel={`${item.date}${splitTag ? `, ${splitTag}` : ", rest day"}`}
          style={[
            styles.dayBox,
            boxStyle,
            isHovered && styles.dayBoxHovered,
            isCellDragging && styles.dayBoxDragging,
          ]}
        >
          {isToday && (
            <LinearGradient
              colors={DRAG_GRADIENT}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
          )}
          <Text style={[styles.dayNumber, numberStyle]}>{item.date}</Text>
          {splitTag ? (
            <Text
              style={[
                styles.dayTag,
                isToday ? styles.dayTagToday : isPast ? styles.dayTagPast : null,
              ]}
              numberOfLines={1}
            >
              {splitTag}
            </Text>
          ) : null}
        </TouchableOpacity>
      </GestureDetector>
    </View>
  );
});

export default function WorkoutCalendarScreen() {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const activeWorkoutCategory = useAppSelector(
    (state) => state.workout.selectedWorkoutCategory
  );
  const calendarSchedules = useAppSelector(
    (state) => state.workout.calendarSchedules || {},
  );
  const todayKey = getTodayDateKey();
  const activeScheduleDateKey = useAppSelector(
    (state) => state.workout.activeScheduleDateKey || todayKey,
  );
  const calendarGridRef = useRef<View>(null);

  // Regional week configuration (Sunday vs Monday start according to user's region/locale)
  const { daysOfWeek, firstDayOfWeek } = useMemo(
    () => getRegionWeekConfig(),
    [],
  );

  // Month navigation - defaults to current day according to user's local timezone/region
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const currentYear = currentDate.getFullYear();
  const currentMonthIdx = currentDate.getMonth();

  // Active workout split selection (for tap-to-place)
  const [activeSelectedSplit, setActiveSelectedSplit] =
    useState<WorkoutTemplate | null>(null);

  // Modal Sheet for inspecting or modifying a specific date
  const [dateModalCell, setDateModalCell] = useState<CalendarCell | null>(null);

  // Drag State (JS state + Reanimated Shared Values)
  const [activeDragSplit, setActiveDragSplit] =
    useState<WorkoutTemplate | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [hoveredDate, setHoveredDate] = useState<number | null>(null);
  const [dragSourceDate, setDragSourceDate] = useState<number | null>(null);

  // Custom Cyber Conflict Alert Modal State
  const [conflictModalData, setConflictModalData] = useState<{
    sourceDate: number | null;
    targetDate: number;
    sourceSplit: WorkoutTemplate;
    targetSplitName: string;
  } | null>(null);

  const triggerHaptic = useCallback(
    (
      style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light,
    ) => {
      if (Platform.OS !== "web") {
        Haptics.impactAsync(style).catch(() => {});
      }
    },
    [],
  );

  // Dynamic in-button status feedback when moving or assigning splits
  const [buttonFeedbackMessage, setButtonFeedbackMessage] = useState<string | null>(null);
  const [lastUndoAction, setLastUndoAction] = useState<(() => void) | null>(null);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const triggerButtonFeedback = useCallback((msg: string, undoFn?: () => void) => {
    if (feedbackTimerRef.current) {
      clearTimeout(feedbackTimerRef.current);
    }
    setButtonFeedbackMessage(msg.toUpperCase());
    setLastUndoAction(() => (undoFn ? undoFn : null));
    feedbackTimerRef.current = setTimeout(() => {
      setButtonFeedbackMessage(null);
      setLastUndoAction(null);
    }, 2800);
  }, []);

  const handleUndo = useCallback(() => {
    if (feedbackTimerRef.current) {
      clearTimeout(feedbackTimerRef.current);
    }
    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
    if (lastUndoAction) {
      lastUndoAction();
    }
    setButtonFeedbackMessage(null);
    setLastUndoAction(null);
  }, [lastUndoAction, triggerHaptic]);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) {
        clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  // Shared values for high-frequency 60 FPS animation
  const dragX = useSharedValue(0);
  const dragY = useSharedValue(0);
  const isGlobalDragging = useSharedValue(false);

  // Grid bounding box state in screen coordinates
  const [gridBounds, setGridBounds] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);

  const handlePrevMonth = () => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    setCurrentDate((prev) => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() - 1);
      return newDate;
    });
  };

  const handleNextMonth = () => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    setCurrentDate((prev) => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + 1);
      return newDate;
    });
  };

  const [isUpdatingSchedule, setIsUpdatingSchedule] = useState(false);

  const handleUpdateSchedule = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    }
    setIsUpdatingSchedule(true);

    setTimeout(() => {
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success,
        ).catch(() => {});
      }
      setIsUpdatingSchedule(false);
      // Navigate straight to the Home page after updating properly
      router.replace("/(tabs)/home");
    }, 1100);
  };

  const prevMonthIdx = currentMonthIdx === 0 ? 11 : currentMonthIdx - 1;
  const prevMonthName = MONTH_NAMES[prevMonthIdx];
  const nextMonthIdx = currentMonthIdx === 11 ? 0 : currentMonthIdx + 1;
  const nextMonthName = MONTH_NAMES[nextMonthIdx];

  // Base calendar data merged with custom scheduled items from Redux
  const calendarData = useMemo(() => {
    const base = generateInitialCalendar(
      currentYear,
      currentMonthIdx,
      firstDayOfWeek
    );
    return base.map((item) => {
      if (!item.currentMonth) return item;
      const key = `${currentYear}-${currentMonthIdx}-${item.date}`;
      const scheduled = calendarSchedules[key];
      if (scheduled) {
        return {
          ...item,
          type:
            item.type === "today"
              ? "today"
              : scheduled.type || "scheduled",
          label: scheduled.splitName,
          color: scheduled.color,
          bgColor: scheduled.bgColor,
          borderColor: scheduled.borderColor,
          isCustom: true,
        };
      }
      return item;
    });
  }, [currentYear, currentMonthIdx, calendarSchedules, firstDayOfWeek]);

  const applyWorkoutToDate = useCallback(
    (targetDate: number, split: WorkoutTemplate) => {
      triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
      const key = `${currentYear}-${currentMonthIdx}-${targetDate}`;
      const today = new Date();
      const isToday =
        today.getFullYear() === currentYear &&
        today.getMonth() === currentMonthIdx &&
        today.getDate() === targetDate;

      const pathKey = split.id === "full" ? "fullbody" : split.id;
      dispatch(
        assignWorkoutSchedule({
          dateKey: key,
          splitId: pathKey,
          type: isToday ? "today" : "scheduled",
        }),
      );
    },
    [currentYear, currentMonthIdx, triggerHaptic, dispatch],
  );

  const removeWorkoutFromDate = useCallback(
    (targetDate: number) => {
      triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
      const key = `${currentYear}-${currentMonthIdx}-${targetDate}`;
      dispatch(removeWorkoutSchedule({ dateKey: key }));
    },
    [currentYear, currentMonthIdx, triggerHaptic, dispatch],
  );

  // Measure calendar grid on screen in window coordinates
  const measureCalendarGrid = useCallback(() => {
    calendarGridRef.current?.measureInWindow((x, y, width, height) => {
      if (width > 0 && height > 0) {
        setGridBounds({ x, y, width, height });
      }
    });
  }, []);

  // Determine which calendar date is under touch coordinate
  const getDateFromCoords = useCallback(
    (touchX: number, touchY: number): number | null => {
      if (!gridBounds || gridBounds.width === 0 || gridBounds.height === 0) {
        return null;
      }
      const relX = touchX - gridBounds.x;
      const relY = touchY - gridBounds.y;

      if (
        relX < 0 ||
        relX > gridBounds.width ||
        relY < 0 ||
        relY > gridBounds.height
      ) {
        return null;
      }

      const colWidth = gridBounds.width / 7;
      const numRows = Math.ceil(calendarData.length / 7);
      const rowHeight = gridBounds.height / numRows;

      const col = Math.floor(relX / colWidth);
      const row = Math.floor(relY / rowHeight);

      if (col >= 0 && col < 7 && row >= 0 && row < numRows) {
        const idx = row * 7 + col;
        const cell = calendarData[idx];
        if (cell && cell.currentMonth) {
          return cell.date;
        }
      }
      return null;
    },
    [gridBounds, calendarData],
  );

  // Drag Gesture Callbacks - from top tray chips
  const handleDragStart = useCallback(
    (split: WorkoutTemplate, startX: number, startY: number) => {
      measureCalendarGrid();
      triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
      setDragSourceDate(null);
      setActiveDragSplit(split);
      setIsDragging(true);

      dragX.value = startX;
      dragY.value = startY;
      isGlobalDragging.value = true;
    },
    [measureCalendarGrid, triggerHaptic, dragX, dragY, isGlobalDragging],
  );

  // Drag Gesture Callbacks - from existing calendar cells
  const handleCellDragStart = useCallback(
    (cell: CalendarCell, startX: number, startY: number) => {
      if (
        !cell.currentMonth ||
        (!cell.label && cell.type !== "completed" && cell.type !== "scheduled")
      ) {
        return;
      }
      measureCalendarGrid();
      triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);

      const split = getSplitByLabel(cell.label);
      setDragSourceDate(cell.date);
      setActiveDragSplit(split);
      setIsDragging(true);

      dragX.value = startX;
      dragY.value = startY;
      isGlobalDragging.value = true;
    },
    [measureCalendarGrid, triggerHaptic, dragX, dragY, isGlobalDragging],
  );

  const handleDragMove = useCallback(
    (x: number, y: number) => {
      dragX.value = x;
      dragY.value = y;

      const target = getDateFromCoords(x, y);
      if (target !== hoveredDate) {
        setHoveredDate(target);
        if (target !== null) {
          triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
        }
      }
    },
    [dragX, dragY, getDateFromCoords, hoveredDate, triggerHaptic],
  );

  // Re-organize calendar cell drop handler
  const handleCellDragEnd = useCallback(
    (sourceCell: CalendarCell, endX: number, endY: number) => {
      const targetDate = getDateFromCoords(endX, endY);
      const sourceDate = sourceCell.date;
      const split = getSplitByLabel(sourceCell.label);

      setIsDragging(false);
      setActiveDragSplit(null);
      setHoveredDate(null);
      isGlobalDragging.value = false;
      setDragSourceDate(null);

      if (targetDate === null || targetDate === sourceDate) {
        return;
      }

      const targetKey = `${currentYear}-${currentMonthIdx}-${targetDate}`;
      const targetScheduled = calendarSchedules[targetKey];
      const targetCell = calendarData.find(
        (c) => c.currentMonth && c.date === targetDate,
      );
      const targetLabel = targetScheduled?.splitName || targetCell?.label;
      const targetHasWorkout = Boolean(targetLabel && targetLabel.trim().length > 0);

      if (targetHasWorkout) {
        // Trigger Cyber Confirmation Alert Popup
        triggerHaptic(Haptics.ImpactFeedbackStyle.Heavy);
        setConflictModalData({
          sourceDate,
          targetDate,
          sourceSplit: split,
          targetSplitName: targetLabel || "Scheduled Routine",
        });
      } else {
        // Move directly to empty / rest day
        triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
        removeWorkoutFromDate(sourceDate);
        applyWorkoutToDate(targetDate, split);

        const undo = () => {
          removeWorkoutFromDate(targetDate);
          applyWorkoutToDate(sourceDate, split);
        };
        triggerButtonFeedback(`Moved ${split.name} to Day ${targetDate}`, undo);
      }
    },
    [
      getDateFromCoords,
      currentYear,
      currentMonthIdx,
      calendarSchedules,
      calendarData,
      triggerHaptic,
      removeWorkoutFromDate,
      applyWorkoutToDate,
      triggerButtonFeedback,
      isGlobalDragging,
    ],
  );

  // Tray chip drop handler
  const handleDragEnd = useCallback(
    (split: WorkoutTemplate, endX: number, endY: number) => {
      const targetDate = getDateFromCoords(endX, endY);

      setIsDragging(false);
      setActiveDragSplit(null);
      setHoveredDate(null);
      isGlobalDragging.value = false;
      setDragSourceDate(null);

      if (targetDate === null) return;

      const targetKey = `${currentYear}-${currentMonthIdx}-${targetDate}`;
      const targetScheduled = calendarSchedules[targetKey];
      const targetCell = calendarData.find(
        (c) => c.currentMonth && c.date === targetDate,
      );
      const targetLabel = targetScheduled?.splitName || targetCell?.label;
      const targetHasWorkout = Boolean(targetLabel && targetLabel.trim().length > 0);

      if (targetHasWorkout && targetLabel !== split.name) {
        triggerHaptic(Haptics.ImpactFeedbackStyle.Heavy);
        setConflictModalData({
          sourceDate: null,
          targetDate,
          sourceSplit: split,
          targetSplitName: targetLabel || "Scheduled Routine",
        });
      } else {
        triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
        applyWorkoutToDate(targetDate, split);

        const undo = () => {
          removeWorkoutFromDate(targetDate);
        };
        triggerButtonFeedback(`Assigned ${split.name} to Day ${targetDate}`, undo);
      }
    },
    [
      getDateFromCoords,
      currentYear,
      currentMonthIdx,
      calendarSchedules,
      calendarData,
      triggerHaptic,
      applyWorkoutToDate,
      triggerButtonFeedback,
      isGlobalDragging,
    ],
  );

  const handleConfirmConflict = useCallback(() => {
    if (!conflictModalData) return;
    const { sourceDate, targetDate, sourceSplit, targetSplitName } = conflictModalData;

    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);

    const prevTargetSplit = getSplitByLabel(targetSplitName);

    if (sourceDate !== null) {
      removeWorkoutFromDate(sourceDate);
    }
    applyWorkoutToDate(targetDate, sourceSplit);

    setConflictModalData(null);

    const undo = () => {
      if (prevTargetSplit) {
        applyWorkoutToDate(targetDate, prevTargetSplit);
      } else {
        removeWorkoutFromDate(targetDate);
      }
      if (sourceDate !== null) {
        applyWorkoutToDate(sourceDate, sourceSplit);
      }
    };

    triggerButtonFeedback(
      sourceDate !== null
        ? `Moved ${sourceSplit.name} to Day ${targetDate}`
        : `Replaced Day ${targetDate} with ${sourceSplit.name}`,
      undo,
    );
  }, [
    conflictModalData,
    triggerHaptic,
    removeWorkoutFromDate,
    applyWorkoutToDate,
    triggerButtonFeedback,
  ]);

  const handleCancelConflict = useCallback(() => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    setConflictModalData(null);
  }, [triggerHaptic]);

  // Floating follower badge animated style (butter-smooth with Reanimated)
  const floatingBadgeStyle = useAnimatedStyle(() => {
    return {
      opacity: isGlobalDragging.value ? 1 : 0,
      transform: [
        { translateX: dragX.value - 60 },
        { translateY: dragY.value - 24 },
        { scale: isGlobalDragging.value ? 1.08 : 0.8 },
      ],
    };
  });

  const handleCellPress = (item: CalendarCell) => {
    if (!item.currentMonth) return;

    const key = `${currentYear}-${currentMonthIdx}-${item.date}`;
    dispatch(setActiveScheduleDate(key));

    // If an active split is selected from tray, apply it right away
    if (activeSelectedSplit) {
      applyWorkoutToDate(item.date, activeSelectedSplit);
      return;
    }

    // Otherwise, open bottom selector sheet
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    setDateModalCell(item);
  };

  const scheduledCount = useMemo(
    () =>
      calendarData.filter(
        (c) =>
          c.currentMonth &&
          (Boolean(c.label) || c.type === "scheduled" || c.type === "completed"),
      ).length,
    [calendarData],
  );

  return (
    <GestureHandlerRootView style={styles.container}>
      <ScreenBackground />
      <StatusBar style="light" />

      {/* Top Navigation Bar with Avatar & Actions */}
      <CustomHeader
        titleVariant="text"
        title=""
        showBackButton={true}
        showSearch={true}
        showNotifications={true}
        showAvatar={true}
        transparent={true}
        onPressBack={() =>
          router.canGoBack() ? router.back() : router.replace("/(tabs)/home")
        }
      />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom + 60, 80) },
        ]}
        showsVerticalScrollIndicator={false}
        scrollEnabled={!isDragging}
        onScroll={() => measureCalendarGrid()}
        scrollEventThrottle={16}
      >
        {/* Title Section */}
        <View style={styles.titleSection}>
          <View style={styles.maskedTitleWrapper}>
            <View style={styles.maskedTitleView}>
              <View style={styles.maskWrapper}>
                <Text style={[styles.mainTitle, { color: "#F6F8FF" }]} numberOfLines={1}>
                  WORKOUT CALENDAR
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Workout tray: hold & drag a workout onto a day, or tap to select */}
        <View style={styles.card}>
          <LinearGradient
            pointerEvents="none"
            colors={SURFACE_WASH}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.cardHeader}>
            <View style={styles.cardHeaderTitle}>
              <View style={styles.iconChip}>
                <Dumbbell size={14} color={DRAG_ACCENT} strokeWidth={2.3} />
              </View>
              <View style={styles.headerCopy}>
                <Text style={styles.cardTitle}>WORKOUTS</Text>
                <Text style={styles.cardHint} numberOfLines={1}>
                  Hold & drag onto a day · tap to select
                </Text>
              </View>
            </View>

            {activeSelectedSplit && (
              <TouchableOpacity
                onPress={() => {
                  triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
                  setActiveSelectedSplit(null);
                }}
                style={styles.clearBtn}
                activeOpacity={0.75}
                accessibilityRole="button"
                accessibilityLabel="Clear selected workout"
              >
                <X size={12} color="#CBD5E1" strokeWidth={2.6} />
                <Text style={styles.clearBtnText}>CLEAR</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.chipGrid}>
            {WORKOUT_SPLITS.map((split) => {
              const isActive = activeSelectedSplit?.id === split.id;
              return (
                <View key={split.id} style={styles.chipCell}>
                  <DraggableSplitChip
                    split={split}
                    isActive={isActive}
                    onPress={() => {
                      triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
                      setActiveSelectedSplit((prev) =>
                        prev?.id === split.id ? null : split,
                      );
                    }}
                    onDragStart={handleDragStart}
                    onDragMove={handleDragMove}
                    onDragEnd={handleDragEnd}
                  />
                </View>
              );
            })}
          </View>

          {activeSelectedSplit && (
            <View style={styles.hintBanner}>
              <Plus size={13} color={DRAG_ACCENT} strokeWidth={2.6} />
              <Text style={styles.hintText}>
                Tap any day to add{" "}
                <Text style={styles.hintStrong}>{activeSelectedSplit.name}</Text>
              </Text>
            </View>
          )}
        </View>

        {/* Calendar */}
        <View style={styles.card}>
          <LinearGradient
            pointerEvents="none"
            colors={SURFACE_WASH}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />

          {/* Month switcher */}
          <View style={styles.monthRow}>
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={handlePrevMonth}
              style={styles.monthArrow}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel={`Previous month, ${prevMonthName}`}
            >
              <ChevronLeft color="#CBD5E1" size={16} strokeWidth={2.4} />
            </TouchableOpacity>

            <View style={styles.monthCenter}>
              <Text style={styles.monthTitle}>
                {`${MONTH_NAMES[currentMonthIdx]} ${currentYear}`}
              </Text>
              <Text style={styles.monthSub}>
                {scheduledCount} {scheduledCount === 1 ? "workout" : "workouts"} planned
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.75}
              onPress={handleNextMonth}
              style={styles.monthArrow}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel={`Next month, ${nextMonthName}`}
            >
              <ChevronRight color="#CBD5E1" size={16} strokeWidth={2.4} />
            </TouchableOpacity>
          </View>

          {/* Weekday header */}
          <View style={styles.weekHeader}>
            {daysOfWeek.map((day) => (
              <View key={day} style={styles.weekHeaderCol}>
                <Text style={styles.weekHeaderText}>{day}</Text>
              </View>
            ))}
          </View>

          {/* Grid (measured in window for drop hit-testing) */}
          <View
            ref={calendarGridRef}
            onLayout={measureCalendarGrid}
            style={styles.grid}
          >
            {calendarData.map((item, index) => {
              const isCompleted = item.type === "completed";
              const isScheduled = item.type === "scheduled";
              const isToday = item.type === "today";
              const isHovered = hoveredDate === item.date && item.currentMonth;
              const isCellDragging = dragSourceDate === item.date;
              const today = new Date();
              today.setHours(0, 0, 0, 0);
              const isPast =
                new Date(currentYear, currentMonthIdx, item.date) < today;

              return (
                <DraggableCalendarCell
                  key={`${currentYear}-${currentMonthIdx}-${item.date}-${index}`}
                  item={item}
                  isToday={isToday}
                  isPast={isPast}
                  isCompleted={isCompleted}
                  isScheduled={isScheduled}
                  isHovered={isHovered}
                  isCellDragging={isCellDragging}
                  onPress={handleCellPress}
                  onDragStart={handleCellDragStart}
                  onDragMove={handleDragMove}
                  onDragEnd={handleCellDragEnd}
                />
              );
            })}
          </View>

          {/* Legend */}
          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendSwatch, styles.legendSwatchToday]} />
              <Text style={styles.legendText}>Today</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendSwatch, styles.legendSwatchPlanned]} />
              <Text style={styles.legendText}>Planned</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendSwatch, styles.legendSwatchRest]} />
              <Text style={styles.legendText}>Rest</Text>
            </View>
          </View>
        </View>

        {/* Save */}
        <TouchableOpacity
          activeOpacity={0.88}
          style={styles.ctaShadow}
          disabled={isUpdatingSchedule}
          onPress={handleUpdateSchedule}
          accessibilityRole="button"
          accessibilityLabel="Update workout schedule"
        >
          <LinearGradient
            colors={BUTTON_GRADIENT}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.ctaButton}
          >
            <LinearGradient
              pointerEvents="none"
              colors={SHEEN}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={styles.ctaSheen}
            />
            {buttonFeedbackMessage ? (
              <>
                <CheckCircle2 color="#FFFFFF" size={17} strokeWidth={2.4} />
                <Text style={styles.ctaText} numberOfLines={1}>
                  {buttonFeedbackMessage}
                </Text>
                <TouchableOpacity
                  activeOpacity={0.65}
                  onPress={(e) => {
                    e.stopPropagation();
                    handleUndo();
                  }}
                  hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                  style={styles.ctaTrail}
                  accessibilityRole="button"
                  accessibilityLabel="Undo"
                >
                  <X color="#FFFFFF" size={14} strokeWidth={2.8} />
                </TouchableOpacity>
              </>
            ) : (
              <>
                <RefreshCw color="#FFFFFF" size={17} strokeWidth={2.4} />
                <Text style={styles.ctaText}>UPDATE SCHEDULE</Text>
                <View style={styles.ctaTrail}>
                  <ArrowRight color="#FFFFFF" size={14} strokeWidth={2.6} />
                </View>
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>

      {/* Replace workout confirmation */}
      <Modal
        visible={!!conflictModalData}
        transparent={true}
        animationType="fade"
        onRequestClose={handleCancelConflict}
      >
        <Pressable style={styles.popupBackdrop} onPress={handleCancelConflict}>
          <Pressable style={styles.popupCard} onPress={(e) => e.stopPropagation()}>
            <LinearGradient
              pointerEvents="none"
              colors={SURFACE_WASH}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />

            <View style={styles.popupIcon}>
              <ArrowLeftRight size={22} color={DRAG_ACCENT} strokeWidth={2.4} />
            </View>

            <View style={styles.popupCopy}>
              <Text style={styles.popupTitle}>Replace workout?</Text>
              <Text style={styles.popupText}>
                Day {conflictModalData?.targetDate} already has a workout planned.
              </Text>
            </View>

            {/* Current -> new */}
            <View style={styles.swapRow}>
              <View style={styles.swapItem}>
                <Text style={styles.swapLabel}>CURRENT</Text>
                <View style={styles.swapPill}>
                  <Text style={styles.swapPillText} numberOfLines={1}>
                    {conflictModalData?.targetSplitName}
                  </Text>
                </View>
              </View>
              <View style={styles.swapArrow}>
                <ArrowRight size={14} color="#7DD3FC" strokeWidth={2.6} />
              </View>
              <View style={styles.swapItem}>
                <Text style={[styles.swapLabel, styles.swapLabelNew]}>NEW</Text>
                <View style={[styles.swapPill, styles.swapPillNew]}>
                  <Text style={[styles.swapPillText, styles.swapPillTextNew]} numberOfLines={1}>
                    {conflictModalData?.sourceSplit.name}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.popupActions}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleCancelConflict}
                style={[styles.popupBtn, styles.popupBtnGhost]}
                accessibilityRole="button"
                accessibilityLabel="Keep current workout"
              >
                <Text style={styles.popupBtnGhostText}>KEEP</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.88}
                onPress={handleConfirmConflict}
                style={styles.popupBtn}
                accessibilityRole="button"
                accessibilityLabel="Replace workout"
              >
                <LinearGradient
                  colors={BUTTON_GRADIENT}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.popupBtnFill}
                >
                  <LinearGradient
                    pointerEvents="none"
                    colors={SHEEN}
                    start={{ x: 0.5, y: 0 }}
                    end={{ x: 0.5, y: 1 }}
                    style={styles.ctaSheen}
                  />
                  <Text style={styles.popupBtnText}>REPLACE</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Updating schedule */}
      {isUpdatingSchedule && (
        <View style={styles.popupBackdrop}>
          <View style={[styles.popupCard, styles.loadingCard]}>
            <LinearGradient
              pointerEvents="none"
              colors={SURFACE_WASH}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.loadingRing}>
              <ActivityIndicator size="large" color={DRAG_ACCENT} />
            </View>
            <View style={styles.popupCopy}>
              <Text style={styles.popupTitle}>Updating schedule</Text>
              <Text style={styles.popupText}>Syncing your workouts to the calendar…</Text>
            </View>
          </View>
        </View>
      )}

      {/* Floating Drag Item Follower (Powered by Reanimated) */}
      {activeDragSplit && (
        <Animated.View
          pointerEvents="none"
          style={[styles.floatingDragBadge, floatingBadgeStyle]}
        >
          <LinearGradient
            colors={DRAG_GRADIENT}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.floatingDragGrad}
          >
            <GripVertical size={14} color="rgba(255,255,255,0.85)" style={{ marginRight: 6 }} />
            <Text style={styles.floatingDragText}>{activeDragSplit.name}</Text>
          </LinearGradient>
        </Animated.View>
      )}

      {/* Quick Select Modal Sheet when tapping a Date */}
      <Modal
        visible={!!dateModalCell}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setDateModalCell(null)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setDateModalCell(null)}
        >
          <Pressable
            style={styles.modalContent}
            onPress={(e) => e.stopPropagation()}
          >
            {/* Top Cyan/Purple Gradient Accent Bar */}
            <LinearGradient
              colors={["#0284C7", "#38BDF8", "#2DD4BF"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.modalTopLine}
            />

            {/* Pull Handle */}
            <View style={styles.modalHandle} />

            {(() => {
              if (!dateModalCell) return null;
              const modalDateKey = `${currentYear}-${currentMonthIdx}-${dateModalCell.date}`;
              const scheduledEntry = calendarSchedules[modalDateKey];
              const activeRoutineLabel = scheduledEntry?.splitName || dateModalCell.label;
              const hasRoutine = Boolean(activeRoutineLabel);
              const routineMeta = activeRoutineLabel
                ? getSplitByLabel(activeRoutineLabel)
                : null;
              const isRoutineToday =
                scheduledEntry?.type === "today" || dateModalCell.type === "today";
              const isRoutineCompleted =
                scheduledEntry?.type === "completed" ||
                dateModalCell.type === "completed";

              return (
                <>
                  {/* Header Row */}
                  <View style={styles.modalHeader}>
                    <View style={styles.modalHeaderInfo}>
                      <View style={styles.modalMicroTag}>
                        <View style={styles.modalCyanDot} />
                        <Text style={styles.modalMicroText}>
                          :: SCHEDULE INSPECTOR ::
                        </Text>
                      </View>
                      <Text style={styles.modalTitle}>
                        {`${MONTH_NAMES[currentMonthIdx]} ${dateModalCell.date}, ${currentYear}`}
                      </Text>

                      {hasRoutine ? (
                        <View
                          style={[
                            styles.modalStatusCapsule,
                            {
                              borderColor: routineMeta?.color || "#38BDF8",
                              backgroundColor:
                                routineMeta?.bgColor || "rgba(56, 189, 248, 0.15)",
                            },
                          ]}
                        >
                          <View
                            style={[
                              styles.modalStatusDot,
                              { backgroundColor: routineMeta?.color || "#38BDF8" },
                            ]}
                          />
                          <Text
                            style={[
                              styles.modalStatusText,
                              { color: routineMeta?.color || "#38BDF8" },
                            ]}
                          >
                            {activeRoutineLabel?.toUpperCase()} •{" "}
                            {isRoutineToday
                              ? "TODAY'S MISSION"
                              : isRoutineCompleted
                                ? "COMPLETED"
                                : "SCHEDULED"}
                          </Text>
                        </View>
                      ) : (
                        <View style={styles.modalRestCapsule}>
                          <View style={styles.modalRestDot} />
                          <Text style={styles.modalRestText}>
                            REST DAY • ACTIVE RECOVERY
                          </Text>
                        </View>
                      )}
                    </View>

                    <TouchableOpacity
                      onPress={() => setDateModalCell(null)}
                      style={styles.modalCloseBtn}
                      activeOpacity={0.7}
                    >
                      <X size={15} color="#94A3B8" />
                    </TouchableOpacity>
                  </View>

                  {/* Split Selection Grid */}
                  <View style={styles.modalSectionRow}>
                    <Text style={styles.modalSectionLabel}>
                      ASSIGN OR CHANGE SPLIT
                    </Text>
                    <Text style={styles.modalSectionSub}>TAP TO SET</Text>
                  </View>

                  <View style={styles.modalGrid2}>
                    {WORKOUT_SPLITS.map((split) => {
                      const isCurrent = activeRoutineLabel === split.name;

                      return (
                        <TouchableOpacity
                          key={split.id}
                          activeOpacity={0.75}
                          onPress={() => {
                            applyWorkoutToDate(dateModalCell.date, split);
                            setDateModalCell(null);
                          }}
                          style={[
                            styles.modalSplitCard,
                            isCurrent
                              ? {
                                  borderColor: split.color,
                                  backgroundColor: split.bgColor,
                                  shadowColor: split.color,
                                  shadowOpacity: 0.25,
                                  shadowRadius: 6,
                                }
                              : {
                                  borderColor: "rgba(255, 255, 255, 0.08)",
                                },
                          ]}
                        >
                          <View
                            style={[
                              styles.modalSplitColorDot,
                              { backgroundColor: split.color },
                            ]}
                          />
                          <Text
                            style={[
                              styles.modalSplitCardName,
                              isCurrent && { color: "#FFFFFF", fontWeight: "800" },
                            ]}
                          >
                            {split.name}
                          </Text>
                          {isCurrent && (
                            <Check
                              size={13}
                              color={split.color}
                              strokeWidth={3}
                              style={styles.modalSplitCheck}
                            />
                          )}
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  {/* Actions Row */}
                  {hasRoutine ? (
                    <View style={styles.modalActionsRow}>
                      <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => {
                          const matchedSplit = WORKOUT_SPLITS.find(
                            (s) => s.name === activeRoutineLabel,
                          );
                          const pathKey = matchedSplit
                            ? matchedSplit.id === "full"
                              ? "fullbody"
                              : matchedSplit.id
                            : "push";
                          dispatch(setSelectedWorkoutCategory(pathKey));
                          setDateModalCell(null);
                          router.push({
                            pathname: "/workouts",
                            params: { pathId: pathKey },
                          });
                        }}
                        style={styles.modalOpenRoutineBtnWrapper}
                      >
                        <LinearGradient
                          colors={["#00f2fe", "#4facfe"]}
                          start={{ x: 0, y: 0.5 }}
                          end={{ x: 1, y: 0.5 }}
                          style={styles.modalOpenRoutineBtn}
                        >
                          <Dumbbell size={15} color="#050811" />
                          <Text style={styles.modalOpenRoutineText}>
                            VIEW WORKOUT
                          </Text>
                        </LinearGradient>
                      </TouchableOpacity>

                      <TouchableOpacity
                        activeOpacity={0.75}
                        onPress={() => {
                          removeWorkoutFromDate(dateModalCell.date);
                          setDateModalCell(null);
                        }}
                        style={styles.modalClearBtn}
                      >
                        <Trash2 size={13} color="#F43F5E" />
                        <Text style={styles.modalClearText}>SET REST DAY</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <Text style={styles.modalHelperText}>
                      Tap any split above to schedule a workout for this date.
                    </Text>
                  )}
                </>
              );
            })()}
          </Pressable>
        </Pressable>
      </Modal>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#070A11",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
  },

  /* Title Section */
  titleSection: {
    marginTop: 0,
    marginBottom: 8,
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
    fontSize: 24,
    lineHeight: 30,
  },

  /* Drag Tray Card */


  /* Centered Circular Loading Overlay */

  /* Floating Drag Preview */
  floatingDragBadge: {
    position: "absolute",
    zIndex: 99999,
    elevation: 20,
    borderRadius: 14,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.8,
    shadowRadius: 12,
  },
  floatingDragGrad: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  floatingDragText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.5,
  },

  /* Modal Sheet */
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(4, 7, 14, 0.82)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#0D111A",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 34,
    borderWidth: 1,
    borderColor: "rgba(56, 189, 248, 0.2)",
    overflow: "hidden",
    position: "relative",
  },
  modalTopLine: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 2,
  },
  modalHandle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(255, 255, 255, 0.18)",
    alignSelf: "center",
    marginTop: 6,
    marginBottom: 14,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 14,
  },
  modalHeaderInfo: {
    flex: 1,
    paddingRight: 12,
  },
  modalMicroTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  modalCyanDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: "#00f2fe",
    shadowColor: "#00f2fe",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 3,
  },
  modalMicroText: {
    color: "#38BDF8",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
  },
  modalTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: 0.4,
  },
  modalStatusCapsule: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 6,
    paddingVertical: 3.5,
    paddingHorizontal: 8,
    alignSelf: "flex-start",
    marginTop: 7,
    gap: 6,
  },
  modalStatusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  modalStatusText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.4,
  },
  modalRestCapsule: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
    backgroundColor: "rgba(255, 255, 255, 0.04)",
    borderRadius: 6,
    paddingVertical: 3.5,
    paddingHorizontal: 8,
    alignSelf: "flex-start",
    marginTop: 7,
    gap: 6,
  },
  modalRestDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#64748B",
  },
  modalRestText: {
    color: "#94A3B8",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.4,
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.07)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalSectionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
    marginBottom: 10,
  },
  modalSectionLabel: {
    color: "#94A3B8",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  modalSectionSub: {
    color: "#64748B",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  modalGrid2: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 8,
    marginBottom: 14,
  },
  modalSplitCard: {
    flexBasis: "48.5%",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.035)",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderWidth: 1.5,
  },
  modalSplitColorDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    marginRight: 8,
  },
  modalSplitCardName: {
    color: "#CBD5E1",
    fontSize: 12,
    fontWeight: "700",
    flex: 1,
  },
  modalSplitCheck: {
    marginLeft: 4,
  },
  modalActionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 4,
  },
  modalOpenRoutineBtnWrapper: {
    flex: 1.6,
    borderRadius: 12,
    overflow: "hidden",
  },
  modalOpenRoutineBtn: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 7,
    paddingVertical: 13,
    borderRadius: 12,
  },
  modalOpenRoutineText: {
    color: "#050811",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.6,
  },
  modalClearBtn: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    paddingVertical: 13,
    borderRadius: 12,
    backgroundColor: "rgba(244, 63, 94, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(244, 63, 94, 0.25)",
  },
  modalClearText: {
    color: "#F43F5E",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.4,
  },
  modalHelperText: {
    color: "#64748B",
    fontSize: 10,
    textAlign: "center",
    marginTop: 6,
    marginBottom: 2,
    lineHeight: 14,
  },

  /* Simple, Neat & Clean Conflict Alert Modal */
  // ---- Cards ----
  card: {
    backgroundColor: "#111A25",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.18)",
    padding: 12,
    gap: 10,
    marginBottom: 10,
    overflow: "hidden",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  cardHeaderTitle: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headerCopy: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  iconChip: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(56,189,248,0.10)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.22)",
  },
  cardTitle: {
    ...typography.sectionTitle,
    color: "#E5EEF8",
  },
  cardHint: {
    ...typography.caption,
    color: "#8B9AB0",
  },
  clearBtn: {
    height: 30,
    paddingHorizontal: 10,
    borderRadius: 15,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.2)",
  },
  clearBtnText: {
    ...typography.badge,
    color: "#CBD5E1",
  },

  // ---- Workout chips ----
  chipGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 6,
  },
  chipCell: {
    width: "32.4%",
  },
  chip: {
    height: 36,
    borderRadius: 11,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 5,
    overflow: "hidden",
    backgroundColor: "rgba(255,255,255,0.03)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.22)",
  },
  chipActive: {
    borderColor: "rgba(255,255,255,0.25)",
  },
  chipText: {
    ...typography.caption,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: "600",
    color: "#E2E8F0",
    flex: 1,
  },
  chipTextActive: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  hintBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: "rgba(56,189,248,0.08)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.25)",
  },
  hintText: {
    ...typography.bodySmall,
    color: "#CBD5E1",
    flex: 1,
  },
  hintStrong: {
    fontWeight: "700",
    color: "#7DD3FC",
  },

  // ---- Month switcher ----
  monthRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  monthArrow: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.18)",
  },
  monthCenter: {
    flex: 1,
    alignItems: "center",
    gap: 0,
  },
  monthTitle: {
    ...typography.cardTitle,
    color: "#F8FAFC",
    letterSpacing: 0.6,
  },
  monthSub: {
    ...typography.caption,
    color: "#7DD3FC",
  },

  // ---- Grid ----
  weekHeader: {
    flexDirection: "row",
    marginBottom: -4,
  },
  weekHeaderCol: {
    width: "14.2857%",
    alignItems: "center",
  },
  weekHeaderText: {
    ...typography.overline,
    color: "#64748B",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  cell: {
    width: "14.2857%",
    height: 48,
    paddingHorizontal: 3,
    paddingVertical: 3,
  },
  dayBox: {
    flex: 1,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "transparent",
  },
  dayBoxRest: {
    backgroundColor: "transparent",
  },
  dayBoxScheduled: {
    backgroundColor: "rgba(56,189,248,0.14)",
    borderColor: "rgba(56,189,248,0.32)",
  },
  dayBoxPast: {
    backgroundColor: "rgba(56,189,248,0.06)",
  },
  dayBoxToday: {
    borderColor: "rgba(255,255,255,0.3)",
  },
  dayBoxHovered: {
    backgroundColor: "rgba(56,189,248,0.28)",
    borderColor: "#38BDF8",
    borderWidth: 2,
    transform: [{ scale: 1.06 }],
  },
  dayBoxDragging: {
    opacity: 0.3,
  },
  dayNumber: {
    ...typography.bodySmall,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  dayNumberRest: {
    color: "#94A3B8",
    fontWeight: "500",
  },
  dayNumberScheduled: {
    color: "#F8FAFC",
  },
  dayNumberPast: {
    color: "#94A3B8",
  },
  dayNumberToday: {
    color: "#FFFFFF",
    fontWeight: "800",
  },
  dayTag: {
    ...typography.microTag,
    color: "#7DD3FC",
  },
  dayTagPast: {
    color: "#64748B",
  },
  dayTagToday: {
    color: "#FFFFFF",
  },

  // ---- Legend ----
  legend: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 16,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  legendSwatch: {
    width: 12,
    height: 12,
    borderRadius: 4,
    borderWidth: 1,
  },
  legendSwatchToday: {
    backgroundColor: "#38BDF8",
    borderColor: "#38BDF8",
  },
  legendSwatchPlanned: {
    backgroundColor: "rgba(56,189,248,0.14)",
    borderColor: "rgba(56,189,248,0.45)",
  },
  legendSwatchRest: {
    backgroundColor: "transparent",
    borderColor: "rgba(148,163,184,0.35)",
  },
  legendText: {
    ...typography.caption,
    color: "#94A3B8",
  },

  // ---- Save button ----
  ctaShadow: {
    borderRadius: 16,
    marginTop: 2,
    ...Platform.select({
      ios: {
        shadowColor: "#0EA5E9",
        shadowOpacity: 0.35,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
      },
      android: {},
      default: { boxShadow: "0px 8px 20px rgba(14,165,233,0.30)" },
    }),
  },
  ctaButton: {
    height: 48,
    borderRadius: 16,
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
  },
  ctaSheen: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "55%",
  },
  ctaText: {
    ...typography.button,
    color: "#FFFFFF",
    letterSpacing: 1,
    flexShrink: 1,
  },
  ctaTrail: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  // ---- Popups ----
  popupBackdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(2, 6, 14, 0.78)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  popupCard: {
    width: "100%",
    maxWidth: 340,
    alignItems: "center",
    gap: 16,
    padding: 22,
    borderRadius: 26,
    overflow: "hidden",
    backgroundColor: "#111A25",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.22)",
  },
  popupIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(56,189,248,0.12)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.3)",
  },
  popupCopy: {
    alignItems: "center",
    gap: 6,
  },
  popupTitle: {
    ...typography.cardTitle,
    fontSize: 18,
    lineHeight: 24,
    color: "#F8FAFC",
    textAlign: "center",
  },
  popupText: {
    ...typography.body,
    color: "#94A3B8",
    textAlign: "center",
  },
  swapRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    padding: 12,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.03)",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.12)",
  },
  swapItem: {
    flex: 1,
    minWidth: 0,
    gap: 6,
  },
  swapLabel: {
    ...typography.overline,
    color: "#64748B",
    textAlign: "center",
  },
  swapLabelNew: {
    color: "#7DD3FC",
  },
  swapPill: {
    height: 36,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.18)",
  },
  swapPillNew: {
    backgroundColor: "rgba(56,189,248,0.14)",
    borderColor: "rgba(56,189,248,0.5)",
  },
  swapPillText: {
    ...typography.bodySmall,
    fontWeight: "600",
    color: "#94A3B8",
    textDecorationLine: "line-through",
  },
  swapPillTextNew: {
    color: "#F8FAFC",
    fontWeight: "700",
    textDecorationLine: "none",
  },
  swapArrow: {
    width: 26,
    height: 26,
    borderRadius: 13,
    marginBottom: 5,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(56,189,248,0.12)",
  },
  popupActions: {
    width: "100%",
    flexDirection: "row",
    gap: 10,
  },
  popupBtn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    overflow: "hidden",
  },
  popupBtnFill: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
  },
  popupBtnText: {
    ...typography.button,
    color: "#FFFFFF",
    letterSpacing: 1,
  },
  popupBtnGhost: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.2)",
  },
  popupBtnGhostText: {
    ...typography.button,
    color: "#CBD5E1",
    letterSpacing: 1,
  },
  loadingCard: {
    maxWidth: 300,
    paddingVertical: 28,
  },
  loadingRing: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(56,189,248,0.08)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.25)",
  },
});
