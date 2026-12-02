import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Mail, PlayCircle } from "lucide-react-native";
import { useState } from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Text } from "@/shared/components/typography";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  AuthDarkPillInput,
  AuthHeader,
  AuthPrimaryButton,
  AuthSocialRow,
  SignUpBackground,
} from "@/features/auth";
import { useAppDispatch } from "@/store/hooks";
import { setUser } from "@/store/slices/authSlice";
import { typography } from "@/theme/typography";

const tapLight = () => {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
};

export default function SignInRoute() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleBack = () => {
    tapLight();
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(onboarding)");
    }
  };

  const handleLogin = () => {
    dispatch(
      setUser({
        id: "1",
        email: email || "runner@reploot.ai",
        fullName: "Alex Runner",
        hasCompletedOnboarding: true,
        createdAt: new Date().toISOString(),
      }),
    );
    router.replace("/(tabs)/home");
    requestAnimationFrame(() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    });
  };

  const handleForgotPassword = () => {
    tapLight();
    router.push("/forgot-password" as any);
  };

  const handleSocialLogin = () => {
    tapLight();
    handleLogin();
  };

  const handleCreateAccount = () => {
    tapLight();
    router.push("/sign-up" as any);
  };

  const handleViewIntro = () => {
    tapLight();
    router.push("/(onboarding)" as any);
  };

  return (
    <View style={styles.root}>
      <SignUpBackground />
      <KeyboardAwareScrollView
        style={styles.flexOne}
        bottomOffset={16}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top, 16) + 8,
            paddingBottom: Math.max(insets.bottom, 16) + 16,
          },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <AuthHeader onBack={handleBack} />

        <View style={styles.heroSection}>
          <Text style={styles.heroTitle}>WELCOME</Text>
          <Text style={styles.heroTitle}>BACK</Text>
          <LinearGradient
            colors={["#FED7AA", "#FFEDD5", "rgba(254, 215, 170, 0)"]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.heroUnderline}
          />
          <Text style={styles.heroSubtitle}>
            Sign in to keep your streak alive.
          </Text>
        </View>

        <View style={styles.cardWrapper}>
          <LinearGradient
            colors={["#462D24", "#2E2644", "#1B1D38"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.cardGradient}
          >
            {/* Thin warm highlight along the card's top edge */}
            <LinearGradient
              colors={[
                "rgba(254, 215, 170, 0)",
                "rgba(254, 215, 170, 0.45)",
                "rgba(254, 215, 170, 0)",
              ]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.cardTopEdge}
              pointerEvents="none"
            />

            <AuthDarkPillInput
              label="EMAIL"
              value={email}
              onChangeText={setEmail}
              placeholder="alex@reploot.ai"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              rightIcon={<Mail size={19} color="#94A3B8" />}
            />
            <AuthDarkPillInput
              label="PASSWORD"
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              secureTextEntry
            />

            <View style={styles.forgotPasswordWrapper}>
              <TouchableOpacity
                onPress={handleForgotPassword}
                activeOpacity={0.7}
                hitSlop={{ top: 12, bottom: 12, left: 16, right: 16 }}
              >
                <Text style={styles.forgotPasswordText}>Forgot password?</Text>
              </TouchableOpacity>
            </View>

            <AuthPrimaryButton label="SIGN IN" onPress={handleLogin} />

            <AuthSocialRow
              onGoogle={handleSocialLogin}
              onApple={handleSocialLogin}
            />
          </LinearGradient>
        </View>

        <View style={styles.bottomCtaContainer}>
          <Text style={styles.bottomCtaText}>Don't have an account? </Text>
          <TouchableOpacity
            onPress={handleCreateAccount}
            activeOpacity={0.7}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Text style={styles.linkText}>Sign Up</Text>
          </TouchableOpacity>
        </View>

        {/* Small link to replay the onboarding / intro pages. */}
        <TouchableOpacity
          onPress={handleViewIntro}
          activeOpacity={0.7}
          style={styles.introLink}
          hitSlop={{ top: 8, bottom: 8, left: 12, right: 12 }}
          accessibilityRole="button"
          accessibilityLabel="View the app intro"
        >
          <PlayCircle size={14} color="#7DD3FC" strokeWidth={2.2} />
          <Text style={styles.introLinkText}>View intro</Text>
        </TouchableOpacity>
      </KeyboardAwareScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#070A12",
  },
  flexOne: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
  },

  /* Hero */
  heroSection: {
    marginBottom: 20,
    paddingLeft: 2,
  },
  heroTitle: {
    ...typography.pageTitleHero,
    color: "#FFFFFF",
  },
  heroUnderline: {
    width: 96,
    height: 4,
    borderRadius: 2,
    marginTop: 8,
  },
  heroSubtitle: {
    ...typography.subtitle,
    color: "#CBD5E1",
    marginTop: 12,
  },

  /* Card */
  cardWrapper: {
    borderRadius: 32,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.14)",
    overflow: "hidden",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.45,
    shadowRadius: 22,
    elevation: 8,
  },
  cardGradient: {
    paddingHorizontal: 18,
    paddingTop: 24,
    paddingBottom: 22,
  },
  cardTopEdge: {
    position: "absolute",
    top: 0,
    left: 24,
    right: 24,
    height: 1,
  },

  forgotPasswordWrapper: {
    alignItems: "flex-end",
    marginTop: -4,
    marginBottom: 18,
    marginRight: 4,
  },
  forgotPasswordText: {
    ...typography.buttonSmall,
    color: "#FDBA74",
  },

  /* Bottom CTA */
  bottomCtaContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 22,
    marginBottom: 12,
  },
  bottomCtaText: {
    ...typography.body,
    color: "#CBD5E1",
  },
  linkText: {
    ...typography.button,
    color: "#10B981",
  },
  introLink: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 16,
    borderRadius: 999,
    backgroundColor: "rgba(56,189,248,0.08)",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.25)",
  },
  introLinkText: {
    ...typography.buttonSmall,
    color: "#7DD3FC",
  },
});
