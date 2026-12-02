import {
  notificationPermissionService,
  notificationService,
} from "@/services/notifications/NotificationService";
import { Text, TextInput } from "@/shared/components/typography";
import { typography } from "@/theme/typography";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { Check, Minus, Pause, Play, Plus, RotateCcw, Timer } from "lucide-react-native";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { RestOverBanner } from "./RestOverBanner";
import { Platform, Pressable, StyleSheet, TouchableOpacity, View } from "react-native";

const ACCENT = "#38BDF8";
const ACCENT_SOFT = "#7DD3FC";
const TEAL = "#2DD4BF";
const WARM = "#FFB68C";
const SLATE = "#94A3B8";
const SLATE_DIM = "#7C8BA1";
const BUTTON_GRADIENT = ["#38BDF8", "#0EA5E9", "#0284C7"] as const;
const SHEEN = ["rgba(255,255,255,0.22)", "rgba(255,255,255,0)"] as const;
const SURFACE_WASH = [
  "rgba(56,189,248,0.12)",
  "rgba(139,92,246,0.06)",
  "rgba(255,255,255,0.02)",
] as const;

const MIN_REST = 10;
const MAX_REST = 600;
const STEP = 15;
const PRESETS = [30, 60, 90, 120];


type Status = "idle" | "running" | "paused" | "done";

