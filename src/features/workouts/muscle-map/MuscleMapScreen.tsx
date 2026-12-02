import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ChevronRight, Heart, Rotate3d, Search, X } from "lucide-react-native";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FlatList,
  Keyboard,
  LayoutChangeEvent,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Defs, Path, RadialGradient, Rect, Stop } from "react-native-svg";
import { ScreenBackground } from "@/shared/components/layout/ScreenBackground";
import { Text, TextInput } from "@/shared/components/typography";
import { typography } from "@/theme/typography";
import { BODY_ASPECT, BodyFigure } from "./BodyFigure";
import { EQUIPMENT_LABEL, searchExercises, type MuscleExercise } from "./muscleExercises";
import {
  BODY_VIEWBOX,
  MUSCLE_CALLOUTS,
  MUSCLE_GROUPS,
  SLUG_TO_GROUP,
  type BodySide,
  type MuscleCallout,
  type MuscleGroupId,
} from "./muscleGroups";

const ACCENT = "#38BDF8";
const ACCENT_SOFT = "#7DD3FC";
const EDGE = 20;
const LABEL_HEIGHT = 22;
/** Island tab bar height (see CustomBottomTabBar). */
const TAB_BAR = 58;

const tap = (style = Haptics.ImpactFeedbackStyle.Light) => {
  if (Platform.OS !== "web") Haptics.impactAsync(style).catch(() => {});
};

