import React, { memo, useId } from "react";
import Svg, { Defs, G, LinearGradient, Path, RadialGradient, Stop } from "react-native-svg";
import { BACK_OUTLINE, BACK_PATHS, FRONT_OUTLINE, FRONT_PATHS } from "./bodyPaths";
import { BODY_VIEWBOX, type BodySide } from "./muscleGroups";

/** Parts drawn as "skin" rather than trainable muscle. */
const NON_MUSCLE = new Set(["head", "hair", "hands", "feet", "ankles", "knees"]);

export const BODY_ASPECT = BODY_VIEWBOX.front.w / BODY_VIEWBOX.front.h;

export interface BodyFigureProps {
  side: BodySide;
  /** Rendered height in px; width follows the artwork ratio. */
  height: number;
  /** Anatomy slugs to light up in the accent colour. */
  highlighted?: string[];
  /** Called with the anatomy slug when a muscle is tapped. */
  onPartPress?: (slug: string) => void;
}

/**
 * Dark "anatomy glass" figure: a filled silhouette, every muscle as its own
 * plate with a soft top-lit gradient, and selected muscles glowing sky blue.
 */
export const BodyFigure = memo(function BodyFigure({
  side,
  height,
  highlighted = [],
  onPartPress,
}: BodyFigureProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const vb = BODY_VIEWBOX[side];
  const parts = side === "front" ? FRONT_PATHS : BACK_PATHS;
  const outline = side === "front" ? FRONT_OUTLINE : BACK_OUTLINE;
  const lit = new Set(highlighted);
  const id = (name: string) => `${name}${uid}`;

  return (
    <Svg
      width={height * BODY_ASPECT}
      height={height}
      viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
    >
      <Defs>
        <LinearGradient id={id("muscle")} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#30435F" />
          <Stop offset="0.55" stopColor="#243450" />
          <Stop offset="1" stopColor="#1B2740" />
        </LinearGradient>
        <LinearGradient id={id("active")} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#BAE6FD" />
          <Stop offset="0.45" stopColor="#38BDF8" />
          <Stop offset="1" stopColor="#0284C7" />
        </LinearGradient>
        <RadialGradient id={id("silhouette")} cx="50%" cy="38%" r="65%">
          <Stop offset="0" stopColor="#15203A" />
          <Stop offset="1" stopColor="#0C1424" />
        </RadialGradient>
      </Defs>

      {/* Silhouette: fills the gaps between muscles so the figure reads as one body */}
      <Path
        d={outline}
        fill={`url(#${id("silhouette")})`}
        stroke="rgba(125,211,252,0.28)"
        strokeWidth={3}
      />

      {Object.entries(parts).map(([slug, paths]) => {
        const isLit = lit.has(slug);
        const isSkin = NON_MUSCLE.has(slug);
        const fill = isLit
          ? `url(#${id("active")})`
          : slug === "hair"
            ? "#0A101C"
            : isSkin
              ? "#1A253A"
              : `url(#${id("muscle")})`;
        const press = !isSkin && onPartPress ? () => onPartPress(slug) : undefined;

        return (
          <G key={slug}>
            {isLit &&
              paths.map((d, i) => (
                <Path
                  key={`glow-${i}`}
                  d={d}
                  fill="none"
                  stroke="#38BDF8"
                  strokeOpacity={0.28}
                  strokeWidth={16}
                  strokeLinejoin="round"
                />
              ))}
            {paths.map((d, i) => (
              <Path
                key={i}
                d={d}
                fill={fill}
                stroke={isLit ? "#E0F2FE" : "rgba(148,197,255,0.10)"}
                strokeWidth={isLit ? 2 : 1.5}
                onPress={press}
              />
            ))}
          </G>
        );
      })}
    </Svg>
  );
});
