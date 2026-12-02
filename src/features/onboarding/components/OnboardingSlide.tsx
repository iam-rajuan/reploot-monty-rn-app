import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Zap } from "lucide-react-native";
import React from "react";
import {
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { Text } from "@/shared/components/typography";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { OnboardingSlideItem } from "../data/onboardingData";
import { typography } from "@/theme/typography";

interface OnboardingSlideProps {
  slide: OnboardingSlideItem;
}

export const OnboardingSlide: React.FC<OnboardingSlideProps> = React.memo(
  ({ slide }) => {
    const { width, height } = useWindowDimensions();
    const insets = useSafeAreaInsets();
    const bottomInset =
      insets.bottom > 0 ? Math.max(insets.bottom + 32, 64) : 64;
    const bottomOffset = bottomInset + 164;

    return (
      <View style={[styles.container, { width, height }]}>
        {/* Background Image */}
        <Image
          source={slide.image}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          contentPosition="top center"
          transition={180}
          priority="high"
          cachePolicy="memory-disk"
        />

        {/* Top subtle gradient for status bar / header readability */}
        <LinearGradient
          colors={["rgba(11, 15, 22, 0.7)", "rgba(11, 15, 22, 0)"]}
          locations={[0, 1]}
          style={styles.topGradient}
          pointerEvents="none"
        />

        {/* Onboarding Overlay - Dark gradient at the bottom so text pops */}
        <LinearGradient
          colors={[
            "rgba(11, 15, 22, 0)",
            "rgba(11, 15, 22, 0.35)",
            "rgba(11, 15, 22, 0.82)",
            "#0B0F16",
          ]}
          locations={[0.3, 0.5, 0.7, 0.9]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        {/* Slide Typography & Highlights */}
        <View style={[styles.textContainer, { bottom: bottomOffset }]}>
          {/* Title Stack */}
          <View style={styles.titleStack}>
            {slide.titleLines.map((line, index) => {
              const isLast =
                index === slide.titleLines.length - 1 &&
                slide.titleLines.length > 1;
              return (
                <Text
                  key={index}
                  style={[styles.titleLine, isLast && styles.titleLineAccent]}
                >
                  {line}
                </Text>
              );
            })}
          </View>

          {/* Subtitle with Badges and Colored Highlights */}
          <View style={styles.subtitleWrapper}>
            {slide.badgeIcon === "lightning" && (
              <View style={styles.badgeIcon}>
                <Zap size={16} color="#A855F7" fill="#A855F7" />
              </View>
            )}
            <Text style={styles.subtitle}>
              {slide.subtitleParts.map((part, index) => (
                <Text
                  key={index}
                  style={[
                    styles.subtitlePartDefault,
                    part.color ? { color: part.color } : null,
                    part.isBold ? { fontWeight: "700" } : null,
                  ]}
                >
                  {part.text}
                </Text>
              ))}
            </Text>
          </View>
        </View>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    overflow: "hidden",
    backgroundColor: "#0B0F16",
  },
  topGradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 160,
    zIndex: 1,
  },
  textContainer: {
    position: "absolute",
    left: 20,
    right: 20,
    alignItems: "center",
    zIndex: 3,
  },
  titleStack: {
    alignItems: "center",
    marginBottom: 14,
  },
  titleLine: {
    ...typography.pageTitleHero,
    color: "#FFFFFF",
    textAlign: "center",
    textShadowColor: "rgba(0, 0, 0, 0.55)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 14,
  },
  titleLineAccent: {
    color: "#00F2FE",
  },
  subtitleWrapper: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "center",
    maxWidth: 340,
    paddingHorizontal: 12,
  },
  badgeIcon: {
    marginRight: 6,
    marginTop: 3,
  },
  subtitle: {
    textAlign: "center",
    fontSize: 14,
    lineHeight: 22,
  },
  subtitlePartDefault: {
    color: "#E2E8F0",
    fontSize: 14,
    lineHeight: 22,
    textShadowColor: "rgba(0, 0, 0, 0.9)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
});
