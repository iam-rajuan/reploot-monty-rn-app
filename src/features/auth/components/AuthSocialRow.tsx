import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Text } from "@/shared/components/typography";
import { typography } from "@/theme/typography";
import { AppleIcon } from "./AppleIcon";
import { GoogleIcon } from "./GoogleIcon";

interface AuthSocialRowProps {
  onGoogle: () => void;
  onApple: () => void;
}

/** "OR" divider followed by Google and Apple buttons side by side. */
export function AuthSocialRow({ onGoogle, onApple }: AuthSocialRowProps) {
  return (
    <View>
      <View style={styles.dividerRow}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>OR CONTINUE WITH</Text>
        <View style={styles.dividerLine} />
      </View>

      <View style={styles.row}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Continue with Google"
          activeOpacity={0.75}
          onPress={onGoogle}
          style={styles.flex}
        >
          <View style={styles.button}>
            <GoogleIcon size={18} />
            <Text style={styles.buttonText}>Google</Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Continue with Apple"
          activeOpacity={0.75}
          onPress={onApple}
          style={styles.flex}
        >
          <View style={styles.button}>
            <AppleIcon size={19} color="#FFFFFF" />
            <Text style={styles.buttonText}>Apple</Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
    marginBottom: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "rgba(255, 255, 255, 0.12)",
  },
  dividerText: {
    ...typography.overline,
    color: "#94A3B8",
    marginHorizontal: 12,
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  flex: {
    flex: 1,
  },
  button: {
    height: 50,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.18)",
    backgroundColor: "rgba(255, 255, 255, 0.07)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  buttonText: {
    ...typography.button,
    color: "#FFFFFF",
  },
});
