import { Host, Picker } from "@expo/ui";
import { useState } from "react";
import {
  Platform,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";

import { useTheme } from "@/providers/ThemeProvider";
import { Colors_SalesPage } from "@/shared/constants/colors";
import { BorderWidth, Radius } from "@/shared/constants/radius";
import { Spacing } from "@/shared/constants/spacing";
import { FontSize, FontWeight } from "@/shared/constants/typography";

export interface DropdownOption {
  label: string;
  value: string | number;
}

interface DropdownProps {
  options: DropdownOption[];
  defaultValue?: DropdownOption;
  placeholder?: string;
  onSelect?: (selected: DropdownOption) => void;
  enabled?: boolean;
  accessibilityLabel?: string;
  /** Native picker tint/seed color. */
  accentColor?: string;
  /** Applied to the surrounding box on platforms with our own chrome. */
  bgColor?: string;
  borderColor?: string;
  containerStyle?: StyleProp<ViewStyle>;
  buttonStyle?: StyleProp<ViewStyle>;
}

/**
 * Single-selection dropdown backed by the universal `@expo/ui` `Picker`
 * (SwiftUI menu picker on iOS, Material exposed dropdown on Android, native
 * `<select>` on web).
 */
export const Dropdown: React.FC<DropdownProps> = ({
  options = [],
  defaultValue,
  placeholder = "Select an option",
  onSelect,
  enabled = true,
  accessibilityLabel,
  accentColor,
  bgColor = Colors_SalesPage.surface,
  borderColor = Colors_SalesPage.border,
  containerStyle,
  buttonStyle,
}) => {
  const { isDark } = useTheme();
  const [selected, setSelected] = useState<DropdownOption | null>(
    defaultValue ?? null,
  );

  const selectedOption =
    options.find((option) => option.value === selected?.value) ??
    selected ??
    options[0] ??
    null;
  // Keep the current selection selectable when the parent's option list no
  // longer includes it, so the displayed label cannot drift from the parent.
  const pickerOptions =
    selectedOption &&
    !options.some((option) => option.value === selectedOption.value) ?
      [selectedOption, ...options]
    : options;

  if (!selectedOption) {
    return (
      <View style={[styles.container, containerStyle]}>
        <Text style={styles.placeholder}>{placeholder}</Text>
      </View>
    );
  }

  const handleValueChange = (value: string | number) => {
    const option = options.find((item) => item.value === value);
    if (!option) return;
    setSelected(option);
    onSelect?.(option);
  };

  return (
    <View style={[styles.container, containerStyle]}>
      <View
        style={[
          Platform.OS === "ios" && styles.iosSurface,
          Platform.OS === "ios" && { backgroundColor: bgColor, borderColor },
          Platform.OS === "ios" && buttonStyle,
        ]}>
        <Host
          colorScheme={isDark ? "dark" : "light"}
          seedColor={accentColor}
          matchContents={Platform.OS === "web" ? false : { vertical: true }}
          style={styles.host}>
          <Picker
            selectedValue={selectedOption.value}
            onValueChange={handleValueChange}
            appearance="menu"
            enabled={enabled}
            accessibilityLabel={accessibilityLabel ?? placeholder}>
            {pickerOptions.map((option) => (
              <Picker.Item
                key={String(option.value)}
                label={option.label}
                value={option.value}
              />
            ))}
          </Picker>
        </Host>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  host: {
    alignSelf: "stretch",
  },
  iosSurface: {
    borderWidth: BorderWidth.base,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    minHeight: 48,
    justifyContent: "center",
  },
  placeholder: {
    color: Colors_SalesPage.textMuted,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.medium,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
});

export default Dropdown;
