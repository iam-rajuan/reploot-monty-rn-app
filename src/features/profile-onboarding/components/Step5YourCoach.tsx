import { useAppDispatch } from "@/store/hooks";
import { setHasSeenOnboarding } from "@/store/slices/appSlice";
import { setUser } from "@/store/slices/authSlice";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Image,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { Check } from "lucide-react-native";
import { Text } from "@/shared/components/typography";
import Svg, {
  Circle,
  Defs,
  Path,
  Stop,
  LinearGradient as SvgGradient,
} from "react-native-svg";
import { useProfileSetupStore } from "../store/profileSetupStore";
import { OnboardingButton } from "@/features/onboarding/components/OnboardingButton";
import { typography } from "@/theme/typography";

const brainAsset = require("../../../../assets/profile-setup/ai-brain-neural.jpg");

function BrainOrbitIcon() {
  return (
    <Svg
      width={18}
      height={18}
      viewBox="0 0 24 24"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 4.44-2.04" />
      <Path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-4.44-2.04" />
    </Svg>
  );
}

export function Step5YourCoach() {
  const router = useRouter();
  const { data } = useProfileSetupStore();
  const dispatch = useAppDispatch();
  const { width } = useWindowDimensions();

  const chamberSize = Math.min(width - 80, 280);

  const [progress, setProgress] = useState(20);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsReady(true);
          requestAnimationFrame(() => {
            try {
              void Haptics.notificationAsync(
                Haptics.NotificationFeedbackType.Success,
              );
            } catch {
              // ignore
            }
          });
          return 100;
        }
        return prev + 12;
      });
    }, 400);

    return () => clearInterval(interval);
  }, []);

  const handleFinish = () => {
    dispatch(setHasSeenOnboarding(true));
    dispatch(
      setUser({
        id: "user_reploot_" + Date.now(),
        email: data.email || "runner@reploot.ai",
        fullName: data.fullName || "Reploot Athlete",
        avatarUrl: data.avatarUri,
        phoneNumber: data.phoneNumber,
        createdAt: new Date().toISOString(),
        hasCompletedOnboarding: true,
      }),
    );

    requestAnimationFrame(() => {
      try {
        void Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success,
        );
      } catch {
        // ignore
      }
    });

    router.replace("/(tabs)/home");
  };

  const statusMessages = [
    "Analyzing personal biomechanics...",
    "Calibrating Reploot force vectors...",
    "Building customized workout routine...",
    "Optimizing your Reploot profile...",
    "Your AI Coach is ready!",
  ];

  const currentStatus =
    progress < 30
      ? statusMessages[0]
      : progress < 60
        ? statusMessages[1]
        : progress < 85
          ? statusMessages[2]
          : progress < 100
            ? statusMessages[3]
            : statusMessages[4];

  const pct = Math.min(progress, 100);
  const center = chamberSize / 2;
  const ringRadius = center - 4;
  const circumference = 2 * Math.PI * ringRadius;
  const imageSize = chamberSize - 26;

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.title}>
          YOUR <Text style={styles.titleAccent}>COACH</Text>
        </Text>
      </View>

      <View
        style={[
          styles.chamberContainer,
          { width: chamberSize, height: chamberSize },
        ]}
      >
        {/* Soft halo behind the chamber */}
        <View
          style={[
            styles.halo,
            { width: chamberSize, height: chamberSize, borderRadius: center },
          ]}
        />

        <View
          style={[
            styles.brainCircleMask,
            {
              width: imageSize,
              height: imageSize,
              borderRadius: imageSize / 2,
            },
          ]}
        >
          <Image
            source={brainAsset}
            style={styles.brainImage}
            resizeMode="cover"
          />
          <LinearGradient
            colors={["rgba(8, 12, 20, 0)", "rgba(8, 12, 20, 0.55)"]}
            start={{ x: 0.5, y: 0.45 }}
            end={{ x: 0.5, y: 1 }}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
        </View>

        {/* Progress ring: faint track + sky arc that fills with progress */}
        <Svg
          width={chamberSize}
          height={chamberSize}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        >
          <Defs>
            <SvgGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0%" stopColor="#7DD3FC" />
              <Stop offset="55%" stopColor="#38BDF8" />
              <Stop offset="100%" stopColor="#0284C7" />
            </SvgGradient>
          </Defs>
          <Circle
            cx={center}
            cy={center}
            r={ringRadius}
            stroke="rgba(56, 189, 248, 0.14)"
            strokeWidth="4"
            fill="none"
          />
          <Circle
            cx={center}
            cy={center}
            r={ringRadius}
            stroke="url(#ringGrad)"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={circumference * (1 - pct / 100)}
            transform={`rotate(-90 ${center} ${center})`}
          />
        </Svg>

        {/* Brain badge on the top-right of the ring */}
        <LinearGradient
          colors={["#38BDF8", "#0EA5E9", "#0284C7"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.orbitBadgeTopRight}
        >
          <BrainOrbitIcon />
        </LinearGradient>

        {/* Live percentage on the bottom of the ring */}
        <View style={styles.percentPill}>
          <Text style={styles.percentText}>{pct}%</Text>
        </View>
      </View>

      <View style={styles.statusSection}>
        <View style={[styles.statusPill, isReady && styles.statusPillReady]}>
          {isReady ? (
            <View style={styles.readyDot}>
              <Check size={10} color="#04121C" strokeWidth={3.4} />
            </View>
          ) : (
            <View style={styles.liveDot} />
          )}
          <Text style={styles.routineText}>
            {isReady ? "COACH READY" : "BUILDING WORKOUT ROUTINE"}
          </Text>
        </View>

        <Text style={styles.statusSubtitle}>{currentStatus}</Text>

        <View style={styles.progressRow}>
          <View style={styles.progressTrack}>
            <LinearGradient
              colors={["#7DD3FC", "#38BDF8", "#0284C7"]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={[styles.progressFill, { width: `${pct}%` }]}
            />
          </View>
          <Text style={styles.progressValue}>{pct}%</Text>
        </View>
      </View>

      <OnboardingButton
        isFinalSlide
        text={isReady ? "ENTER REPLOOT ARENA" : "CALIBRATING AI COACH..."}
        disabled={!isReady}
        compact
        onPress={handleFinish}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    alignSelf: "stretch",
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 24,
    alignItems: "center",
  },
  hero: {
    width: "100%",
    alignItems: "flex-start",
    justifyContent: "center",
    marginTop: 10,
    marginBottom: 14,
  },
  title: {
    ...typography.pageTitle,
    color: "#FFFFFF",
  },
  titleAccent: {
    color: "#38BDF8",
  },
  chamberContainer: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
    marginBottom: 6,
  },
  halo: {
    position: "absolute",
    backgroundColor: "rgba(56, 189, 248, 0.06)",
  },
  brainCircleMask: {
    overflow: "hidden",
    backgroundColor: "#080A10",
    borderWidth: 1,
    borderColor: "rgba(56, 189, 248, 0.2)",
  },
  brainImage: {
    width: "100%",
    height: "100%",
  },
  orbitBadgeTopRight: {
    position: "absolute",
    top: 14,
    right: 14,
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: "#0B111A",
    alignItems: "center",
    justifyContent: "center",
  },
  percentPill: {
    position: "absolute",
    bottom: -12,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: "#111A25",
    borderWidth: 1,
    borderColor: "rgba(56, 189, 248, 0.4)",
  },
  percentText: {
    ...typography.badge,
    color: "#7DD3FC",
  },
  statusSection: {
    alignItems: "center",
    width: "100%",
    marginTop: 30,
    marginBottom: 22,
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "rgba(56, 189, 248, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(56, 189, 248, 0.22)",
    marginBottom: 12,
  },
  statusPillReady: {
    backgroundColor: "rgba(56, 189, 248, 0.14)",
    borderColor: "rgba(56, 189, 248, 0.5)",
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#38BDF8",
  },
  readyDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#38BDF8",
    alignItems: "center",
    justifyContent: "center",
  },
  routineText: {
    ...typography.overline,
    color: "#E0F2FE",
  },
  statusSubtitle: {
    ...typography.body,
    color: "#94A3B8",
    textAlign: "center",
    marginBottom: 14,
  },
  progressRow: {
    width: "82%",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  progressTrack: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(148, 163, 184, 0.14)",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  progressValue: {
    ...typography.badge,
    color: "#7DD3FC",
    minWidth: 34,
    textAlign: "right",
  },
});
