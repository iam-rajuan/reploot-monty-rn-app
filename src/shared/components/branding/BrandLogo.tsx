import React, { useId } from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import { Text } from "@/shared/components/typography";
import { typography } from "@/theme/typography";
import { BRAND_MARK_RATIO, BRAND_CYAN, BrandMark } from "./BrandMark";

/** Brand accent (the cyan half of the mark). */
export const BRAND_ACCENT = BRAND_CYAN;

type LogoSize = "sm" | "md" | "lg" | "hero" | "display";

const FONT_SIZE: Record<LogoSize, number> = {
  sm: 18,
  md: 20,
  lg: 24,
  hero: 32,
  display: 48,
};

// Montserrat metrics (per 1em): ascender 0.968, descender 0.251, x-height ~0.53.
const ASCENT = 0.968;
const DESCENT = 0.251;
// The mark's rings sit on the baseline; they occupy 84% of its height and
// the cyan tip dips 7.5% below them.
const MARK_HEIGHT_EM = 0.7;
const MARK_TIP_DROP = 0.075;

export interface BrandLogoProps {
  /** Size tier: "sm" (18), "md" (20, headers), "lg" (24), "hero" (32), "display" (48). */
  size?: LogoSize;
  /**
   * "wordmark" (default): Repl∞t — the mark replaces the double "o".
   * "lockup": large mark stacked above the wordmark (splash / hero).
   * "mark": the infinity mark on its own.
   */
  variant?: "wordmark" | "lockup" | "mark";
  /** Wordmark text colour. Defaults to white. */
  color?: string;
  /** Render the mark in a single colour instead of mint + cyan. */
  monochrome?: string;
  /** Optional athletic forward slant (-7deg). */
  skew?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Reploot logo: white "Repl" + infinity mark + "t". */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = "md",
  variant = "wordmark",
  color = "#FFFFFF",
  monochrome,
  skew = false,
  style,
  testID = "brand-logo",
}) => {
  const idPrefix = `rm${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const fontSize = FONT_SIZE[size];
  const lineHeight = Math.round(fontSize * 1.2);
  const textStyle = [
    styles.text,
    { fontSize, lineHeight, letterSpacing: fontSize * 0.01, color },
  ];

  if (variant === "mark") {
    return (
      <View
        style={[skew && styles.skewed, style]}
        testID={testID}
        accessibilityRole="image"
        accessibilityLabel="Reploot"
      >
        <BrandMark height={fontSize * 1.4} monochrome={monochrome} idPrefix={idPrefix} />
      </View>
    );
  }

  // Place the mark so its rings sit on the text baseline.
  const markHeight = fontSize * MARK_HEIGHT_EM;
  const contentTop = (lineHeight - fontSize * (ASCENT + DESCENT)) / 2;
  const baselineFromBottom = lineHeight - (contentTop + fontSize * ASCENT);
  const markBottom = baselineFromBottom - markHeight * MARK_TIP_DROP;

  const wordmark = (
    <View style={[styles.row, { height: lineHeight }]}>
      <Text style={textStyle}>Repl</Text>
      <View
        style={{
          marginBottom: markBottom,
          marginHorizontal: fontSize * 0.03,
          width: markHeight * BRAND_MARK_RATIO,
        }}
      >
        <BrandMark
          height={markHeight}
          monochrome={monochrome}
          idPrefix={`${idPrefix}w`}
        />
      </View>
      <Text style={textStyle}>t</Text>
    </View>
  );

  if (variant === "lockup") {
    return (
      <View
        style={[styles.lockup, skew && styles.skewed, style]}
        testID={testID}
        accessibilityRole="header"
        accessibilityLabel="Reploot"
      >
        <BrandMark
          height={fontSize * 2.3}
          monochrome={monochrome}
          idPrefix={`${idPrefix}l`}
        />
        <View style={{ marginTop: fontSize * 0.35 }}>{wordmark}</View>
      </View>
    );
  }

  return (
    <View
      style={[styles.container, skew && styles.skewed, style]}
      testID={testID}
      accessibilityRole="header"
      accessibilityLabel="Reploot"
    >
      {wordmark}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-end",
  },
  lockup: {
    alignItems: "center",
  },
  skewed: {
    transform: [{ skewX: "-7deg" }],
  },
  text: {
    ...typography.brandLogo,
    textTransform: "none",
    includeFontPadding: false,
  },
});
