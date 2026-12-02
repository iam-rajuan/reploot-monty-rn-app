import { CustomHeader } from "@/shared/components/navigation/CustomHeader";
import { HORIZONTAL_PADDING, isSmallDevice } from "@/shared/utils/responsive";
import { useNutritionPlanStore } from "@/stores/nutritionPlanStore";
import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
  Activity,
  Check,
  CheckCircle2,
  Flame,
  Minus,
  Plus,
  RotateCcw,
  Scale,
  ScanLine,
  Sliders,
  Sparkles,
  Utensils,
} from "lucide-react-native";
import React, { useEffect, useMemo, useState } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import Svg, { Circle } from "react-native-svg";
import { Text, TextInput } from "@/shared/components/typography";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { typography } from "@/theme/typography";
import { ScreenBackground } from "@/shared/components/layout/ScreenBackground";

// Profile-card design language (docs/profile-card-design-language.md).
const SURFACE = "#111A25";
const SURFACE_WASH = [
  "rgba(56,189,248,0.12)",
  "rgba(139,92,246,0.07)",
  "rgba(255,255,255,0.02)",
] as const;
const ACCENT = "#38BDF8";
const ACCENT_SOFT = "#7DD3FC";
const TEAL = "#2DD4BF";
const SLATE = "#94A3B8";
const SLATE_DIM = "#64748B";

// Same macro colours as the Nutrition tab (protein violet, carbs orange, fat red).
const MACRO = {
  protein: "#A78BFA",
  carbs: "#FB923C",
  fat: "#F87171",
} as const;

const DISH_NAME = "Grilled Chicken & Brown Rice Bowl";
const AI_CONFIDENCE = "99.4%";
const NUTRIENT_SCORE = 94;

const RING_SIZE = isSmallDevice ? 112 : 128;
const RING_STROKE = isSmallDevice ? 10 : 12;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
/** Visual gap between donut segments, in px of arc length. */
const RING_GAP = 4;

const MIN_PORTION = 10;
const MAX_PORTION = 500;
const clampPortion = (grams: number) =>
  Math.max(MIN_PORTION, Math.min(MAX_PORTION, Math.round(grams)));

export interface IngredientData {
  id: string;
  name: string;
  description: string;
  portionGrams: number;
  caloriesPer100g: number;
  proteinPer100g: number;
  carbsPer100g: number;
  fatPer100g: number;
  accentColor: string;
}

const INITIAL_INGREDIENTS: IngredientData[] = [
  {
    id: "1",
    name: "Chicken Breast",
    description: "Lean poultry breast · High biological value protein",
    portionGrams: 180,
    caloriesPer100g: 144.44, // 180g -> 260 kcal
    proteinPer100g: 16.67, // 180g -> 30g protein
    carbsPer100g: 0,
    fatPer100g: 3.89, // 180g -> 7g fat
    accentColor: "#38BDF8",
  },
  {
    id: "2",
    name: "Brown Rice",
    description: "Cooked whole grain · Low GI complex carbohydrates",
    portionGrams: 100,
    caloriesPer100g: 150.0, // 100g -> 150 kcal
    proteinPer100g: 3.0, // 100g -> 3g protein
    carbsPer100g: 36.0, // 100g -> 36g carbs
    fatPer100g: 3.0, // 100g -> 3g fat
    accentColor: "#FBBF24",
  },
  {
    id: "3",
    name: "Steamed Broccoli",
    description: "Tender florets · High fiber, Vitamin C & Micronutrients",
    portionGrams: 40,
    caloriesPer100g: 100.0, // 40g -> 40 kcal
    proteinPer100g: 5.0, // 40g -> 2g protein
    carbsPer100g: 15.0, // 40g -> 6g carbs
    fatPer100g: 5.0, // 40g -> 2g fat
    accentColor: "#2DD4BF",
  },
];

function CardWash() {
  return (
    <LinearGradient
      colors={SURFACE_WASH}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    />
  );
}

