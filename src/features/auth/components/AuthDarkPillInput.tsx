import { Eye, EyeOff } from "lucide-react-native";
import React, { useState } from "react";
import {
  Platform,
  StyleSheet,
  TextInputProps as RNTextInputProps,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";
import { Text, TextInput as RNTextInput } from "@/shared/components/typography";
import { typography } from "@/theme/typography";

export interface AuthDarkPillInputProps extends RNTextInputProps {
  label: string;
  rightIcon?: React.ReactNode;
  containerStyle?: ViewStyle;
}

export const AuthDarkPillInput: React.FC<AuthDarkPillInputProps> = ({
  label,
  rightIcon,
  containerStyle,
  style,
  secureTextEntry,
  onFocus,
  onBlur,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isHidden, setIsHidden] = useState(true);
  // Built-in show/hide toggle only when the caller doesn't manage its own
  // right icon (e.g. the reset-password step has its own eye button).
  const isPassword = Boolean(secureTextEntry) && !rightIcon;

  return (
    <View style={[styles.wrapper, containerStyle]}>
      <Text style={[styles.label, isFocused && styles.labelFocused]}>
        {label}
      </Text>

      <View style={[styles.inputContainer, isFocused && styles.inputFocused]}>
        <RNTextInput
          style={[styles.input, style]}
          placeholderTextColor="#64748B"
          selectionColor="#38BDF8"
          secureTextEntry={isPassword ? isHidden : secureTextEntry}
          onFocus={(e) => {
            setIsFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            onBlur?.(e);
          }}
          {...props}
        />

        {isPassword ? (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={isHidden ? "Show password" : "Hide password"}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            onPress={() => setIsHidden((v) => !v)}
            style={styles.rightIconWrapper}
          >
            {isHidden ? (
              <EyeOff size={19} color="#94A3B8" />
            ) : (
              <Eye size={19} color="#7DD3FC" />
            )}
          </TouchableOpacity>
        ) : rightIcon ? (
          <View style={styles.rightIconWrapper}>{rightIcon}</View>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    marginBottom: 14,
  },
  label: {
    ...typography.formLabel,
    color: "#94A3B8",
    marginBottom: 7,
    marginLeft: 4,
  },
  labelFocused: {
    color: "#7DD3FC",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(12, 14, 26, 0.72)",
    borderRadius: 26,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
    height: 52,
    paddingLeft: 20,
    paddingRight: 16,
  },
  inputFocused: {
    borderColor: "rgba(56, 189, 248, 0.6)",
    backgroundColor: "rgba(14, 22, 38, 0.85)",
  },
  input: {
    ...typography.input,
    flex: 1,
    color: "#F8FAFC",
    height: "100%",
    paddingVertical: 0,
    ...Platform.select({
      web: {
        outlineStyle: "none",
      },
      android: {
        textAlignVertical: "center",
        includeFontPadding: false,
      },
    }),
  },
  rightIconWrapper: {
    marginLeft: 10,
    alignItems: "center",
    justifyContent: "center",
  },
});
