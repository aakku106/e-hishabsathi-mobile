import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { APP } from "@/config/app";
import { ENV } from "@/config/env";
import { Colors_LoginPage } from "@/shared/constants/colors";
import { BorderWidth, Radius } from "@/shared/constants/radius";
import { boxShadow } from "@/shared/constants/shadows";
import { Spacing } from "@/shared/constants/spacing";
import { FontSize, FontWeight } from "@/shared/constants/typography";
import {
  hapticError,
  hapticSelection,
  hapticSuccess,
} from "@/shared/utils/haptics";
import { logger } from "@/shared/utils/logger";

import { authService, isAuthError } from "./auth.service";
import { signInAsGuest, signInWithAccount } from "./session";
import type { OtpRequestResult } from "./types";
import { otpSchema, phoneSchema } from "./validation";

const colors = Colors_LoginPage;
const ACCOUNT_LOGIN_AVAILABLE = ENV.isDev;
const REGISTRATION_URL = "https://sathi.adarashagaihre.com.np";
const brandLogo = require("@/assets/images/e-hishab-sathi-logo.png");

type ActiveAction = "guest" | "request" | "verify" | null;
type LoginStep = "phone" | "otp";

function authErrorMessage(error: unknown): string {
  if (!isAuthError(error)) return "Something went wrong. Please try again.";
  switch (error.code) {
    case "INVALID_PHONE":
      return "Enter a valid 10-digit mobile number.";
    case "INVALID_OTP":
      return "Enter the 6-digit OTP.";
    case "OTP_NOT_REQUESTED":
      return "Request an OTP before signing in.";
    case "OTP_EXPIRED":
      return "This OTP has expired. Request a new one.";
    case "WRONG_OTP":
      return "Incorrect OTP. Please check the code and try again.";
    case "RESEND_COOLDOWN":
      return "Please wait before requesting a new OTP.";
    case "AUTH_COMING_SOON":
      return "Coming soon";
  }
}