/** Calorie donut split by each macro's share of energy. */
function MacroRing({
  calories,
  segments,
}: {
  calories: number;
  segments: { color: string; percent: number }[];
}) {
  const visible = segments.filter((s) => s.percent > 0);
  const gap = visible.length > 1 ? RING_GAP : 0;
  let offset = 0;

  return (
    <View style={styles.ringWrap}>
      <Svg width={RING_SIZE} height={RING_SIZE}>
        <Circle
          cx={RING_SIZE / 2}
          cy={RING_SIZE / 2}
          r={RING_RADIUS}
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={RING_STROKE}
          fill="none"
        />
        {visible.map((segment) => {
          const length = (segment.percent / 100) * RING_CIRCUMFERENCE;
          const dash = Math.max(0, length - gap);
          const circle = (
            <Circle
              key={segment.color}
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RING_RADIUS}
              stroke={segment.color}
              strokeWidth={RING_STROKE}
              strokeLinecap="butt"
              fill="none"
              strokeDasharray={`${dash} ${RING_CIRCUMFERENCE - dash}`}
              strokeDashoffset={-offset}
              rotation={-90}
              origin={`${RING_SIZE / 2}, ${RING_SIZE / 2}`}
            />
          );
          offset += length;
          return circle;
        })}
      </Svg>
      <View style={styles.ringCenter} pointerEvents="none">
        <Text style={styles.ringValue}>{calories}</Text>
        <Text style={styles.ringUnit}>KCAL</Text>
      </View>
    </View>
  );
}

/** Tap the grams to type an exact portion; saved on Done or when focus leaves. */
function PortionInput({
  name,
  grams,
  variant,
  onCommit,
}: {
  name: string;
  grams: number;
  variant: "pill" | "stepper";
  onCommit: (grams: number) => void;
}) {
  const [draft, setDraft] = useState(String(grams));
  const [focused, setFocused] = useState(false);

  // Follow −/+ changes while the field isn't being edited.
  useEffect(() => {
    if (!focused) setDraft(String(grams));
  }, [grams, focused]);

  const commit = () => {
    const parsed = parseInt(draft, 10);
    const next = Number.isFinite(parsed) ? clampPortion(parsed) : grams;
    setDraft(String(next));
    if (next !== grams) onCommit(next);
  };

  return (
    <View
      style={[
        variant === "pill" ? styles.portionPill : styles.stepperField,
        focused && styles.portionFocused,
      ]}
    >
      <TextInput
        value={draft}
        onChangeText={(text) => setDraft(text.replace(/[^0-9]/g, ""))}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          commit();
        }}
        onSubmitEditing={commit}
        keyboardType="number-pad"
        inputMode="numeric"
        returnKeyType="done"
        selectTextOnFocus
        maxLength={3}
        underlineColorAndroid="transparent"
        style={variant === "pill" ? styles.portionInput : styles.stepperInput}
        accessibilityLabel={`${name} portion in grams`}
        accessibilityHint={`Type a value from ${MIN_PORTION} to ${MAX_PORTION} grams`}
      />
      <Text style={variant === "pill" ? styles.portionPillText : styles.stepperUnit}>g</Text>
    </View>
  );
}

