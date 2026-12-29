import { useTheme } from "@/providers/ThemeProvider";
import { Colors_DashboardPage, getThemedColors } from "@/shared/constants/colors";
import { Host, Picker } from "@expo/ui";
import { StyleSheet, View } from "react-native";

export interface PeriodDropdownOption {
  label: string;
  value: string;
}

interface PeriodDropdownProps {
  options: PeriodDropdownOption[];
  value: string;
  onChange: (value: string) => void;
  accessibilityLabel?: string;
}

/**
 * Android/web fallback for the compact dashboard period selector.
 * iOS uses `period-dropdown.ios.tsx` with a SwiftUI `Menu`.
 */
export default function PeriodDropdown({
  options,
  value,
  onChange,
  accessibilityLabel,
}: PeriodDropdownProps) {
  const { isDark } = useTheme();
  const colors = getThemedColors(Colors_DashboardPage, isDark);

  return (
    <View style={styles.container}>
      <Host
        colorScheme={isDark ? "dark" : "light"}
        seedColor={colors.greenPrimary}
        matchContents={
          process.env.EXPO_OS === "android" ? { vertical: true } : false
        }
        style={styles.host}>
        <Picker
          selectedValue={value}
          onValueChange={onChange}
          appearance="menu"
          accessibilityLabel={accessibilityLabel}>
          {options.map((option) => (
            <Picker.Item
              key={option.value}
              label={option.label}
              value={option.value}
            />
          ))}
        </Picker>
      </Host>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: "flex-start",
    minWidth: 140,
  },
  host: {
    alignSelf: "stretch",
  },
});
