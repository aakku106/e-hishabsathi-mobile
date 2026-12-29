import { useTheme } from "@/providers/ThemeProvider";
import { Colors_DashboardPage, getThemedColors } from "@/shared/constants/colors";
import { BorderWidth } from "@/shared/constants/radius";
import { Spacing } from "@/shared/constants/spacing";
import { FontSize } from "@/shared/constants/typography";
import {
  Button,
  HStack,
  Host,
  Image,
  Menu,
  Text,
} from "@expo/ui/swift-ui";
import {
  accessibilityLabel as accessibilityLabelModifier,
  background,
  buttonStyle,
  contentShape,
  font,
  foregroundStyle,
  menuIndicator,
  menuStyle,
  padding,
  shapes,
  strokeBorder,
} from "@expo/ui/swift-ui/modifiers";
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
 * iOS dashboard period selector. Uses a SwiftUI `Menu` with a custom compact
 * trigger instead of `Picker` so the whole pill (including its padding and
 * chevron) is tappable, not only the label text.
 */
export default function PeriodDropdown({
  options,
  value,
  onChange,
  accessibilityLabel,
}: PeriodDropdownProps) {
  const { isDark } = useTheme();
  const colors = getThemedColors(Colors_DashboardPage, isDark);
  const selectedOption =
    options.find((option) => option.value === value) ?? options[0];

  if (!selectedOption) return null;

  return (
    <View style={styles.container}>
      <Host
        matchContents
        colorScheme={isDark ? "dark" : "light"}
        seedColor={colors.greenPrimary}
        style={styles.host}>
        <Menu
          label={
            <HStack
              spacing={Spacing.xs}
              alignment="center"
              modifiers={[
                padding({
                  horizontal: Spacing.md,
                  vertical: Spacing.sm,
                }),
                background(colors.surface, shapes.capsule()),
                strokeBorder({
                  content: colors.border,
                  style: { lineWidth: BorderWidth.base },
                  shape: "capsule",
                }),
                contentShape(shapes.capsule()),
              ]}>
              <Text
                modifiers={[
                  font({ size: FontSize.lg, weight: "bold" }),
                  foregroundStyle(colors.textPrimary),
                ]}>
                {selectedOption.label}
              </Text>
              <Image
                systemName="chevron.down"
                size={FontSize.lg}
                color={colors.textPrimary}
              />
            </HStack>
          }
          modifiers={[
            menuStyle("button"),
            buttonStyle("plain"),
            menuIndicator("hidden"),
            accessibilityLabelModifier(
              accessibilityLabel ?? selectedOption.label,
            ),
          ]}>
          {options.map((option) => (
            <Button
              key={option.value}
              onPress={() => onChange(option.value)}>
              <HStack spacing={Spacing.xs} alignment="center">
                <Text>{option.label}</Text>
                {option.value === value ? (
                  <Image
                    systemName="checkmark"
                    size={FontSize.sm}
                    color={colors.greenPrimary}
                  />
                ) : null}
              </HStack>
            </Button>
          ))}
        </Menu>
      </Host>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: "flex-start",
  },
  host: {
    alignSelf: "flex-start",
  },
});
