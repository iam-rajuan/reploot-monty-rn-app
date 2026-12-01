import { LinearGradient } from "expo-linear-gradient";
import { CalendarCheck, Clock, Flame, Target, Trophy } from "lucide-react-native";
import React, { forwardRef } from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "@/shared/components/typography";
import { typography } from "@/theme/typography";
import {
  SHARE_CARD_THEMES,
  ShareCardBackground,
  ShareCardFooter,
  ShareCardTheme,
  ShareCardTopBar,
  shareCardBaseStyle,
} from "./WorkoutShareCard";

export type WeeklyReportVariant = "this" | "previous" | "best";

export interface WeeklyReportShareDay {
  /** Single-letter day label, e.g. "M". */
  day: string;
  minutes: number;
  isRest: boolean;
}

export interface WeeklyReportSummary {
  workouts: number;
  totalMinutes: number;
  calories: number;
  /** Average form accuracy across training days, 0–100. */
  accuracy: number;
  xp: number;
}

export interface WeeklyReportShareCardProps {
  theme?: ShareCardTheme;
  variant: WeeklyReportVariant;
  /** Short range for the date pill, e.g. "OCT 12 — OCT 18". */
  dateLabel: string;
  days: WeeklyReportShareDay[];
  summary: WeeklyReportSummary;
}

const VARIANT_LABEL: Record<WeeklyReportVariant, string> = {
  this: "THIS WEEK",
  previous: "LAST WEEK",
  best: "PERSONAL BEST",
};

const BAR_AREA = 56;
const REST_STUB = 4;

export const formatMinutes = (total: number) => {
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
};

const formatNumber = (value: number) => new Intl.NumberFormat("en-US").format(value);

/**
 * 4:5 weekly recap poster: XP earned as the hero, the week's daily minutes as
 * a 7-bar chart (peak day highlighted) and a four-stat strip. Everything on it
 * comes from the one week passed in.
 */