export const MuscleMapScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [side, setSide] = useState<BodySide>("front");
  const [active, setActive] = useState<MuscleGroupId | null>(null);
  const [stage, setStage] = useState({ w: 0, h: 0 });
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");
  const navTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const bottomGap = Platform.OS === "web" ? 12 : Math.max(insets.bottom, 10) + 6;
  const tabSpace = TAB_BAR + bottomGap + 12;

  // Shared pulse for every dot, and the flip angle of the figure.
  const pulse = useSharedValue(0);
  const flip = useSharedValue(0);
  useEffect(() => {
    pulse.value = withRepeat(
      withTiming(1, { duration: 1800, easing: Easing.out(Easing.quad) }),
      -1,
      false,
    );
  }, [pulse]);

  // Clear the lit muscle when coming back to this tab.
  useFocusEffect(
    useCallback(() => {
      setActive(null);
      return () => {
        if (navTimer.current) clearTimeout(navTimer.current);
      };
    }, []),
  );

  const openGroup = useCallback(
    (id: MuscleGroupId) => {
      tap(Haptics.ImpactFeedbackStyle.Medium);
      setActive(id);
      if (navTimer.current) clearTimeout(navTimer.current);
      // Let the muscle light up for a beat before the page slides in.
      navTimer.current = setTimeout(() => {
        router.push({ pathname: "/workouts/muscle/[id]", params: { id } });
      }, 180);
    },
    [router],
  );

  const onPartPress = useCallback(
    (slug: string) => {
      const id = SLUG_TO_GROUP[side][slug];
      if (id) openGroup(id);
    },
    [openGroup, side],
  );

  const setBodySide = (next: BodySide) => {
    if (next === side) return;
    tap();
    setActive(null);
    flip.value = withTiming(90, { duration: 170, easing: Easing.in(Easing.quad) });
    setTimeout(() => {
      setSide(next);
      flip.value = -90;
      flip.value = withTiming(0, { duration: 230, easing: Easing.out(Easing.cubic) });
    }, 170);
  };

  const flipStyle = useAnimatedStyle(() => ({
    transform: [{ perspective: 900 }, { rotateY: `${flip.value}deg` }],
    opacity: 1 - Math.abs(flip.value) / 300,
  }));

  // Figure geometry inside the stage.
  const geo = useMemo(() => {
    if (!stage.w || !stage.h) return null;
    const vb = BODY_VIEWBOX[side];
    const figH = Math.min(stage.h - 4, (stage.w * 0.82) / BODY_ASPECT);
    const figW = figH * BODY_ASPECT;
    const k = figH / vb.h;
    const ox = (stage.w - figW) / 2;
    const oy = (stage.h - figH) / 2;
    return {
      figH,
      figW,
      ox,
      oy,
      x: (sx: number) => ox + (sx - vb.x) * k,
      y: (sy: number) => oy + (sy - vb.y) * k,
    };
  }, [stage, side]);

  const onStageLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setStage({ w: width, h: height });
  };

  const highlighted = active ? (MUSCLE_GROUPS[active].slugs[side] ?? []) : [];
  const callouts = MUSCLE_CALLOUTS[side];
  const results = useMemo(() => searchExercises(query), [query]);

  const closeSearch = () => {
    Keyboard.dismiss();
    setSearching(false);
    setQuery("");
  };

  const openExercise = (ex: MuscleExercise) => {
    tap();
    router.push({
      pathname: "/workouts/exercise-detail",
      params: {
        id: ex.id,
        title: ex.name,
        muscle: MUSCLE_GROUPS[ex.muscle].name,
        equipment: EQUIPMENT_LABEL[ex.equipment],
        level: String(ex.level),
        rx: ex.prescription,
      },
    });
  };

  return (
    <View style={styles.root}>
      <ScreenBackground />
      <StatusBar style="light" />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        {searching ? (
          <View style={styles.searchField}>
            <Search size={18} color={ACCENT_SOFT} strokeWidth={2.2} />
            <TextInput
              autoFocus
              value={query}
              onChangeText={setQuery}
              placeholder="Search exercises or muscles"
              placeholderTextColor="#5B6B82"
              style={styles.searchInput}
              returnKeyType="search"
              selectionColor={ACCENT}
            />
            <TouchableOpacity
              onPress={closeSearch}
              hitSlop={10}
              accessibilityLabel="Close search"
              style={styles.clearBtn}
            >
              <X size={16} color="#CBD5E1" strokeWidth={2.4} />
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <View style={styles.titleBlock}>
              <Text style={styles.title}>Exercises</Text>
              <Text style={styles.hint}>Tap a muscle to train it</Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                tap();
                setSearching(true);
              }}
              accessibilityLabel="Search exercises"
              style={styles.roundBtn}
            >
              <Search size={20} color="#E2E8F0" strokeWidth={2.2} />
            </TouchableOpacity>
          </>
        )}
      </View>

      {searching ? (
        <SearchPanel
          query={query}
          results={results}
          bottomSpace={tabSpace}
          onOpenGroup={(id) => {
            closeSearch();
            openGroup(id);
          }}
          onOpenExercise={openExercise}
        />
      ) : (
        <View style={[styles.stage, { marginBottom: tabSpace }]} onLayout={onStageLayout}>
          {geo && (
            <Animated.View style={[StyleSheet.absoluteFill, flipStyle]}>
              {/* Spotlight behind the figure */}
              <Svg width={stage.w} height={stage.h} style={StyleSheet.absoluteFill} pointerEvents="none">
                <Defs>
                  <RadialGradient id="muscleMapGlow" cx="50%" cy="42%" r="50%">
                    <Stop offset="0" stopColor="#38BDF8" stopOpacity={0.16} />
                    <Stop offset="0.55" stopColor="#6366F1" stopOpacity={0.07} />
                    <Stop offset="1" stopColor="#060810" stopOpacity={0} />
                  </RadialGradient>
                </Defs>
                <Rect x={0} y={0} width={stage.w} height={stage.h} fill="url(#muscleMapGlow)" />
              </Svg>

              <View style={{ position: "absolute", left: geo.ox, top: geo.oy }}>
                <BodyFigure
                  side={side}
                  height={geo.figH}
                  highlighted={highlighted}
                  onPartPress={onPartPress}
                />
              </View>

              {/* Dotted leader lines */}
              <Svg width={stage.w} height={stage.h} style={StyleSheet.absoluteFill} pointerEvents="none">
                {callouts.map((c) => (
                  <Path
                    key={c.id}
                    d={leaderPath(c, geo, stage.w)}
                    stroke={active === c.id ? ACCENT : "rgba(186,205,230,0.42)"}
                    strokeWidth={1.2}
                    strokeDasharray="2.5 3.5"
                    fill="none"
                  />
                ))}
              </Svg>

              {callouts.map((c) => (
                <Callout
                  key={c.id}
                  callout={c}
                  x={geo.x(c.anchor[0])}
                  y={geo.y(c.anchor[1])}
                  labelY={geo.y(c.labelY)}
                  active={active === c.id}
                  pulse={pulse}
                  onPress={() => openGroup(c.id)}
                />
              ))}
            </Animated.View>
          )}

          {/* Flip + side switch */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setBodySide(side === "front" ? "back" : "front")}
            accessibilityLabel={`Show ${side === "front" ? "back" : "front"} muscles`}
            style={[styles.flipOrb, { left: EDGE }]}
          >
            <LinearGradient
              colors={["#1E2F4D", "#0D1526"]}
              start={{ x: 0.3, y: 0 }}
              end={{ x: 0.7, y: 1 }}
              style={styles.flipOrbInner}
            >
              <Rotate3d size={24} color={ACCENT_SOFT} strokeWidth={2} />
            </LinearGradient>
          </TouchableOpacity>

          <View style={[styles.sideSwitch, { right: EDGE }]}>
            {(["front", "back"] as const).map((s) => {
              const on = s === side;
              return (
                <TouchableOpacity
                  key={s}
                  activeOpacity={0.85}
                  onPress={() => setBodySide(s)}
                  style={styles.sideOption}
                  accessibilityState={{ selected: on }}
                >
                  {on && (
                    <LinearGradient
                      colors={["#38BDF8", "#0EA5E9"]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={StyleSheet.absoluteFill}
                    />
                  )}
                  <Text style={[styles.sideText, on && styles.sideTextOn]}>{s}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}
    </View>
  );
};

/** Leader from the screen edge, under the label, across to the dot. */
function leaderPath(
  c: MuscleCallout,
  geo: { x: (v: number) => number; y: (v: number) => number },
  stageW: number,
) {
  const ax = geo.x(c.anchor[0]);
  const ay = geo.y(c.anchor[1]);
  const ly = geo.y(c.labelY);
  const startX = c.align === "left" ? EDGE : stageW - EDGE;
  // Stop short of the dot (or the heart glyph for cardio).
  const gap = c.id === "cardio" ? 14 : 0;
  const endX = c.align === "left" ? ax - gap : ax + gap;
  if (Math.abs(ly - ay) < 3) return `M${startX} ${ly}H${endX}`;
  return `M${startX} ${ly}H${ax}V${ay}`;
}

interface CalloutProps {
  callout: MuscleCallout;
  x: number;
  y: number;
  labelY: number;
  active: boolean;
  pulse: SharedValue<number>;
  onPress: () => void;
}

function Callout({ callout, x, y, labelY, active, pulse, onPress }: CalloutProps) {
  const group = MUSCLE_GROUPS[callout.id];
  const isCardio = callout.id === "cardio";
  const ring = useAnimatedStyle(() => ({
    opacity: 0.55 * (1 - pulse.value),
    transform: [{ scale: 0.6 + pulse.value * 1.3 }],
  }));

  return (
    <>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onPress}
        hitSlop={{ top: 12, bottom: 8, left: 8, right: 8 }}
        accessibilityRole="button"
        accessibilityLabel={`${group.name} exercises`}
        style={[
          styles.label,
          { top: labelY - LABEL_HEIGHT - 2 },
          callout.align === "left" ? { left: EDGE } : { right: EDGE },
        ]}
      >
        <Text
          style={[
            styles.labelText,
            callout.align === "right" && styles.labelRight,
            active && styles.labelActive,
          ]}
        >
          {group.name}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onPress}
        accessibilityElementsHidden
        importantForAccessibility="no"
        style={[styles.dotHit, { left: x - 18, top: y - 18 }]}
      >
        {isCardio ? (
          <Heart size={22} color={ACCENT} fill={ACCENT} strokeWidth={1.5} />
        ) : (
          <>
            <Animated.View style={[styles.dotRing, ring]} />
            <View style={[styles.dot, active && styles.dotActive]} />
          </>
        )}
      </TouchableOpacity>
    </>
  );
}

interface SearchPanelProps {
  query: string;
  results: MuscleExercise[];
  bottomSpace: number;
  onOpenGroup: (id: MuscleGroupId) => void;
  onOpenExercise: (ex: MuscleExercise) => void;
}

function SearchPanel({ query, results, bottomSpace, onOpenGroup, onOpenExercise }: SearchPanelProps) {
  if (!query.trim()) {
    return (
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.searchBody, { paddingBottom: bottomSpace }]}
      >
        <Text style={styles.sectionLabel}>All muscle groups</Text>
        <View style={styles.chipWrap}>
          {(Object.keys(MUSCLE_GROUPS) as MuscleGroupId[]).map((id) => (
            <TouchableOpacity
              key={id}
              activeOpacity={0.8}
              onPress={() => onOpenGroup(id)}
              style={styles.groupChip}
            >
              <Text style={styles.groupChipText}>{MUSCLE_GROUPS[id].name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    );
  }

  return (
    <FlatList
      data={results}
      keyExtractor={(item) => item.id}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[styles.searchBody, { paddingBottom: bottomSpace }]}
      ListEmptyComponent={
        <Text style={styles.emptyText}>No exercises match “{query.trim()}”.</Text>
      }
      renderItem={({ item }) => (
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => onOpenExercise(item)}
          style={styles.resultRow}
        >
          <View style={styles.resultText}>
            <Text style={styles.resultName} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={styles.resultMeta} numberOfLines={1}>
              {MUSCLE_GROUPS[item.muscle].name} · {EQUIPMENT_LABEL[item.equipment]}
            </Text>
          </View>
          <ChevronRight size={18} color="#5B6B82" />
        </TouchableOpacity>
      )}
    />
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: EDGE,
    paddingBottom: 6,
    gap: 12,
  },
  titleBlock: { flex: 1 },
  title: { ...typography.pageTitle, color: "#FFFFFF" },
  hint: { ...typography.caption, color: "#7C8BA1", marginTop: 2 },
  roundBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#111A2A",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.18)",
  },
  searchField: {
    flex: 1,
    height: 50,
    borderRadius: 25,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    gap: 10,
    backgroundColor: "#111A2A",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.4)",
  },
  searchInput: {
    ...typography.input,
    flex: 1,
    color: "#FFFFFF",
    paddingVertical: 0,
  },
  clearBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(148,163,184,0.16)",
  },
  stage: { flex: 1 },
  label: {
    position: "absolute",
    height: LABEL_HEIGHT,
    justifyContent: "flex-end",
  },
  labelText: {
    ...typography.subtitle,
    fontSize: 16,
    lineHeight: 20,
    fontWeight: "600",
    color: "#E2E8F0",
    textShadowColor: "rgba(0,0,0,0.6)",
    textShadowRadius: 6,
    textShadowOffset: { width: 0, height: 1 },
  },
  labelRight: { textAlign: "right" },
  labelActive: { color: ACCENT },
  dotHit: {
    position: "absolute",
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  dotRing: {
    position: "absolute",
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: ACCENT,
  },
  dot: {
    width: 13,
    height: 13,
    borderRadius: 7,
    backgroundColor: ACCENT,
    borderWidth: 2,
    borderColor: "#E0F2FE",
  },
  dotActive: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    borderColor: ACCENT,
  },
  flipOrb: {
    position: "absolute",
    bottom: 4,
    width: 56,
    height: 56,
    borderRadius: 28,
    padding: 1.5,
    backgroundColor: "rgba(56,189,248,0.35)",
    shadowColor: ACCENT,
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  flipOrbInner: {
    flex: 1,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  sideSwitch: {
    position: "absolute",
    bottom: 12,
    flexDirection: "row",
    padding: 3,
    borderRadius: 20,
    backgroundColor: "#0F1726",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.18)",
  },
  sideOption: {
    height: 32,
    paddingHorizontal: 14,
    borderRadius: 16,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  sideText: { ...typography.badge, color: "#7C8BA1" },
  sideTextOn: { color: "#04121D" },
  searchBody: { paddingHorizontal: EDGE, paddingTop: 16 },
  sectionLabel: { ...typography.overline, color: "#7C8BA1", marginBottom: 12 },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  groupChip: {
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 20,
    justifyContent: "center",
    backgroundColor: "#111A2A",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.22)",
  },
  groupChipText: { ...typography.button, color: "#E2E8F0" },
  emptyText: { ...typography.body, color: "#7C8BA1", textAlign: "center", marginTop: 32 },
  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(148,163,184,0.16)",
    gap: 12,
  },
  resultText: { flex: 1 },
  resultName: { ...typography.cardTitle, color: "#FFFFFF" },
  resultMeta: { ...typography.caption, color: "#7C8BA1", marginTop: 2 },
});
