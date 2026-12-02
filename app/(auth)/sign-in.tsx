import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Lock, Mail, PlayCircle } from "lucide-react-native";
import { useState } from "react";
import {
  Pressable,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { Text } from "@/shared/components/typography";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  AppleIcon,
  AuthDarkPillInput,
  AuthHeader,
  GoogleIcon,
  SignUpBackground,
} from "@/features/auth";
import { useAppDispatch } from "@/store/hooks";
import { setUser } from "@/store/slices/authSlice";
import { typography } from "@/theme/typography";

export default function SignInRoute() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleBack = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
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
      try {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } catch {}
    });
  };

  const handleForgotPassword = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    router.push("/forgot-password" as any);
  };

  const handleGoogleLogin = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    handleLogin();
  };

  const handleAppleLogin = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    handleLogin();
  };

  const handleCreateAccount = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    router.push("/sign-up" as any);
  };

  const handleViewIntro = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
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
          <View style={styles.titleRow}>
            <Text style={styles.heroTitle}>WELCOME</Text>
          </View>
          <Text style={styles.heroTitle}>BACK</Text>
          <LinearGradient
            colors={["#FED7AA", "#FFEDD5", "rgba(254, 215, 170, 0)"]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.todayUnderline}
          />
        </View>
        <View style={styles.cardContainer}>
          <View style={styles.cardWrapper}>
            <LinearGradient
              colors={["#462D24", "#2E2644", "#1B1D38"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.cardGradient}
            >
              <AuthDarkPillInput
                label="EMAIL"
                value={email}
                onChangeText={setEmail}
                placeholder="alex@reploot.ai"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                rightIcon={<Mail size={19} color="#CBD5E1" />}
              />
              <AuthDarkPillInput
                label="PASSWORD"
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                secureTextEntry
                rightIcon={<Lock size={19} color="#CBD5E1" />}
              />
              <View style={styles.forgotPasswordWrapper}>
                <TouchableOpacity
                  onPress={handleForgotPassword}
                  activeOpacity={0.7}
                  hitSlop={{ top: 12, bottom: 12, left: 16, right: 16 }}
                >
                  <Text style={styles.forgotPasswordText}>
                    Forgot password?
                  </Text>
                </TouchableOpacity>
              </View>
              <View style={styles.createAccountWrapper}>
                <TouchableOpacity
                  onPress={handleLogin}
                  activeOpacity={0.8}
                  style={styles.fullWidth}
                >
                  <LinearGradient
                    colors={["#3568A5", "#4B85C4", "#69A6E3"]}
                    start={{ x: 0, y: 0.5 }}
                    end={{ x: 1, y: 0.5 }}
                    style={styles.createAccountGradient}
                  >
                    <Text style={styles.createAccountText}>SIGN IN</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
              <View style={styles.dividerRow}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>OR</Text>
                <View style={styles.dividerLine} />
              </View>
              <View style={styles.socialButtonWrapper}>
                <TouchableOpacity
                  onPress={handleGoogleLogin}
                  activeOpacity={0.7}
                  style={styles.fullWidth}
                >
                  <View style={styles.socialButtonContainer}>
                    <View style={styles.socialIconBox}>
                      <GoogleIcon size={19} />
                    </View>
                    <Text style={styles.socialButtonText}>
                      Continue with Google
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
              <View style={styles.appleButtonWrapper}>
                <TouchableOpacity
                  onPress={handleAppleLogin}
                  activeOpacity={0.7}
                  style={styles.fullWidth}
                >
                  <View style={styles.socialButtonContainer}>
                    <View style={styles.socialIconBox}>
                      <AppleIcon size={20} color="#FFFFFF" />
                    </View>
                    <Text style={styles.socialButtonText}>
                      Continue with Apple
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </View>
        </View>
        <View style={styles.bottomCtaContainer}>
          <Text style={styles.bottomCtaText}>Don't have an account? </Text>
          <TouchableOpacity
            onPress={handleCreateAccount}
            activeOpacity={0.7}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Text style={styles.loginLink}>Sign Up</Text>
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
  fullWidth: {
    width: "100%",
    height: "100%",
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
  },

  /* Hero Section */
  heroSection: {
    position: "relative",
    marginBottom: 22,
    paddingLeft: 2,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  arrowheadSlot: {
    marginLeft: 12,
    marginBottom: 4,
  },
  heroTitle: {
    ...typography.pageTitleHero,
    color: "#FFFFFF",
  },
  todayUnderline: {
    width: 96,
    height: 4,
    borderRadius: 2,
    marginTop: 6,
    marginLeft: 2,
  },

  /* Card Container */
  cardContainer: {
    position: "relative",
    width: "100%",
  },
  cardWrapper: {
    borderRadius: 32,
    borderWidth: 1.2,
    borderColor: "rgba(255, 255, 255, 0.15)",
    overflow: "hidden",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.45,
    shadowRadius: 20,
    elevation: 8,
  },
  cardGradient: {
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 28,
  },

  /* Form Fields Spacing */
  forgotPasswordWrapper: {
    alignItems: "flex-end",
    marginBottom: 22,
    marginTop: -8,
  },
  forgotPasswordText: {
    color: "#D97706",
    fontSize: 13,
    fontWeight: "500",
  },

  /* Primary Action Button */
  createAccountWrapper: {
    width: "100%",
    height: 52,
    borderRadius: 26,
    overflow: "hidden",
    marginBottom: 22,
  },
  createAccountGradient: {
    width: "100%",
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
  },
  createAccountText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "400",
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },

  /* OR Divider */
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 22,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "rgba(255, 255, 255, 0.14)",
  },
  dividerText: {
    color: "#94A3B8",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.2,
    marginHorizontal: 16,
  },

  /* Social Buttons */
  socialButtonWrapper: {
    width: "100%",
    height: 52,
    marginBottom: 14,
  },
  appleButtonWrapper: {
    width: "100%",
    height: 52,
    marginBottom: 0,
  },
  socialButtonContainer: {
    width: "100%",
    height: 52,
    borderRadius: 26,
    borderWidth: 1.2,
    borderColor: "rgba(255, 255, 255, 0.22)",
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  socialIconBox: {
    marginRight: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  socialButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },

  /* Bottom Account CTA */
  bottomCtaContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 24,
    marginBottom: 12,
  },
  bottomCtaText: {
    color: "#CBD5E1",
    fontSize: 14,
    fontWeight: "400",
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
  loginLink: {
    color: "#10B981",
    fontSize: 14,
    fontWeight: "700",
  },

  /* Press Feedback */
  buttonPressed: {
    opacity: 0.82,
    transform: [{ scale: 0.985 }],
  },
});