export default function MealAnalysisScreen() {
  const insets = useSafeAreaInsets();
  const [ingredients, setIngredients] = useState<IngredientData[]>(INITIAL_INGREDIENTS);
  const [isEditingPortions, setIsEditingPortions] = useState(false);

  const triggerHaptic = (
    style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light,
  ) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(style).catch(() => {});
    }
  };

  const handleUpdatePortion = (id: string, delta: number) => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    setIngredients((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          return { ...item, portionGrams: clampPortion(item.portionGrams + delta) };
        }
        return item;
      }),
    );
  };

  const handleSetPortion = (id: string, grams: number) => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    setIngredients((prev) =>
      prev.map((item) => (item.id === id ? { ...item, portionGrams: clampPortion(grams) } : item)),
    );
  };

  const {
    totalCalories,
    totalProtein,
    totalCarbs,
    totalFat,
    totalWeight,
    proteinPercent,
    carbsPercent,
    fatPercent,
    caloricDensity,
  } = useMemo(() => {
    let cal = 0;
    let pro = 0;
    let carb = 0;
    let fat = 0;
    let wt = 0;
    ingredients.forEach((item) => {
      const factor = item.portionGrams / 100;
      cal += item.caloriesPer100g * factor;
      pro += item.proteinPer100g * factor;
      carb += item.carbsPer100g * factor;
      fat += item.fatPer100g * factor;
      wt += item.portionGrams;
    });

    const c = Math.round(cal);
    const p = Math.round(pro);
    const cb = Math.round(carb);
    const f = Math.round(fat);

    const proCal = p * 4;
    const carbCal = cb * 4;
    const fatCal = f * 9;
    const macroCalTotal = Math.max(1, proCal + carbCal + fatCal);

    const pPct = Math.round((proCal / macroCalTotal) * 100);
    const cbPct = Math.round((carbCal / macroCalTotal) * 100);
    const fPct = Math.max(0, 100 - pPct - cbPct);
    const density = wt > 0 ? (c / wt).toFixed(1) : "1.4";

    return {
      totalCalories: c,
      totalProtein: p,
      totalCarbs: cb,
      totalFat: f,
      totalWeight: wt,
      proteinPercent: pPct,
      carbsPercent: cbPct,
      fatPercent: fPct,
      caloricDensity: density,
    };
  }, [ingredients]);

  const macros = [
    { key: "protein", label: "PROTEIN", grams: totalProtein, percent: proteinPercent, color: MACRO.protein },
    { key: "carbs", label: "CARBS", grams: totalCarbs, percent: carbsPercent, color: MACRO.carbs },
    { key: "fat", label: "FAT", grams: totalFat, percent: fatPercent, color: MACRO.fat },
  ];

  const logScannedMeal = useNutritionPlanStore((state) => state.logScannedMeal);

  const handleSaveMeal = () => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }

    // Save and log this meal to today's scheduled meals in shared state
    logScannedMeal({
      name: DISH_NAME,
      calories: totalCalories,
      protein: totalProtein,
      carbs: totalCarbs,
      fat: totalFat,
      type: "LUNCH",
    });

    // Navigate to Today's Scheduled Meals
    router.push({
      pathname: "/meal-history",
      params: { tab: "today", justLogged: "true" },
    });
  };

  const handleScanAgain = () => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <ScreenBackground />

      <CustomHeader
        titleVariant="text"
        title=""
        showBackButton={true}
        showSearch={true}
        showNotifications={true}
        showAvatar={true}
        transparent={true}
      />

      <KeyboardAwareScrollView
        bottomOffset={24}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom + 40, 56) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Title */}
        <View style={styles.titleSection}>
          <Text style={styles.eyebrow}>AI MEAL SCAN</Text>
          <Text style={styles.mainTitle} numberOfLines={1} adjustsFontSizeToFit>
            MEAL ANALYSIS
          </Text>
        </View>

        {/* Hero: scan result — photo + dish identity, summary band, goal fit */}
        <View style={styles.heroCard}>
          <View style={styles.heroImageWrap}>
            <Image cachePolicy="memory-disk"
              source={{
                uri: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=2000&auto=format&fit=crop",
              }}
              style={styles.heroImage}
              contentFit="cover"
              transition={250}
              accessibilityLabel={`Photo of ${DISH_NAME}`}
            />
            {/* Top fade keeps chips readable; bottom fade carries the title */}
            <LinearGradient
              colors={["rgba(9,14,23,0.55)", "rgba(9,14,23,0)"]}
              locations={[0, 0.35]}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            />
            <LinearGradient
              colors={["rgba(17,26,37,0)", "rgba(17,26,37,0.78)", SURFACE]}
              locations={[0.38, 0.74, 1]}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            />

            <View style={styles.heroTopRow}>
              <View style={styles.aiChip}>
                <View style={styles.aiLiveDot} />
                <ScanLine size={12} color={ACCENT} strokeWidth={2.4} />
                <Text style={styles.aiChipText}>AI DETECTED</Text>
              </View>
              <View style={styles.matchChip} accessibilityLabel={`${AI_CONFIDENCE} match confidence`}>
                <CheckCircle2 size={12} color={TEAL} strokeWidth={2.6} />
                <Text style={styles.matchChipText}>{AI_CONFIDENCE}</Text>
              </View>
            </View>

            <View style={styles.heroTitleBlock}>
              <Text style={styles.heroKicker}>LUNCH · {ingredients.length} INGREDIENTS</Text>
              <Text style={styles.dishName} numberOfLines={2}>
                {DISH_NAME}
              </Text>
            </View>
          </View>

          <View style={styles.heroBody}>
            <CardWash />

            {/* Summary band */}
            <View style={styles.summaryBand}>
              <View style={styles.summaryItem}>
                <View style={styles.summaryLabelRow}>
                  <Flame size={11} color={ACCENT} strokeWidth={2.6} />
                  <Text style={styles.summaryLabel}>CALORIES</Text>
                </View>
                <Text style={styles.summaryValue}>
                  {totalCalories}
                  <Text style={styles.summaryUnit}> kcal</Text>
                </Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <View style={styles.summaryLabelRow}>
                  <Scale size={11} color={ACCENT} strokeWidth={2.6} />
                  <Text style={styles.summaryLabel}>WEIGHT</Text>
                </View>
                <Text style={styles.summaryValue}>
                  {totalWeight}
                  <Text style={styles.summaryUnit}> g</Text>
                </Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <View style={styles.summaryLabelRow}>
                  <Activity size={11} color={TEAL} strokeWidth={2.6} />
                  <Text style={styles.summaryLabel}>SCORE</Text>
                </View>
                <Text style={styles.summaryValue}>
                  {NUTRIENT_SCORE}
                  <Text style={styles.summaryUnit}> /100</Text>
                </Text>
              </View>
            </View>

            {/* Goal fit */}
            <View style={styles.goalFit}>
              <View style={styles.goalFitIcon}>
                <Sparkles size={14} color={TEAL} strokeWidth={2.4} />
              </View>
              <View style={styles.goalFitCopy}>
                <Text style={styles.goalFitTitle}>Great fit for a clean bulk</Text>
                <Text style={styles.goalFitText} numberOfLines={2}>
                  {totalProtein} g protein · {proteinPercent}% of calories from protein
                </Text>
              </View>
              <View style={styles.goalFitTag}>
                <Text style={styles.goalFitTagText}>CLEAN BULK</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Nutrition: calorie donut + macro breakdown + quality stats */}
        <View style={styles.card}>
          <CardWash />
          <View style={styles.cardHeaderRow}>
            <View style={styles.cardHeaderLeft}>
              <View style={styles.iconChip}>
                <Flame size={14} color={ACCENT} strokeWidth={2.4} />
              </View>
              <Text style={styles.sectionTitle}>NUTRITION</Text>
            </View>
            <View style={styles.densityChip}>
              <Text style={styles.densityChipText}>{caloricDensity} KCAL/G</Text>
            </View>
          </View>

          <View style={styles.nutritionRow}>
            <MacroRing
              calories={totalCalories}
              segments={macros.map((m) => ({ color: m.color, percent: m.percent }))}
            />

            <View style={styles.macroList}>
              {macros.map((m) => (
                <View
                  key={m.key}
                  style={styles.macroItem}
                  accessible
                  accessibilityLabel={`${m.label.toLowerCase()} ${m.grams} grams, ${m.percent} percent of calories`}
                >
                  <View style={styles.macroTopRow}>
                    <View style={[styles.macroDot, { backgroundColor: m.color }]} />
                    <Text style={styles.macroLabel}>{m.label}</Text>
                    <Text style={styles.macroGrams}>
                      {m.grams}
                      <Text style={styles.macroGramsUnit}> g</Text>
                    </Text>
                  </View>
                  <View style={styles.macroTrack}>
                    <View
                      style={[
                        styles.macroFill,
                        { width: `${Math.max(2, m.percent)}%`, backgroundColor: m.color },
                      ]}
                    />
                  </View>
                  <Text style={styles.macroPercent}>{m.percent}% of calories</Text>
                </View>
              ))}
            </View>
          </View>

        </View>

        {/* Detected ingredients with portion control */}
        <View style={styles.card}>
          <CardWash />
          <View style={styles.cardHeaderRow}>
            <View style={styles.cardHeaderLeft}>
              <View style={styles.iconChip}>
                <Utensils size={14} color={ACCENT} strokeWidth={2.4} />
              </View>
              <Text style={styles.sectionTitle}>INGREDIENTS</Text>
              <View style={styles.countPill}>
                <Text style={styles.countPillText}>{ingredients.length}</Text>
              </View>
            </View>
            <Pressable
              onPress={() => {
                triggerHaptic();
                setIsEditingPortions((prev) => !prev);
              }}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={isEditingPortions ? "Done adjusting portions" : "Adjust ingredient portions"}
            >
              {({ pressed }) => (
                <View
                  style={[
                    styles.adjustToggle,
                    isEditingPortions && styles.adjustToggleActive,
                    pressed && styles.pressed,
                  ]}
                >
                  {isEditingPortions ? (
                    <Check size={12} color={ACCENT} strokeWidth={3} />
                  ) : (
                    <Sliders size={12} color={SLATE} strokeWidth={2.4} />
                  )}
                  <Text
                    style={[
                      styles.adjustToggleText,
                      isEditingPortions && { color: ACCENT },
                    ]}
                  >
                    {isEditingPortions ? "DONE" : "ADJUST"}
                  </Text>
                </View>
              )}
            </Pressable>
          </View>

          <View style={styles.ingredientsList}>
            {ingredients.map((item, index) => {
              const factor = item.portionGrams / 100;
              const itemKcal = Math.round(item.caloriesPer100g * factor);
              const share = totalCalories > 0 ? Math.round((itemKcal / totalCalories) * 100) : 0;
              const p = Math.round(item.proteinPer100g * factor);
              const c = Math.round(item.carbsPer100g * factor);
              const f = Math.round(item.fatPer100g * factor);
              return (
                <View
                  key={item.id}
                  style={[styles.ingredientRow, index > 0 && styles.ingredientRowDivider]}
                >
                  <View style={styles.ingredientMain}>
                    <View
                      style={[
                        styles.ingredientMark,
                        {
                          backgroundColor: `${item.accentColor}1F`,
                          borderColor: `${item.accentColor}45`,
                        },
                      ]}
                    >
                      <Text style={[styles.ingredientMarkText, { color: item.accentColor }]}>
                        {item.name.charAt(0)}
                      </Text>
                    </View>

                    <View style={styles.ingredientInfo}>
                      <Text style={styles.ingredientName} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text style={styles.ingredientMacros} numberOfLines={1}>
                        {itemKcal} kcal · {p}P · {c}C · {f}F
                      </Text>
                    </View>

                    {isEditingPortions ? (
                      <View style={styles.stepper}>
                        <Pressable
                          onPress={() => handleUpdatePortion(item.id, -10)}
                          hitSlop={6}
                          accessibilityRole="button"
                          accessibilityLabel={`Decrease ${item.name} portion`}
                        >
                          {({ pressed }) => (
                            <View style={[styles.stepperBtn, pressed && styles.stepperBtnPressed]}>
                              <Minus size={13} color={ACCENT} strokeWidth={2.6} />
                            </View>
                          )}
                        </Pressable>
                        <PortionInput
                          name={item.name}
                          grams={item.portionGrams}
                          variant="stepper"
                          onCommit={(g) => handleSetPortion(item.id, g)}
                        />
                        <Pressable
                          onPress={() => handleUpdatePortion(item.id, 10)}
                          hitSlop={6}
                          accessibilityRole="button"
                          accessibilityLabel={`Increase ${item.name} portion`}
                        >
                          {({ pressed }) => (
                            <View style={[styles.stepperBtn, pressed && styles.stepperBtnPressed]}>
                              <Plus size={13} color={ACCENT} strokeWidth={2.6} />
                            </View>
                          )}
                        </Pressable>
                      </View>
                    ) : (
                      <PortionInput
                        name={item.name}
                        grams={item.portionGrams}
                        variant="pill"
                        onCommit={(g) => handleSetPortion(item.id, g)}
                      />
                    )}
                  </View>

                  {/* Share of the meal's calories */}
                  <View style={styles.shareRow}>
                    <View style={styles.shareTrack}>
                      <View
                        style={[
                          styles.shareFill,
                          { width: `${Math.max(2, share)}%`, backgroundColor: item.accentColor },
                        ]}
                      />
                    </View>
                    <Text style={styles.shareText}>{share}%</Text>
                  </View>
                </View>
              );
            })}
          </View>

          {isEditingPortions ? (
            <Text style={styles.adjustHint}>
              Tap the grams to type an exact amount, or use − / + for 10 g steps.
            </Text>
          ) : null}
        </View>

        {/* Actions */}
        <View style={styles.actionsContainer}>
          <Pressable
            onPress={handleSaveMeal}
            accessibilityRole="button"
            accessibilityLabel="Save meal to today's log"
          >
            {({ pressed }) => (
              <View style={[styles.saveBtn, pressed && styles.btnPressed]}>
                <LinearGradient
                  colors={["#0284C7", "#0EA5E9", "#38BDF8"]}
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  style={styles.saveBtnGradient}
                >
                  <Check size={18} color="#FFFFFF" strokeWidth={2.8} />
                  <Text style={styles.saveBtnText}>SAVE MEAL TO LOG</Text>
                  <View style={styles.saveBtnKcal}>
                    <Text style={styles.saveBtnKcalText}>{totalCalories} KCAL</Text>
                  </View>
                </LinearGradient>
              </View>
            )}
          </Pressable>

          <Pressable
            onPress={handleScanAgain}
            accessibilityRole="button"
            accessibilityLabel="Scan another meal"
          >
            {({ pressed }) => (
              <View style={[styles.scanAgainBtn, pressed && styles.scanAgainPressed]}>
                <RotateCcw size={15} color={ACCENT} strokeWidth={2.4} />
                <Text style={styles.scanAgainText}>SCAN ANOTHER MEAL</Text>
              </View>
            )}
          </Pressable>
        </View>
      </KeyboardAwareScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#070A11",
  },
  scrollContent: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 4,
  },

  // Title
  titleSection: {
    marginTop: 4,
    marginBottom: 18,
    gap: 4,
  },
  eyebrow: {
    ...typography.overline,
    fontSize: 11,
    lineHeight: 16,
    color: ACCENT_SOFT,
  },
  mainTitle: {
    ...typography.pageTitle,
    color: "#F6F8FF",
  },

  // Hero
  heroCard: {
    backgroundColor: SURFACE,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.18)",
    overflow: "hidden",
    marginBottom: 16,
  },
  heroImageWrap: {
    height: isSmallDevice ? 220 : 252,
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  heroTopRow: {
    position: "absolute",
    top: 12,
    left: 12,
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  aiChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 28,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: "rgba(9,14,23,0.78)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.30)",
  },
  aiLiveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: TEAL,
  },
  aiChipText: {
    ...typography.badge,
    color: "#FFFFFF",
  },
  matchChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    minHeight: 28,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: "rgba(9,14,23,0.78)",
    borderWidth: 1,
    borderColor: "rgba(45,212,191,0.35)",
  },
  matchChipText: {
    ...typography.badge,
    color: TEAL,
    fontVariant: ["tabular-nums"],
  },
  heroTitleBlock: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 12,
    gap: 4,
  },
  heroKicker: {
    ...typography.overline,
    color: ACCENT_SOFT,
  },
  dishName: {
    ...typography.metric,
    color: "#FFFFFF",
    textShadowColor: "rgba(0,0,0,0.45)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  heroBody: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 16,
    gap: 14,
  },
  summaryBand: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  summaryItem: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  summaryLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  summaryLabel: {
    ...typography.overline,
    color: SLATE,
  },
  summaryValue: {
    ...typography.metric,
    fontSize: isSmallDevice ? 18 : 20,
    lineHeight: isSmallDevice ? 24 : 26,
    color: "#FFFFFF",
  },
  summaryUnit: {
    ...typography.metricUnit,
    color: SLATE,
  },
  summaryDivider: {
    width: 1,
    height: 30,
    backgroundColor: "rgba(255,255,255,0.10)",
  },
  goalFit: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 16,
    backgroundColor: "rgba(45,212,191,0.08)",
    borderWidth: 1,
    borderColor: "rgba(45,212,191,0.22)",
  },
  goalFitIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(45,212,191,0.14)",
    borderWidth: 1,
    borderColor: "rgba(45,212,191,0.28)",
  },
  goalFitCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  goalFitTitle: {
    ...typography.cardTitle,
    fontSize: 14,
    lineHeight: 20,
    color: "#FFFFFF",
  },
  goalFitText: {
    ...typography.caption,
    color: SLATE,
  },
  goalFitTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: "rgba(45,212,191,0.14)",
    borderWidth: 1,
    borderColor: "rgba(45,212,191,0.30)",
  },
  goalFitTagText: {
    ...typography.badge,
    color: TEAL,
  },

  // Shared card
  card: {
    backgroundColor: SURFACE,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.18)",
    padding: isSmallDevice ? 14 : 16,
    marginBottom: 16,
    overflow: "hidden",
  },
  cardHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  cardHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexShrink: 1,
  },
  iconChip: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(56,189,248,0.12)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.24)",
  },
  sectionTitle: {
    ...typography.sectionTitle,
    color: "#F8FAFC",
  },
  densityChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
  },
  densityChipText: {
    ...typography.badge,
    color: SLATE,
    fontVariant: ["tabular-nums"],
  },
  countPill: {
    minWidth: 22,
    height: 20,
    paddingHorizontal: 6,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(56,189,248,0.12)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.24)",
  },
  countPillText: {
    ...typography.badge,
    color: ACCENT,
  },

  // Nutrition
  nutritionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: isSmallDevice ? 14 : 18,
  },
  ringWrap: {
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: "center",
    justifyContent: "center",
  },
  ringCenter: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  ringValue: {
    ...typography.metricLarge,
    fontSize: isSmallDevice ? 24 : 28,
    lineHeight: isSmallDevice ? 30 : 34,
    color: "#FFFFFF",
  },
  ringUnit: {
    ...typography.overline,
    color: SLATE,
  },
  macroList: {
    flex: 1,
    minWidth: 0,
    gap: 12,
  },
  macroItem: {
    gap: 5,
  },
  macroTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  macroDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  macroLabel: {
    ...typography.overline,
    color: SLATE,
    flex: 1,
  },
  macroGrams: {
    ...typography.cardTitle,
    color: "#FFFFFF",
    fontVariant: ["tabular-nums"],
  },
  macroGramsUnit: {
    ...typography.metricUnit,
    color: SLATE,
  },
  macroTrack: {
    height: 5,
    borderRadius: 3,
    overflow: "hidden",
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  macroFill: {
    height: "100%",
    borderRadius: 3,
  },
  macroPercent: {
    ...typography.caption,
    color: SLATE_DIM,
  },

  // Ingredients
  adjustToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    minHeight: 30,
    paddingHorizontal: 11,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
  },
  adjustToggleActive: {
    backgroundColor: "rgba(56,189,248,0.12)",
    borderColor: "rgba(56,189,248,0.35)",
  },
  adjustToggleText: {
    ...typography.buttonSmall,
    color: SLATE,
  },
  pressed: {
    opacity: 0.75,
  },
  ingredientsList: {},
  ingredientRow: {
    paddingVertical: 12,
    gap: 8,
  },
  ingredientRowDivider: {
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.08)",
  },
  ingredientMain: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  ingredientMark: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  ingredientMarkText: {
    ...typography.cardTitle,
  },
  ingredientInfo: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  ingredientName: {
    ...typography.cardTitle,
    fontSize: 14,
    lineHeight: 20,
    color: "#FFFFFF",
  },
  ingredientMacros: {
    ...typography.caption,
    color: SLATE,
    fontVariant: ["tabular-nums"],
  },
  portionPill: {
    minWidth: 62,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
    minHeight: 30,
    borderRadius: 999,
    backgroundColor: "rgba(56,189,248,0.12)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.24)",
  },
  portionPillText: {
    ...typography.buttonSmall,
    color: ACCENT,
    fontVariant: ["tabular-nums"],
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    padding: 3,
    borderRadius: 999,
    backgroundColor: "rgba(9,14,23,0.7)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.30)",
  },
  stepperBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(56,189,248,0.12)",
  },
  stepperBtnPressed: {
    backgroundColor: "rgba(56,189,248,0.28)",
  },
  portionFocused: {
    borderColor: "transparent",
    backgroundColor: "rgba(56,189,248,0.18)",
  },
  portionInput: {
    ...typography.buttonSmall,
    borderWidth: 0,
    color: ACCENT,
    minWidth: 26,
    padding: 0,
    margin: 0,
    textAlign: "right",
    fontVariant: ["tabular-nums"],
  },
  stepperField: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minWidth: 48,
    height: 28,
    paddingHorizontal: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "transparent",
  },
  stepperInput: {
    ...typography.buttonSmall,
    borderWidth: 0,
    color: "#FFFFFF",
    minWidth: 26,
    padding: 0,
    margin: 0,
    textAlign: "right",
    fontVariant: ["tabular-nums"],
  },
  stepperUnit: {
    ...typography.buttonSmall,
    color: SLATE,
  },
  shareRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingLeft: 50,
  },
  shareTrack: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  shareFill: {
    height: "100%",
    borderRadius: 2,
  },
  shareText: {
    ...typography.caption,
    color: SLATE_DIM,
    minWidth: 30,
    textAlign: "right",
    fontVariant: ["tabular-nums"],
  },
  adjustHint: {
    ...typography.caption,
    color: SLATE_DIM,
    marginTop: 4,
  },

  // Actions
  actionsContainer: {
    gap: 12,
    marginTop: 4,
    marginBottom: 8,
  },
  saveBtn: {
    height: 54,
    borderRadius: 16,
    overflow: "hidden",
  },
  btnPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.985 }],
  },
  saveBtnGradient: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  saveBtnText: {
    ...typography.button,
    color: "#FFFFFF",
  },
  saveBtnKcal: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  saveBtnKcalText: {
    ...typography.badge,
    color: "#FFFFFF",
  },
  scanAgainBtn: {
    height: 50,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.30)",
    backgroundColor: "rgba(17,26,37,0.8)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  scanAgainPressed: {
    transform: [{ scale: 0.985 }],
    backgroundColor: "rgba(56,189,248,0.12)",
    borderColor: "rgba(56,189,248,0.5)",
  },
  scanAgainText: {
    ...typography.button,
    color: ACCENT,
  },
});
