import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect, useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import { useTheme } from "@/providers/ThemeProvider";
import { Colors_SalesPage, getThemedColors } from "@/shared/constants/colors";
import { NAV_TABS } from "@/shared/constants/navigationTabs";
import { BorderWidth, Radius } from "@/shared/constants/radius";
import { tierBoxShadow, withAlpha } from "@/shared/constants/shadows";
import { Spacing } from "@/shared/constants/spacing";
import { FontSize, FontWeight } from "@/shared/constants/typography";
import { useCopy } from "@/shared/i18n";
import { useDeviceTier, type DeviceTier } from "@/shared/utils/deviceTier";
import { formatCurrency } from "@/shared/utils/formatter";

export type SalesSuccessFeedbackData = {
  /** Incrementing id so a second sale replays the animation. */
  id: number;
  total: number;
  paymentType: "cash" | "udharo";
  customer: string | null;
};

type SalesSuccessFeedbackProps = {
  feedback: SalesSuccessFeedbackData | null;
  onDismiss: (id: number) => void;
};

const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);
const ENTER_DURATION = 220;
const HOLD_DURATION = 1300;
const EXIT_DURATION = 180;
const DISMISS_DELAY = ENTER_DURATION + HOLD_DURATION + EXIT_DURATION;

/**
 * Brief, non-blocking confirmation shown over the Sales form after a successful
 * checkout. The parent only mounts content when visual feedback is enabled;
 * `pointerEvents: "none"` keeps the form usable while it is visible.
 */
export function SalesSuccessFeedback({
  feedback,
  onDismiss,
}: SalesSuccessFeedbackProps) {
  const { t } = useCopy();
  const { isDark } = useTheme();
  const tier = useDeviceTier();
  const reduceMotion = useReducedMotion();
  const colors = useMemo(
    () => getThemedColors(Colors_SalesPage, isDark),
    [isDark],
  );
  const isUdharo = feedback?.paymentType === "udharo";
  const accent = isUdharo ? NAV_TABS.udharo.accent : colors.primary;
  const accentDeep = isUdharo ? NAV_TABS.udharo.accentDeep : colors.primaryDeep;
  const styles = useMemo(
    () => createStyles(colors, isDark, tier, accent, accentDeep),
    [accent, accentDeep, colors, isDark, tier],
  );

  const appear = useSharedValue(0);
  const opacity = useSharedValue(0);
  const feedbackId = feedback?.id ?? null;

  useEffect(() => {
    if (feedbackId === null) return;

    appear.set(reduceMotion ? 1 : 0);
    opacity.set(0);

    // Reduced motion keeps the opacity cue but skips translation and scale.
    if (!reduceMotion) {
      appear.set(
        withTiming(1, {
          duration: ENTER_DURATION,
          easing: EASE_OUT,
          reduceMotion: ReduceMotion.Never,
        }),
      );
    }
    opacity.set(
      withSequence(
        withTiming(1, {
          duration: reduceMotion ? 120 : 160,
          easing: EASE_OUT,
          reduceMotion: ReduceMotion.Never,
        }),
        withDelay(
          HOLD_DURATION,
          withTiming(0, {
            duration: EXIT_DURATION,
            easing: EASE_OUT,
            reduceMotion: ReduceMotion.Never,
          }),
          ReduceMotion.Never,
        ),
      ),
    );

    const timer = setTimeout(() => onDismiss(feedbackId), DISMISS_DELAY);
    return () => clearTimeout(timer);
  }, [appear, feedbackId, onDismiss, opacity, reduceMotion]);

  const animatedStyle = useAnimatedStyle(
    () => {
      const progress = appear.get();
      return {
        opacity: opacity.get(),
        transform:
          isUdharo ?
            [{ translateX: reduceMotion ? 0 : (1 - progress) * 28 }]
          : [
              { translateY: reduceMotion ? 0 : (1 - progress) * 12 },
              { scale: reduceMotion ? 1 : 0.94 + progress * 0.06 },
            ],
      };
    },
    [isUdharo, reduceMotion],
  );

  if (!feedback) return null;

  const amount = formatCurrency(feedback.total);
  const title = isUdharo ? t("Udharo sale saved") : t("Sale saved");
  const detail = feedback.customer ? `${feedback.customer} · ${amount}` : amount;

  return (
    <View style={styles.overlay}>
      <Animated.View
        style={[styles.card, animatedStyle]}
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        accessibilityLabel={`${title}, ${detail}`}>
        <View style={styles.iconWrap}>
          <MaterialCommunityIcons
            name={isUdharo ? "account-clock-outline" : "check"}
            size={24}
            color="#FFFFFF"
          />
        </View>
        <View style={styles.textWrap}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.amount} numberOfLines={1}>
            {detail}
          </Text>
        </View>
      </Animated.View>
    </View>
  );
}

function createStyles(
  colors: typeof Colors_SalesPage,
  isDark: boolean,
  tier: DeviceTier,
  accent: string,
  accentDeep: string,
) {
  return StyleSheet.create({
    overlay: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: 30,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: Spacing.xl,
      pointerEvents: "none",
    },
    card: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.md,
      maxWidth: 320,
      paddingVertical: Spacing.md,
      paddingHorizontal: Spacing.lg,
      borderRadius: Radius.xl,
      borderWidth: BorderWidth.thin,
      borderColor: withAlpha(accent, isDark ? 0.35 : 0.22),
      backgroundColor: colors.surface,
      boxShadow: tierBoxShadow(tier, {
        y: 10,
        blur: 24,
        color: accentDeep,
        opacity: 0.22,
      }),
    },
    iconWrap: {
      width: 44,
      height: 44,
      borderRadius: Radius.pill,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: accent,
    },
    textWrap: {
      flexShrink: 1,
      gap: 2,
    },
    title: {
      color: colors.textPrimary,
      fontSize: FontSize.lg,
      fontWeight: FontWeight.bold,
    },
    amount: {
      color: accent,
      fontSize: FontSize.md,
      fontWeight: FontWeight.semibold,
    },
  });
}

export default SalesSuccessFeedback;
