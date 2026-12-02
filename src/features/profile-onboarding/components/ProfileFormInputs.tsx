import { Mail, Phone, User as UserIcon } from "lucide-react-native";
import React, { useState } from "react";
import { KeyboardTypeOptions, StyleSheet, View } from "react-native";
import { TextInput } from "@/shared/components/typography";
import { typography } from "@/theme/typography";
import { useProfileSetupStore } from "../store/profileSetupStore";

const ACCENT = "#38BDF8";

type IconType = typeof UserIcon;

interface FieldProps {
  Icon: IconType;
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  autoCorrect?: boolean;
}

function Field({
  Icon,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  autoCapitalize,
  autoCorrect,
}: FieldProps) {
  const [focused, setFocused] = useState(false);
  const active = focused || value.length > 0;

  return (
    <View style={[styles.field, focused && styles.fieldFocused]}>
      <View style={[styles.iconChip, active && styles.iconChipActive]}>
        <Icon
          size={15}
          color={active ? ACCENT : "#7B8CA3"}
          strokeWidth={2.1}
        />
      </View>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#5B6B80"
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        autoCorrect={autoCorrect}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[styles.input, { outlineStyle: "none" } as any]}
        selectionColor={ACCENT}
      />
    </View>
  );
}

export function ProfileFormInputs() {
  const { data, updateData } = useProfileSetupStore();

  return (
    <View style={styles.formGroup}>
      <Field
        Icon={UserIcon}
        value={data.fullName}
        onChangeText={(fullName) => updateData({ fullName })}
        placeholder="Full Name"
        autoCapitalize="words"
      />
      <Field
        Icon={Mail}
        value={data.email}
        onChangeText={(email) => updateData({ email })}
        placeholder="Email Address"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Field
        Icon={Phone}
        value={data.phoneNumber}
        onChangeText={(phoneNumber) => updateData({ phoneNumber })}
        placeholder="Contact Number"
        keyboardType="phone-pad"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  formGroup: {
    gap: 10,
    marginBottom: 14,
  },
  field: {
    height: 54,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.12)",
    backgroundColor: "#111A25",
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 12,
    paddingRight: 14,
  },
  fieldFocused: {
    borderColor: "rgba(56, 189, 248, 0.55)",
    backgroundColor: "#122133",
  },
  iconChip: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(148, 163, 184, 0.08)",
    marginRight: 12,
  },
  iconChipActive: {
    backgroundColor: "rgba(56, 189, 248, 0.12)",
  },
  input: {
    ...typography.input,
    fontSize: 14,
    flex: 1,
    color: "#F1F5F9",
    height: "100%",
    paddingVertical: 0,
  },
});