const clampRest = (sec: number) => Math.max(MIN_REST, Math.min(MAX_REST, Math.round(sec)));
const fmt = (sec: number) => {
  const s = Math.max(0, sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
const fmtPreset = (sec: number) => (sec % 60 === 0 ? `${sec / 60}M` : `${sec}S`);

const haptic = (style = Haptics.ImpactFeedbackStyle.Light) => {
  if (Platform.OS !== "web") Haptics.impactAsync(style).catch(() => {});
};

export interface RestTimerCardProps {
  /** Starting rest target in seconds. */
  defaultSeconds: number;
  /** Shown in the background reminder, e.g. "Bench Press". */
  exerciseName: string;
}

/**
 * Rest timer for manual workouts: pick a target (type it, ±15s or a preset),
 * then start / pause / reset a live countdown. Anchored to the clock so it
 * stays right in the background, with a reminder when rest ends.
 */
export const RestTimerCard: React.FC<RestTimerCardProps> = ({ defaultSeconds, exerciseName }) => {
  const [target, setTarget] = useState(() => clampRest(defaultSeconds || 75));
  const [remaining, setRemaining] = useState(target);
  const [status, setStatus] = useState<Status>("idle");
  const [draft, setDraft] = useState(String(target));
  const [editing, setEditing] = useState(false);
  const [roundsDone, setRoundsDone] = useState(0);
  const [showBanner, setShowBanner] = useState(false);

  const endAtRef = useRef(0);
  const reminderRef = useRef<string | null>(null);

  const cancelReminder = useCallback(() => {
    const id = reminderRef.current;
    reminderRef.current = null;
    if (id) notificationService.cancelScheduled(id).catch(() => {});
  }, []);

  const scheduleReminder = useCallback(
    (seconds: number) => {
      cancelReminder();
      if (seconds <= 0) return;
      notificationService
        .scheduleRestReminder({
          title: "⏱ Rest is over",
          subtitle: exerciseName,
          body: "Time for your next set. Tap to jump back in.",
          seconds,
        })
        .then((id) => {
          reminderRef.current = id;
        })
        .catch(() => {});
    },
    [cancelReminder, exerciseName],
  );

  useEffect(() => {
    notificationService.configureHandler().catch(() => {});
    notificationPermissionService
      .getPermission()
      .then((granted) => {
        if (!granted) notificationPermissionService.requestPermission();
      })
      .catch(() => {});
    return cancelReminder;
  }, [cancelReminder]);

  // Live countdown.
  useEffect(() => {
    if (status !== "running") return;
    const tick = () => {
      const left = Math.ceil((endAtRef.current - Date.now()) / 1000);
      if (left <= 0) {
        setRemaining(0);
        setStatus("done");
        setRoundsDone((n) => n + 1);
        setShowBanner(true);
        reminderRef.current = null; // the reminder fires by itself
        if (Platform.OS !== "web") {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        }
      } else {
        setRemaining(left);
      }
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [status]);

  const startFrom = (seconds: number) => {
    endAtRef.current = Date.now() + seconds * 1000;
    setRemaining(seconds);
    setStatus("running");
    scheduleReminder(seconds);
  };

  const handlePrimary = () => {
    haptic(Haptics.ImpactFeedbackStyle.Medium);
    setShowBanner(false);
    if (status === "running") {
      setStatus("paused");
      cancelReminder();
    } else if (status === "paused") {
      startFrom(remaining);
    } else {
      startFrom(target);
    }
  };

  /** Banner "+30S REST": keep resting 30s more, counting on from the target. */
  const extendRest = () => {
    haptic();
    setShowBanner(false);
    const next = clampRest(target + 30);
    setTarget(next);
    setDraft(String(next));
    startFrom(next - target);
  };

  const closeBanner = useCallback(() => setShowBanner(false), []);

  const handleReset = () => {
    haptic();
    cancelReminder();
    setStatus("idle");
    setRemaining(target);
  };

  /** New target; a live countdown moves by the same amount. */
  const applyTarget = (next: number) => {
    const clamped = clampRest(next);
    const delta = clamped - target;
    setTarget(clamped);
    setDraft(String(clamped));
    if (status === "running") {
      const left = Math.max(1, remaining + delta);
      endAtRef.current = Date.now() + left * 1000;
      setRemaining(left);
      scheduleReminder(left);
    } else if (status === "paused") {
      setRemaining(Math.max(1, remaining + delta));
    } else {
      setStatus("idle");
      setRemaining(clamped);
    }
  };

  const adjust = (delta: number) => {
    haptic();
    applyTarget(target + delta);
  };

  const commitDraft = () => {
    setEditing(false);
    const parsed = parseInt(draft, 10);
    if (Number.isFinite(parsed)) applyTarget(parsed);
    else setDraft(String(target));
  };

  const isLive = status === "running" || status === "paused";
  const isDone = status === "done";
  // Counts UP: elapsed rest goes 0:00 → target; the line fills as you rest.
  const elapsed = isDone ? target : Math.max(0, Math.min(target, target - remaining));
  const progress = isLive || isDone ? elapsed / Math.max(1, target) : 0;

  const statusChip = {
    idle: { label: "READY", color: ACCENT_SOFT, bg: "rgba(56,189,248,0.10)", border: "rgba(56,189,248,0.25)" },
    running: { label: "RESTING", color: ACCENT, bg: "rgba(56,189,248,0.14)", border: "rgba(56,189,248,0.35)" },
    paused: { label: "PAUSED", color: WARM, bg: "rgba(255,182,140,0.12)", border: "rgba(255,182,140,0.28)" },
    done: { label: "REST OVER", color: TEAL, bg: "rgba(45,212,191,0.12)", border: "rgba(45,212,191,0.30)" },
  }[status];

  const primaryLabel =
    status === "running" ? "PAUSE" : status === "paused" ? "RESUME" : isDone ? "REST AGAIN" : "START REST";
  const PrimaryIcon = status === "running" ? Pause : isDone ? RotateCcw : Play;

  return (
    <View style={styles.card}>
      <LinearGradient
        colors={SURFACE_WASH}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.iconChip}>
            <Timer size={14} color={ACCENT} strokeWidth={2.4} />
          </View>
          <View style={styles.titleBlock}>
            <Text style={styles.title}>REST PERIOD</Text>
            <Text style={styles.subtitle} numberOfLines={1}>
              {roundsDone > 0
                ? `${roundsDone} rest${roundsDone === 1 ? "" : "s"} done · alert when it ends`
                : "We'll alert you when rest ends"}
            </Text>
          </View>
        </View>
        <View style={[styles.statusChip, { backgroundColor: statusChip.bg, borderColor: statusChip.border }]}>
          {status === "running" ? <View style={styles.liveDot} /> : null}
          {isDone ? <Check size={10} color={TEAL} strokeWidth={3.2} /> : null}
          <Text style={[styles.statusText, { color: statusChip.color }]}>{statusChip.label}</Text>
        </View>
      </View>

      {/* Timer panel: −15 · time · +15, progress line below */}
      <View style={styles.panel}>
        <View style={styles.panelRow}>
          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.stepBtn}
            onPress={() => adjust(-STEP)}
            disabled={target <= MIN_REST}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel="Shorten rest by 15 seconds"
          >
            <Minus size={16} color={target <= MIN_REST ? "#475569" : ACCENT_SOFT} strokeWidth={2.6} />
          </TouchableOpacity>

          <View style={styles.timeBlock}>
            {isLive || isDone ? (
              <>
                <Text
                  style={[styles.time, isDone && { color: TEAL }, status === "paused" && { color: WARM }]}
                  accessibilityLabel={`${elapsed} of ${target} seconds rested`}
                >
                  {fmt(elapsed)}
                </Text>
                <Text style={styles.timeCaption}>{isDone ? "TIME FOR NEXT SET" : `OF ${fmt(target)}`}</Text>
              </>
            ) : (
              // Idle: type an exact target in seconds.
              <Pressable style={styles.inputWrap} accessibilityHint="Type rest seconds">
                <View style={styles.inputRow}>
                  <TextInput
                    value={draft}
                    onChangeText={(t) => setDraft(t.replace(/[^0-9]/g, ""))}
                    onFocus={() => setEditing(true)}
                    onBlur={commitDraft}
                    onSubmitEditing={commitDraft}
                    keyboardType="number-pad"
                    inputMode="numeric"
                    returnKeyType="done"
                    selectTextOnFocus
                    maxLength={3}
                    underlineColorAndroid="transparent"
                    style={[styles.timeInput, editing && styles.timeInputEditing]}
                    accessibilityLabel="Rest period in seconds"
                  />
                  <Text style={styles.timeUnit}>sec</Text>
                </View>
                <Text style={styles.timeCaption}>{editing ? "TYPE SECONDS" : `${fmt(target)} MIN · TAP TO EDIT`}</Text>
              </Pressable>
            )}
          </View>

          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.stepBtn}
            onPress={() => adjust(STEP)}
            disabled={target >= MAX_REST}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel="Lengthen rest by 15 seconds"
          >
            <Plus size={16} color={target >= MAX_REST ? "#475569" : ACCENT_SOFT} strokeWidth={2.6} />
          </TouchableOpacity>
        </View>

        <View style={styles.track}>
          <LinearGradient
            colors={isDone ? ["#5EEAD4", TEAL] : ["#7DD3FC", "#6366F1"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[
              styles.trackFill,
              { width: `${Math.max(0, Math.min(1, progress)) * 100}%`, opacity: 1 },
            ]}
          />
        </View>
      </View>

      {/* Presets: one segmented control */}
      <View style={styles.presets}>
        {PRESETS.map((sec) => {
          const active = target === sec;
          return (
            <TouchableOpacity
              key={sec}
              activeOpacity={0.75}
              style={[styles.preset, active && styles.presetActive]}
              onPress={() => {
                haptic();
                applyTarget(sec);
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`Set rest to ${sec} seconds`}
            >
              <Text style={[styles.presetText, active && styles.presetTextActive]}>{fmtPreset(sec)}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.primaryBtn}
          onPress={handlePrimary}
          accessibilityRole="button"
          accessibilityLabel={primaryLabel.toLowerCase()}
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
            style={styles.sheen}
            pointerEvents="none"
          />
          <View>
            <PrimaryIcon
              size={14}
              color="#FFFFFF"
              fill={status === "running" || isDone ? "none" : "#FFFFFF"}
              strokeWidth={2.6}
            />
          </View>
          <Text style={styles.primaryText}>{primaryLabel}</Text>
        </TouchableOpacity>

        {isLive ? (
          <TouchableOpacity
            activeOpacity={0.75}
            style={styles.resetBtn}
            onPress={handleReset}
            accessibilityRole="button"
            accessibilityLabel="Reset rest timer"
          >
            <RotateCcw size={16} color={ACCENT_SOFT} strokeWidth={2.4} />
          </TouchableOpacity>
        ) : null}
      </View>
      <RestOverBanner
        visible={showBanner}
        meta={fmt(target)}
        body={`Time for your next set of ${exerciseName}.`}
        primaryLabel="NEXT SET"
        onPrimary={() => {
          // Next set: reset the timer so it's ready to rest again after this set.
          haptic(Haptics.ImpactFeedbackStyle.Medium);
          setShowBanner(false);
          cancelReminder();
          setStatus("idle");
          setRemaining(target);
        }}
        onExtend={extendRest}
        onClose={closeBanner}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#111A25",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.18)",
    padding: 14,
    gap: 12,
    marginBottom: 14,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexShrink: 1,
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
  titleBlock: {
    flexShrink: 1,
  },
  title: {
    ...typography.sectionTitle,
    color: "#E5EEF8",
  },
  subtitle: {
    ...typography.caption,
    fontSize: 10,
    lineHeight: 14,
    color: SLATE_DIM,
  },
  statusChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: ACCENT,
  },
  statusText: {
    ...typography.badge,
  },

  panel: {
    gap: 10,
    paddingHorizontal: 10,
    paddingTop: 10,
    paddingBottom: 12,
    borderRadius: 18,
    backgroundColor: "rgba(6,8,16,0.5)",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.12)",
  },
  panelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  stepBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(56,189,248,0.10)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.30)",
  },
  timeBlock: {
    flex: 1,
    alignItems: "center",
  },
  time: {
    ...typography.metricLarge,
    color: "#F8FAFC",
  },
  timeCaption: {
    ...typography.microTag,
    letterSpacing: 0.8,
    color: SLATE_DIM,
  },
  inputWrap: {
    alignItems: "center",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
  },
  timeInput: {
    ...typography.metricLarge,
    color: "#F8FAFC",
    minWidth: 52,
    padding: 0,
    margin: 0,
    borderWidth: 0,
    textAlign: "center",
  },
  timeInputEditing: {
    color: ACCENT_SOFT,
  },
  timeUnit: {
    ...typography.metricUnit,
    color: SLATE_DIM,
  },
  track: {
    height: 4,
    marginHorizontal: 4,
    borderRadius: 2,
    overflow: "hidden",
    backgroundColor: "rgba(148,163,184,0.14)",
  },
  trackFill: {
    height: "100%",
    borderRadius: 2,
  },

  presets: {
    flexDirection: "row",
    gap: 4,
    padding: 4,
    borderRadius: 14,
    backgroundColor: "rgba(6,8,16,0.5)",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.12)",
  },
  preset: {
    flex: 1,
    height: 30,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  presetActive: {
    backgroundColor: "rgba(56,189,248,0.16)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.4)",
  },
  presetText: {
    ...typography.badge,
    color: SLATE,
  },
  presetTextActive: {
    color: ACCENT_SOFT,
  },

  actions: {
    flexDirection: "row",
    gap: 10,
  },
  primaryBtn: {
    flex: 1,
    height: 46,
    borderRadius: 15,
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  sheen: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "50%",
  },
  primaryText: {
    ...typography.button,
    letterSpacing: 1,
    color: "#FFFFFF",
  },
  resetBtn: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(56,189,248,0.08)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.30)",
  },
});