export const WeeklyReportShareCard = forwardRef<View, WeeklyReportShareCardProps>(
  ({ theme = "midnight", variant, dateLabel, days, summary }, ref) => {
    const t = SHARE_CARD_THEMES[theme];
    const isBest = variant === "best";
    const maxMinutes = Math.max(1, ...days.map((d) => d.minutes));
    const peakIndex = days.findIndex((d) => !d.isRest && d.minutes === maxMinutes);
    const peak = peakIndex >= 0 ? days[peakIndex] : null;

    const stats = [
      { key: "wk", Icon: CalendarCheck, value: `${summary.workouts}`, label: "WORKOUTS" },
      { key: "time", Icon: Clock, value: formatMinutes(summary.totalMinutes), label: "TIME" },
      { key: "kcal", Icon: Flame, value: formatNumber(summary.calories), label: "KCAL" },
      { key: "form", Icon: Target, value: `${summary.accuracy}%`, label: "FORM" },
    ];

    return (
      <View ref={ref} collapsable={false} style={shareCardBaseStyle}>
        <ShareCardBackground theme={theme} />
        <ShareCardTopBar theme={theme} dateLabel={dateLabel} />

        {/* Hero: XP earned this week */}
        <View>
          <View style={styles.kickerRow}>
            <View style={styles.kickerLeft}>
              <View style={[styles.kickerDot, { backgroundColor: t.accent }]} />
              <Text style={[styles.kicker, { color: t.accentSoft }]}>WEEKLY REPORT</Text>
            </View>
            <View
              style={[
                styles.variantChip,
                isBest
                  ? { backgroundColor: t.accent, borderColor: t.accent }
                  : { borderColor: `${t.accent}66` },
              ]}
            >
              {isBest && <Trophy size={10} color="#05070E" strokeWidth={2.8} />}
              <Text style={[styles.variantText, { color: isBest ? "#05070E" : t.accentSoft }]}>
                {VARIANT_LABEL[variant]}
              </Text>
            </View>
          </View>

          <View style={styles.heroRow}>
            <Text style={styles.heroValue} numberOfLines={1} adjustsFontSizeToFit>
              +{formatNumber(summary.xp)}
            </Text>
            <Text style={[styles.heroUnit, { color: t.accentSoft }]}>XP</Text>
          </View>
          <Text style={styles.heroCaption}>
            Earned across {summary.workouts} {summary.workouts === 1 ? "session" : "sessions"} this week.
          </Text>
        </View>

        {/* Daily minutes chart */}
        <View style={styles.chartPanel}>
          <View style={styles.chartHeader}>
            <Text style={styles.chartLabel}>DAILY MINUTES</Text>
            {peak && (
              <Text style={[styles.chartLabel, { color: t.accentSoft }]}>
                PEAK {peak.minutes}m
              </Text>
            )}
          </View>
          <View style={styles.bars}>
            {days.map((d, i) => {
              const isPeak = i === peakIndex;
              const height = d.isRest
                ? REST_STUB
                : Math.max(10, Math.round((d.minutes / maxMinutes) * BAR_AREA));
              return (
                <View key={i} style={styles.barCol}>
                  <View style={styles.barSlot}>
                    {d.isRest ? (
                      <View style={[styles.bar, styles.restBar, { height }]} />
                    ) : (
                      <LinearGradient
                        colors={
                          isPeak
                            ? [t.ring[0], t.ring[1]]
                            : [`${t.accentSoft}73`, `${t.accent}33`]
                        }
                        start={{ x: 0.5, y: 0 }}
                        end={{ x: 0.5, y: 1 }}
                        style={[styles.bar, { height }]}
                      />
                    )}
                  </View>
                  <Text
                    style={[
                      styles.dayLabel,
                      isPeak && { color: t.accentSoft },
                      d.isRest && styles.dayLabelRest,
                    ]}
                  >
                    {d.day}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Stats */}
        <View style={styles.strip}>
          {stats.map(({ key, Icon, value, label }, i) => (
            <View key={key} style={[styles.cell, i > 0 && styles.cellDivider]}>
              <Icon size={12} color={t.accentSoft} strokeWidth={2.4} />
              <Text style={styles.cellValue} numberOfLines={1} adjustsFontSizeToFit>
                {value}
              </Text>
              <Text style={styles.cellLabel}>{label}</Text>
            </View>
          ))}
        </View>

        <ShareCardFooter theme={theme} />
      </View>
    );
  },
);

WeeklyReportShareCard.displayName = "WeeklyReportShareCard";

const styles = StyleSheet.create({
  kickerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  kickerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  kickerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  kicker: {
    ...typography.overline,
  },
  variantChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  variantText: {
    ...typography.microTag,
    letterSpacing: 0.8,
  },
  heroRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 8,
    marginTop: 4,
  },
  heroValue: {
    ...typography.metricHero,
    color: "#FFFFFF",
    flexShrink: 1,
  },
  heroUnit: {
    ...typography.cardTitle,
    letterSpacing: 1,
  },
  heroCaption: {
    ...typography.caption,
    color: "rgba(226,232,240,0.65)",
    marginTop: -2,
  },
  chartPanel: {
    paddingTop: 10,
    paddingBottom: 8,
    paddingHorizontal: 12,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.09)",
    gap: 8,
  },
  chartHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  chartLabel: {
    ...typography.microTag,
    letterSpacing: 1,
    color: "rgba(226,232,240,0.55)",
  },
  bars: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  barCol: {
    flex: 1,
    alignItems: "center",
    gap: 5,
  },
  barSlot: {
    height: BAR_AREA,
    justifyContent: "flex-end",
  },
  bar: {
    width: 18,
    borderRadius: 6,
  },
  restBar: {
    backgroundColor: "rgba(255,255,255,0.14)",
  },
  dayLabel: {
    ...typography.microTag,
    color: "rgba(226,232,240,0.7)",
  },
  dayLabelRest: {
    color: "rgba(226,232,240,0.35)",
  },
  strip: {
    flexDirection: "row",
    paddingVertical: 11,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
  },
  cell: {
    flex: 1,
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 4,
  },
  cellDivider: {
    borderLeftWidth: 1,
    borderLeftColor: "rgba(255,255,255,0.08)",
  },
  cellValue: {
    ...typography.cardTitle,
    fontSize: 14,
    lineHeight: 18,
    color: "#FFFFFF",
  },
  cellLabel: {
    ...typography.microTag,
    color: "rgba(226,232,240,0.6)",
  },
});
