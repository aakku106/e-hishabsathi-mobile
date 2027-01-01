import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, TextInput, TouchableOpacity, View } from "react-native";

import { BorderWidth, Radius } from "@/shared/constants/radius";
import { Spacing } from "@/shared/constants/spacing";
import { FontSize, FontWeight } from "@/shared/constants/typography";

type SearchBarProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  /** Optional page palette overrides; defaults match light surface tokens. */
  backgroundColor?: string;
  borderColor?: string;
  textColor?: string;
  placeholderColor?: string;
  iconColor?: string;
};

/**
 * Shared search input (magnifier + text field + clear button) to pair with
 * `useDebounce` so list queries only rerun once the user pauses typing.
 */
export default function SearchBar({
  value,
  onChangeText,
  placeholder = "Search",
  backgroundColor = "#FFFFFF",
  borderColor = "#E2E8F0",
  textColor = "#0F172A",
  placeholderColor = "#94A3B8",
  iconColor = "#94A3B8",
}: SearchBarProps) {
  return (
    <View
      style={[
        styles.container,
        { backgroundColor, borderColor },
      ]}>
      <MaterialCommunityIcons name="magnify" size={20} color={iconColor} />
      <TextInput
        style={[styles.input, { color: textColor }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={placeholderColor}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        clearButtonMode="never"
        accessibilityLabel={placeholder}
      />
      {value.length > 0 && (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          hitSlop={8}
          onPress={() => onChangeText("")}
          style={styles.clearButton}>
          <MaterialCommunityIcons
            name="close-circle"
            size={18}
            color={iconColor}
          />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    borderWidth: BorderWidth.thin,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.lg,
    minHeight: 46,
  },
  input: {
    flex: 1,
    fontSize: FontSize.md,
    fontWeight: FontWeight.regular,
    paddingVertical: Spacing.sm,
  },
  clearButton: {
    alignItems: "center",
    justifyContent: "center",
  },
});
