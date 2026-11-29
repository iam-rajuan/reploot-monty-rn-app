import React from "react";
import type { TextStyle } from "react-native";
import { Text, type TextProps } from "@/shared/components/typography";
import { typography, TypographyVariant } from "@/theme/typography";
import { colors } from "@/theme/colors";

/**
 * Semantic text component.
 *
 * Reploot uses the platform heavy system face for primary page titles,
 * Montserrat for wordmarks, and Inter for all other visible text.
 *
 * The default variant is `body` (Inter). `pageTitle*` uses system heavy.
 */

export type TextColor =
  | "primary"
  | "secondary"
  | "muted"
  | "accent"
  | "mint"
  | "purple"
  | "inverse";

export interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: TextColor;
  className?: string;
}

const colorMap: Record<TextColor, string> = {
  primary: colors.text.primary,
  secondary: colors.text.secondary,
  muted: colors.text.muted,
  accent: colors.text.accent,
  mint: colors.text.mint,
  purple: colors.text.purple,
  inverse: colors.text.inverse,
};

export const AppText: React.FC<AppTextProps> = ({
  children,
  variant = "body",
  color = "primary",
  style,
  ...props
}) => {
  const baseStyle: TextStyle = {
    ...typography[variant],
    color: colorMap[color],
  };

  return (
    <Text style={[baseStyle, style]} {...props}>
      {children}
    </Text>
  );
};
