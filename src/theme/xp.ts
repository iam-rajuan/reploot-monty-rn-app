/**
 * XP reward colour: the same mint as the header's notification dot, so
 * "you earn this" moments read as one family across the app.
 *
 * - Soft pill (on dark cards): `text` on `bg` with a `border`.
 * - Solid badge (on photos / busy backgrounds): `solid` fill with `onSolid` text.
 */
export const XP_COLORS = {
  text: "#44EAC3",
  bg: "rgba(68,234,195,0.12)",
  border: "rgba(68,234,195,0.34)",
  solid: "#44EAC3",
  onSolid: "#042A22",
} as const;
