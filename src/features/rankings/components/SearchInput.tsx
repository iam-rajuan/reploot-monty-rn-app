import { Search, X } from "lucide-react-native";
import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { TextInput } from "@/shared/components/typography";
import { typography } from "@/theme/typography";

export function SearchInput({
  value,
  onChangeText,
}: {
  value: string;
  onChangeText: (value: string) => void;
}) {
  return (
    <View style={styles.searchContainer}>
      <Search size={17} color="#38BDF8" strokeWidth={2.4} style={styles.searchIcon} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        style={styles.searchInput}
        placeholder="Find athlete..."
        placeholderTextColor="#64748B"
        returnKeyType="search"
        autoCorrect={false}
        autoCapitalize="none"
      />
      {value.length > 0 && (
        <Pressable
          onPress={() => onChangeText("")}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
        >
          <View style={styles.clear}>
            <X size={12} color="#CBD5E1" strokeWidth={2.8} />
          </View>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    height: 48,
    paddingHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    backgroundColor: "#111A25",
    borderWidth: 1,
    borderColor: "rgba(56,189,248,0.18)",
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    ...typography.body,
    flex: 1,
    color: "#F8FAFC",
    paddingVertical: 0,
    ...({ outlineStyle: "none" } as any),
  },
  clear: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(148,163,184,0.16)",
  },
});

export default SearchInput;
