import {
  notificationPermissionService,
  notificationService,
} from "@/services/notifications/NotificationService";
import { Text, TextInput } from "@/shared/components/typography";
import { typography } from "@/theme/typography";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { Check, Pause, Play, RotateCcw, Timer } from "lucide-react-native";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Platform, Pressable, StyleSheet, TouchableOpacity, View } from "react-native";
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Stop } from "react-native-svg";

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

const RING = 148;
const STROKE = 10;
const R = (RING - STROKE) / 2;
const CIRC = 2 * Math.PI * R;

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
    if (status === "running") {
      setStatus("paused");
      cancelReminder();
    } else if (status === "paused") {
      startFrom(remaining);
    } else {
      startFrom(target);
    }
  };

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
  const progress = isDone ? 1 : isLive ? remaining / Math.max(1, target) : 1;
  const ringOffset = CIRC * (1 - Math.max(0, Math.min(1, progress)));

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
          <Text style={styles.title}>REST PERIOD</Text>
        </View>
        <View style={[styles.statusChip, { backgroundColor: statusChip.bg, borderColor: statusChip.border }]}>
          {status === "running" ? <View style={styles.liveDot} /> : null}
          {isDone ? <Check size={10} color={TEAL} strokeWidth={3.2} /> : null}
          <Text style={[styles.statusText, { color: statusChip.color }]}>{statusChip.label}</Text>
        </View>
      </View>

      {/* Dial: −15 · ring · +15 */}
      <View style={styles.dialRow}>
        <TouchableOpacity
          activeOpacity={0.7}
          style={styles.stepBtn}
          onPress={() => adjust(-STEP)}
          disabled={target <= MIN_REST}
          accessibilityRole="button"
          accessibilityLabel="Shorten rest by 15 seconds"
        >
          <Text style={[styles.stepText, target <= MIN_REST && styles.stepTextDisabled]}>−15</Text>
          <Text style={styles.stepUnit}>SEC</Text>
        </TouchableOpacity>

        <View style={styles.ringWrap}>
          <Svg width={RING} height={RING}>
            <Defs>
              <SvgGradient id="restRing" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0" stopColor={isDone ? "#5EEAD4" : "#7DD3FC"} />
                <Stop offset="1" stopColor={isDone ? TEAL : "#6366F1"} />
              </SvgGradient>
            </Defs>
            <Circle
              cx={RING / 2}
              cy={RING / 2}
              r={R}
              stroke="rgba(148,163,184,0.14)"
              strokeWidth={STROKE}
              fill="none"
            />
            <Circle
              cx={RING / 2}
              cy={RING / 2}
              r={R}
              stroke="url(#restRing)"
              strokeOpacity={status === "idle" ? 0.35 : 1}
              strokeWidth={STROKE}
              strokeDasharray={CIRC}
              strokeDashoffset={ringOffset}
              strokeLinecap="round"
              fill="none"
              transform={`rotate(-90 ${RING / 2} ${RING / 2})`}
            />
          </Svg>

          <View style={styles.ringCenter}>
            {isLive || isDone ? (
              <>
                <Text
                  style={[styles.time, isDone && { color: TEAL }, status === "paused" && { color: WARM }]}
                  accessibilityLabel={`${remaining} seconds left`}
                >
                  {fmt(remaining)}
                </Text>
                <Text style={styles.timeCaption}>
                  {isDone ? "NEXT SET" : `OF ${fmt(target)}`}
                </Text>
              </>
            ) : (
              // Idle: type an exact target in seconds.
              <Pressable style={styles.inputWrap} accessibilityHint="Type rest seconds">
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
                <Text style={styles.timeCaption}>{editing ? "SECONDS" : `SEC · ${fmt(target)}`}</Text>
              </Pressable>
            )}
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.7}
          style={styles.stepBtn}
          onPress={() => adjust(STEP)}
          disabled={target >= MAX_REST}
          accessibilityRole="button"
          accessibilityLabel="Lengthen rest by 15 seconds"
        >
          <Text style={[styles.stepText, target >= MAX_REST && styles.stepTextDisabled]}>+15</Text>
          <Text style={styles.stepUnit}>SEC</Text>
        </TouchableOpacity>
      </View>

      {/* Presets */}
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
              size={15}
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

      <Text style={styles.footnote}>
        {roundsDone > 0
          ? `${roundsDone} rest${roundsDone === 1 ? "" : "s"} done · we'll notify you when rest ends`
          : "Start after each set · we'll notify you when rest ends"}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#111A25",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.18)",
    padding: 16,
    gap: 16,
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
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(56,189,248,0.10)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.22)",
  },
  title: {
    ...typography.sectionTitle,
    color: "#E5EEF8",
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

  dialRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  stepBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(56,189,248,0.10)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.30)",
  },
  stepText: {
    ...typography.buttonSmall,
    fontSize: 14,
    lineHeight: 18,
    color: ACCENT_SOFT,
    fontVariant: ["tabular-nums"],
  },
  stepTextDisabled: {
    color: "#475569",
  },
  stepUnit: {
    ...typography.microTag,
    color: SLATE_DIM,
  },
  ringWrap: {
    width: RING,
    height: RING,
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
  time: {
    ...typography.metricLarge,
    color: "#F8FAFC",
  },
  timeCaption: {
    ...typography.overline,
    color: SLATE_DIM,
  },
  inputWrap: {
    alignItems: "center",
  },
  timeInput: {
    ...typography.metricLarge,
    color: "#F8FAFC",
    minWidth: 72,
    padding: 0,
    margin: 0,
    borderWidth: 0,
    textAlign: "center",
  },
  timeInputEditing: {
    color: ACCENT_SOFT,
  },

  presets: {
    flexDirection: "row",
    gap: 8,
  },
  preset: {
    flex: 1,
    height: 34,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(6,8,16,0.5)",
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.14)",
  },
  presetActive: {
    backgroundColor: "rgba(56,189,248,0.14)",
    borderColor: "rgba(56,189,248,0.45)",
  },
  presetText: {
    ...typography.badge,
    color: SLATE,
  },
  presetTextActive: {
    color: ACCENT,
  },

  actions: {
    flexDirection: "row",
    gap: 10,
  },
  primaryBtn: {
    flex: 1,
    height: 50,
    borderRadius: 16,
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
    width: 50,
    height: 50,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(56,189,248,0.08)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.30)",
  },
  footnote: {
    ...typography.caption,
    color: SLATE_DIM,
    textAlign: "center",
    marginTop: -6,
  },
});
