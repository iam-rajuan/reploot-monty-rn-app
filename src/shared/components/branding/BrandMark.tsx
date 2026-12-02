import React from "react";
import Svg, { ClipPath, Defs, G, Path } from "react-native-svg";

/** Brand palette from the "Speed & Direction" identity. */
export const BRAND_MINT = "#6AC2C3";
export const BRAND_CYAN = "#00CDE0";

/** Width / height of the mark's artwork. */
export const BRAND_MARK_RATIO = 826 / 522;

// Vector source: an infinity loop split by a single diagonal "speed" cut.
// Everything above the cut is mint, everything below is cyan.
const LEFT_RING =
  "M343.6 114.8A200 200 0 1 0 283.4 455.9L254.7 377A116 116 0 1 1 289.6 179.1Z";
const RIGHT_RING =
  "M430.5 229.2A207 207 0 1 1 425.1 353.6L512 330.3A117 117 0 1 0 515.1 260Z";
const MINT_BLADE =
  "M262 387.6C330 280 400 170 540 105C640 62 740 58 830 30L830 70L262 427.6Z";
const CYAN_BLADE =
  "M20 540L602.7 173.1L562.7 201A117 117 0 0 0 523.7 358.5L446 403C320 462 180 502 20 540Z";
const ABOVE_CUT = "M-200 669.7L1040 -111.1L1040 -400L-200 -400Z";
const BELOW_CUT = "M-200 687.4L1040 -93.4L1040 960L-200 960Z";

export interface BrandMarkProps {
  /** Rendered height in px; width follows the artwork ratio. */
  height: number;
  /** Single-colour version (e.g. white on photos). Defaults to two-tone. */
  monochrome?: string;
  /** Unique id prefix when several marks render on one screen (web SVG ids). */
  idPrefix?: string;
}

/** The Reploot infinity "Speed & Direction" mark. */
export function BrandMark({ height, monochrome, idPrefix = "rm" }: BrandMarkProps) {
  const width = height * BRAND_MARK_RATIO;
  const mint = monochrome ?? BRAND_MINT;
  const cyan = monochrome ?? BRAND_CYAN;
  const above = `${idPrefix}-above`;
  const below = `${idPrefix}-below`;

  return (
    <Svg width={width} height={height} viewBox="12 24 826 522">
      <Defs>
        <ClipPath id={above}>
          <Path d={ABOVE_CUT} />
        </ClipPath>
        <ClipPath id={below}>
          <Path d={BELOW_CUT} />
        </ClipPath>
      </Defs>
      <G clipPath={`url(#${above})`} fill={mint}>
        <Path d={LEFT_RING} />
        <Path d={RIGHT_RING} />
        <Path d={MINT_BLADE} />
      </G>
      <G clipPath={`url(#${below})`} fill={cyan}>
        <Path d={LEFT_RING} />
        <Path d={RIGHT_RING} />
        <Path d={CYAN_BLADE} />
      </G>
    </Svg>
  );
}
