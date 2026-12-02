import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { Camera, User as UserIcon } from "lucide-react-native";
import { Alert, Image, StyleSheet, TouchableOpacity, View } from "react-native";
import { Text } from "@/shared/components/typography";
import { typography } from "@/theme/typography";
import { useProfileSetupStore } from "../store/profileSetupStore";

const ACCENT = "#38BDF8";

export function AvatarUploadSection() {
  const { data, updateData } = useProfileSetupStore();

  const handlePickAvatar = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          "Permission Required",
          "Please grant camera roll permissions to upload your profile avatar.",
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        updateData({ avatarUri: result.assets[0].uri });
      }
    } catch (e) {
      console.warn("Avatar pick error:", e);
    }
  };

  const hasPhoto = Boolean(data.avatarUri);

  return (
    <View style={styles.avatarSection}>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Upload profile photo"
        activeOpacity={0.85}
        onPress={handlePickAvatar}
      >
        <View style={styles.halo}>
          <LinearGradient
            colors={["#7DD3FC", ACCENT, "#0284C7"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.ring}
          >
            <View style={styles.inner}>
              {hasPhoto ? (
                <Image source={{ uri: data.avatarUri! }} style={styles.image} />
              ) : (
                <LinearGradient
                  colors={["#16263A", "#0E1724"]}
                  start={{ x: 0.5, y: 0 }}
                  end={{ x: 0.5, y: 1 }}
                  style={styles.placeholder}
                >
                  <UserIcon size={34} color="#7DD3FC" strokeWidth={1.7} />
                </LinearGradient>
              )}
            </View>
          </LinearGradient>
        </View>

        <View style={styles.cameraBadge}>
          <LinearGradient
            colors={["#38BDF8", "#0EA5E9", "#0284C7"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.cameraGradient}
          >
            <Camera size={13} color="#FFFFFF" strokeWidth={2.3} />
          </LinearGradient>
        </View>
      </TouchableOpacity>

      <Text style={styles.uploadLabel}>
        {hasPhoto ? "CHANGE PHOTO" : "UPLOAD PHOTO"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatarSection: {
    alignItems: "center",
    marginTop: 2,
    marginBottom: 18,
  },
  halo: {
    width: 104,
    height: 104,
    borderRadius: 52,
    padding: 4,
    backgroundColor: "rgba(56, 189, 248, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(56, 189, 248, 0.18)",
  },
  ring: {
    flex: 1,
    borderRadius: 48,
    padding: 2,
  },
  inner: {
    flex: 1,
    borderRadius: 46,
    overflow: "hidden",
    backgroundColor: "#0E1724",
  },
  placeholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  cameraBadge: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 3,
    borderColor: "#0B111A",
    overflow: "hidden",
  },
  cameraGradient: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  uploadLabel: {
    ...typography.overline,
    color: "#7DD3FC",
    marginTop: 12,
  },
});