export default function LoginScreen() {
  const router = useRouter();
  const [step, setStep] = useState<LoginStep>("phone");
  const [phone, setPhone] = useState("");
  const [normalizedPhone, setNormalizedPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [devCode, setDevCode] = useState<string | null>(null);
  const [resendAt, setResendAt] = useState(0);
  const [clockNow, setClockNow] = useState(() => Date.now());
  const [error, setError] = useState<string | null>(null);
  const [registerError, setRegisterError] = useState<string | null>(null);
  const [activeAction, setActiveAction] = useState<ActiveAction>(null);
  const isBusy = activeAction !== null;
  const resendSeconds =
    step === "otp" && resendAt > 0 ?
      Math.max(0, Math.ceil((resendAt - clockNow) / 1000))
    : 0;

  useEffect(() => {
    if (step !== "otp" || resendAt <= 0) return;
    const timer = setInterval(() => setClockNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [resendAt, step]);

  const handleRegister = async () => {
    if (isBusy) return;
    hapticSelection();
    setRegisterError(null);
    try {
      await Linking.openURL(REGISTRATION_URL);
    } catch (cause) {
      logger.error("Failed to open the registration page", cause);
      hapticError();
      setRegisterError(
        "Could not open the registration page. Please try again.",
      );
    }
  };

  const handleGuest = async () => {
    if (isBusy) return;
    hapticSelection();
    setError(null);
    setActiveAction("guest");
    try {
      await signInAsGuest();
    } catch (cause) {
      logger.error("Failed to persist the guest session", cause);
      hapticError();
      setError("Could not start a guest session. Please try again.");
      return;
    } finally {
      setActiveAction(null);
    }

    router.replace("/(tabs)/04-dashboard");
  };

  const handleRequestOtp = async () => {
    if (isBusy) return;
    const parsedPhone = phoneSchema.safeParse(phone);
    setError(null);
    if (!parsedPhone.success) {
      hapticError();
      setError(
        parsedPhone.error.issues[0]?.message ??
          "Enter a valid 10-digit mobile number.",
      );
      return;
    }

    setActiveAction("request");
    let result: OtpRequestResult;
    try {
      result = await authService.requestOtp(parsedPhone.data);
    } catch (cause) {
      hapticError();
      if (isAuthError(cause) && cause.code === "RESEND_COOLDOWN") {
        const retryAfter = cause.retryAfterSeconds ?? 30;
        const now = Date.now();
        setClockNow(now);
        setResendAt(now + retryAfter * 1000);
      }
      setError(authErrorMessage(cause));
      return;
    } finally {
      setActiveAction(null);
    }

    setPhone(result.phone);
    setNormalizedPhone(result.phone);
    setOtp("");
    setDevCode(result.devCode ?? null);
    setClockNow(Date.now());
    setResendAt(result.resendAvailableAt);
    setStep("otp");
    hapticSuccess();
  };

  const handleVerifyOtp = async () => {
    if (isBusy) return;
    const parsedOtp = otpSchema.safeParse(otp);
    setError(null);
    if (!parsedOtp.success) {
      hapticError();
      setError(parsedOtp.error.issues[0]?.message ?? "Enter the 6-digit OTP.");
      return;
    }

    setActiveAction("verify");
    try {
      const profile = await authService.verifyOtp({
        phone: normalizedPhone || phone,
        code: parsedOtp.data,
      });
      await signInWithAccount(profile);
    } catch (cause) {
      hapticError();
      if (isAuthError(cause)) {
        setError(authErrorMessage(cause));
      } else {
        logger.error("Failed to persist the account session", cause);
        setError("Could not save your sign-in. Please try again.");
      }
      return;
    } finally {
      setActiveAction(null);
    }

    hapticSuccess();
    router.replace("/(tabs)/04-dashboard");
  };

  const handleChangePhone = () => {
    if (isBusy) return;
    hapticSelection();
    setStep("phone");
    setOtp("");
    setDevCode(null);
    setResendAt(0);
    setError(null);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <LinearGradient
            colors={[colors.heroTop, colors.heroBottom]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.hero}
          >
            <View style={styles.logoBadge}>
              <Image
                accessibilityIgnoresInvertColors
                accessible={false}
                resizeMode="contain"
                source={brandLogo}
                style={styles.logoImage}
              />
            </View>
            <Text style={styles.appName}>{APP.name}</Text>
            <Text style={styles.tagline}>
              Your khata, sales and udharo — all in one place.
            </Text>
          </LinearGradient>

          <View style={styles.formCard}>
            <View style={styles.header}>
              <Text style={styles.title}>Welcome</Text>
              <Text style={styles.subtitle}>
                Sign in with your phone or continue as guest
              </Text>
            </View>

            {ACCOUNT_LOGIN_AVAILABLE ?
              step === "phone" ?
                <View style={styles.accountSection}>
                  <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Login with phone</Text>
                    <Text style={styles.sectionHint}>
                      We&apos;ll send a one-time code to verify your number.
                    </Text>
                  </View>

                  <AuthInput
                    icon="phone-outline"
                    label="Phone number"
                    placeholder="98XXXXXXXX"
                    value={phone}
                    editable={!isBusy}
                    keyboardType="phone-pad"
                    autoComplete="tel"
                    textContentType="telephoneNumber"
                    onChangeText={(value) => {
                      setPhone(value);
                      if (error) setError(null);
                    }}
                    onSubmitEditing={handleRequestOtp}
                  />

                  {!!error && (
                    <Text accessibilityRole="alert" style={styles.errorText}>
                      {error}
                    </Text>
                  )}

                  <TouchableOpacity
                    activeOpacity={0.85}
                    accessibilityRole="button"
                    disabled={isBusy}
                    onPress={handleRequestOtp}
                    style={[
                      styles.accountButton,
                      isBusy && styles.submitDisabled,
                    ]}>
                    {activeAction === "request" ?
                      <ActivityIndicator color={colors.primary} />
                    : <Text style={styles.accountButtonText}>Send OTP</Text>}
                  </TouchableOpacity>
                </View>
              : <View style={styles.accountSection}>
                  <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Enter OTP</Text>
                    <Text style={styles.sectionHint}>
                      We sent a 6-digit code to {normalizedPhone}.
                    </Text>
                  </View>

                  {!!devCode && (
                    <View style={styles.devHint}>
                      <MaterialCommunityIcons
                        name="information-outline"
                        size={18}
                        color={colors.primary}
                      />
                      <Text style={styles.devHintText}>
                        Dev OTP: {devCode}
                      </Text>
                    </View>
                  )}

                  <AuthInput
                    icon="shield-key-outline"
                    label="OTP"
                    placeholder="6-digit code"
                    value={otp}
                    editable={!isBusy}
                    keyboardType="number-pad"
                    maxLength={6}
                    autoComplete="sms-otp"
                    textContentType="oneTimeCode"
                    onChangeText={(value) => {
                      setOtp(value.replace(/\D/g, "").slice(0, 6));
                      if (error) setError(null);
                    }}
                    onSubmitEditing={handleVerifyOtp}
                  />

                  {!!error && (
                    <Text accessibilityRole="alert" style={styles.errorText}>
                      {error}
                    </Text>
                  )}

                  <TouchableOpacity
                    activeOpacity={0.85}
                    accessibilityRole="button"
                    disabled={isBusy}
                    onPress={handleVerifyOtp}
                    style={[
                      styles.accountButton,
                      styles.verifyButton,
                      isBusy && styles.submitDisabled,
                    ]}>
                    {activeAction === "verify" ?
                      <ActivityIndicator color={colors.onPrimary} />
                    : <Text
                        style={[
                          styles.accountButtonText,
                          styles.verifyButtonText,
                        ]}>
                        Verify &amp; sign in
                      </Text>
                    }
                  </TouchableOpacity>

                  <View style={styles.otpActions}>
                    <TouchableOpacity
                      activeOpacity={0.7}
                      disabled={isBusy}
                      onPress={handleChangePhone}>
                      <Text style={styles.linkText}>Change number</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      activeOpacity={0.7}
                      disabled={isBusy || resendSeconds > 0}
                      onPress={handleRequestOtp}>
                      <Text
                        style={[
                          styles.linkText,
                          (isBusy || resendSeconds > 0) &&
                            styles.linkTextDisabled,
                        ]}>
                        {activeAction === "request" ? "Sending OTP..."
                        : resendSeconds > 0 ? `Resend OTP in ${resendSeconds}s`
                        : "Resend OTP"}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
            : <View style={styles.comingSoonCard}>
                <View style={styles.comingSoonIcon}>
                  <MaterialCommunityIcons
                    name="phone-lock"
                    size={22}
                    color={colors.primary}
                  />
                </View>
                <View style={styles.comingSoonTextWrap}>
                  <Text style={styles.sectionTitle}>Login with phone</Text>
                  <Text style={styles.comingSoonText}>Coming soon</Text>
                </View>
              </View>
            }

            <View style={styles.orRow}>
              <View style={styles.orLine} />
              <Text style={styles.orText}>OR</Text>
              <View style={styles.orLine} />
            </View>

            <TouchableOpacity
              activeOpacity={0.8}
              accessibilityRole="link"
              accessibilityLabel="New here? Create your account"
              disabled={isBusy}
              onPress={handleRegister}>
              <Text style={styles.registerRow}>
                <Text style={styles.registerMuted}>New here? </Text>
                <Text style={styles.registerAction}>Create your account</Text>
              </Text>
            </TouchableOpacity>
            {!!registerError && (
              <Text accessibilityRole="alert" style={styles.registerError}>
                {registerError}
              </Text>
            )}

            <View style={styles.guestDivider} />

            <TouchableOpacity
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="Continue as guest"
              disabled={isBusy}
              onPress={handleGuest}
              style={[styles.guestButton, isBusy && styles.submitDisabled]}>
              {activeAction === "guest" ?
                <ActivityIndicator color={colors.primary} />
              : <>
                  <MaterialCommunityIcons
                    name="account-outline"
                    size={20}
                    color={colors.primary}
                  />
                  <Text style={styles.guestText}>Continue as guest</Text>
                </>
              }
            </TouchableOpacity>
            <Text style={styles.guestHint}>
              Try the app without an account.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

type AuthInputProps = TextInputProps & {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  label: string;
};

function AuthInput({ icon, label, ...inputProps }: AuthInputProps) {
  return (
    <View style={styles.inputBlock}>
      <Text style={styles.inputLabel}>{label}</Text>
      <View style={styles.inputContainer}>
        <View style={styles.inputIcon}>
          <MaterialCommunityIcons
            name={icon}
            size={22}
            color={colors.primary}
          />
        </View>
        <TextInput
          {...inputProps}
          style={styles.inputText}
          placeholderTextColor={colors.textMuted}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingBottom: Spacing["4xl"],
  },
  hero: {
    alignItems: "center",
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
    paddingTop: 54,
    paddingBottom: 116,
    paddingHorizontal: Spacing.xl,
    borderRadius: 32,
    boxShadow: boxShadow({
      y: 12,
      blur: 20,
      color: colors.heroBottom,
      opacity: 0.24,
    }),
  },
  logoBadge: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.xl,
  },
  logoImage: {
    width: 68,
    height: 60,
  },
  appName: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: FontWeight.bold,
    letterSpacing: 0.5,
    textAlign: "center",
  },
  tagline: {
    color: "rgba(255,255,255,0.85)",
    fontSize: FontSize.lg,
    fontWeight: FontWeight.regular,
    lineHeight: 20,
    textAlign: "center",
    marginTop: Spacing.xs,
  },
  formCard: {
    backgroundColor: colors.surface,
    marginTop: -Spacing["4xl"],
    marginHorizontal: Spacing.xl,
    borderRadius: Radius.xl,
    borderWidth: BorderWidth.thin,
    borderColor: colors.border,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing["2xl"],
    paddingBottom: Spacing.xl,
    boxShadow: boxShadow({ y: 12, blur: 24, color: "#0F172A", opacity: 0.08 }),
  },
  header: {
    gap: Spacing.xs,
    marginBottom: Spacing["2xl"],
  },
  title: {
    color: colors.textPrimary,
    fontSize: 22,
    fontWeight: FontWeight.bold,
    lineHeight: 28,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: FontSize.md,
    fontWeight: FontWeight.regular,
    lineHeight: 20,
  },
  orRow: {
    marginTop: Spacing["2xl"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.md,
  },
  orLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  orText: {
    color: colors.textMuted,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    letterSpacing: 1,
  },
  accountSection: {
    gap: Spacing.lg,
  },
  sectionHeader: {
    gap: Spacing.xs,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
  },
  sectionHint: {
    color: colors.textMuted,
    fontSize: FontSize.sm,
    lineHeight: 18,
  },
  inputBlock: {
    gap: Spacing.sm,
  },
  inputLabel: {
    color: colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    lineHeight: 20,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: Radius.md,
    borderWidth: BorderWidth.thin,
    borderColor: colors.border,
    paddingHorizontal: Spacing.md,
    minHeight: 64,
    backgroundColor: colors.surface,
  },
  inputIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  inputText: {
    flex: 1,
    fontSize: FontSize.lg,
    color: colors.textPrimary,
    padding: 0,
  },
  errorText: {
    color: colors.danger,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
  accountButton: {
    minHeight: 54,
    borderRadius: Radius.lg,
    borderWidth: BorderWidth.thin,
    borderColor: colors.primarySoft,
    backgroundColor: colors.surfaceAlt,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.lg,
  },
  accountButtonText: {
    color: colors.primary,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
  },
  verifyButton: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  verifyButtonText: {
    color: colors.onPrimary,
  },
  devHint: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    borderRadius: Radius.md,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  devHintText: {
    color: colors.primaryDeep,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
  otpActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: Spacing.md,
  },
  linkText: {
    color: colors.primary,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  linkTextDisabled: {
    color: colors.textMuted,
  },
  comingSoonCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: BorderWidth.thin,
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
    padding: Spacing.lg,
  },
  comingSoonIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primarySoft,
  },
  comingSoonTextWrap: {
    flex: 1,
    gap: 2,
  },
  comingSoonText: {
    color: colors.textMuted,
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
  },
  registerRow: {
    marginTop: Spacing.lg,
    textAlign: "center",
    fontSize: FontSize.md,
    lineHeight: 20,
    color: colors.textMuted,
  },
  registerMuted: {
    color: colors.textMuted,
    fontSize: FontSize.md,
    fontWeight: FontWeight.regular,
  },
  registerAction: {
    color: colors.primary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
  },
  registerError: {
    marginTop: Spacing.sm,
    textAlign: "center",
    color: colors.danger,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
  guestDivider: {
    height: BorderWidth.thin,
    backgroundColor: colors.border,
    marginVertical: Spacing.xl,
  },
  guestButton: {
    minHeight: 56,
    borderRadius: Radius.lg,
    borderWidth: BorderWidth.thin,
    borderColor: colors.primarySoft,
    backgroundColor: colors.surfaceAlt,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
  },
  guestText: {
    color: colors.primary,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
  },
  guestHint: {
    marginTop: Spacing.sm,
    textAlign: "center",
    color: colors.textMuted,
    fontSize: FontSize.sm,
  },
  submitDisabled: {
    opacity: 0.6,
  },
});
