import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { CircleAlert, CircleCheck, Mail, User } from "lucide-react-native";
import { useState } from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Text } from "@/shared/components/typography";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  ArrowheadDecoration,
  AuthDarkPillInput,
  AuthHeader,
  AuthPrimaryButton,
  AuthSocialRow,
  SignUpBackground,
} from "@/features/auth";
import { typography } from "@/theme/typography";

const tapLight = () => {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
};

export default function SignUpRoute() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const showMatchHint = confirmPassword.length > 0;
  const passwordsMatch = password === confirmPassword;

  const handleBack = () => {
    tapLight();
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/sign-in" as any);
    }
  };

  const handleCreateAccount = () => {
    router.push("/profile-setup" as any);
    requestAnimationFrame(() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    });
  };

  const handleGoToLogin = () => {
    tapLight();
    router.replace("/sign-in" as any);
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
            <Text style={styles.heroTitle}>JOIN</Text>
            <View style={styles.arrowheadSlot}>
              <ArrowheadDecoration size={38} color="#2DD4BF" />
            </View>
          </View>
          <Text style={styles.heroTitle}>TODAY</Text>
          <LinearGradient
            colors={["#FED7AA", "#FFEDD5", "rgba(254, 215, 170, 0)"]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.heroUnderline}
          />
          <Text style={styles.heroSubtitle}>
            Create your account in under a minute.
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
              label="FULL NAME"
              value={fullName}
              onChangeText={setFullName}
              placeholder="Alex Sterling"
              autoCapitalize="words"
              autoCorrect={false}
              rightIcon={<User size={19} color="#94A3B8" />}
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
            <AuthDarkPillInput
              label="CONFIRM PASSWORD"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="••••••••"
              secureTextEntry
              containerStyle={
                showMatchHint ? styles.confirmFieldWithHint : styles.confirmField
              }
            />

            {showMatchHint ? (
              <View style={styles.matchHint}>
                {passwordsMatch ? (
                  <CircleCheck size={14} color="#10B981" strokeWidth={2.4} />
                ) : (
                  <CircleAlert size={14} color="#FDBA74" strokeWidth={2.4} />
                )}
                <Text
                  style={[
                    styles.matchHintText,
                    { color: passwordsMatch ? "#10B981" : "#FDBA74" },
                  ]}
                >
                  {passwordsMatch ? "Passwords match" : "Passwords don't match"}
                </Text>
              </View>
            ) : null}

            <AuthPrimaryButton
              label="CREATE ACCOUNT"
              onPress={handleCreateAccount}
            />

            <AuthSocialRow onGoogle={tapLight} onApple={tapLight} />
          </LinearGradient>
        </View>

        <View style={styles.bottomCtaContainer}>
          <Text style={styles.bottomCtaText}>Already have an account? </Text>
          <TouchableOpacity
            onPress={handleGoToLogin}
            activeOpacity={0.7}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Text style={styles.linkText}>Login</Text>
          </TouchableOpacity>
        </View>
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
  confirmField: {
    marginBottom: 20,
  },
  confirmFieldWithHint: {
    marginBottom: 8,
  },
  matchHint: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginLeft: 6,
    marginBottom: 16,
  },
  matchHintText: {
    ...typography.caption,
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
});
