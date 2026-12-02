import { StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Text } from "@/shared/components/typography";
import { useProfileSetupStore } from "../store/profileSetupStore";
import { AgeSlider } from "./AgeSlider";
import { AvatarUploadSection } from "./AvatarUploadSection";
import { GenderSelectionRow } from "./GenderSelectionRow";
import { ProfileFormInputs } from "./ProfileFormInputs";
import { OnboardingButton } from "@/features/onboarding/components/OnboardingButton";
import { typography } from "@/theme/typography";

export function Step1LetsStart() {
  const { data, updateData, nextStep } = useProfileSetupStore();

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.title}>
          LET'S <Text style={styles.titleAccent}>START</Text>
        </Text>
      </View>
      <AvatarUploadSection />
      <ProfileFormInputs />
      <GenderSelectionRow />
      <View style={styles.ageCard}>
        <LinearGradient
          colors={["rgba(56, 189, 248, 0.10)", "rgba(56, 189, 248, 0)"]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 0.6, y: 0.5 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <View style={styles.ageInfo}>
          <Text style={styles.ageTitle} numberOfLines={1}>
            SELECT AGE
          </Text>
          <Text style={styles.ageSubtitle} numberOfLines={1}>
            Years of power
          </Text>
        </View>

        <AgeSlider value={data.age} onChange={(age) => updateData({ age })} />
      </View>
      <OnboardingButton
        text="CONTINUE"
        compact
        onPress={nextStep}
        subtext="BY PROCEEDING YOU AGREE TO OUR TERMS OF FORCE"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    alignSelf: "stretch",
    paddingHorizontal: 20,
    paddingBottom: 24,
    paddingTop: 4,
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
  ageCard: {
    width: "100%",
    height: 78,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(56, 189, 248, 0.22)",
    backgroundColor: "#111A25",
    paddingLeft: 18,
    paddingRight: 6,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    overflow: "hidden",
  },
  ageInfo: {
    width: 96,
    flexShrink: 0,
    justifyContent: "center",
  },
  ageTitle: {
    ...typography.overline,
    color: "#F1F5F9",
  },
  ageSubtitle: {
    ...typography.caption,
    color: "#7DD3FC",
    marginTop: 3,
  },
});
