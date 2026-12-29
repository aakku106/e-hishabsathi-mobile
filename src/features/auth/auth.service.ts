import { ENV } from "@/config/env";

import type {
  AccountProfile,
  AuthErrorCode,
  AuthService,
  OtpRequestResult,
} from "./types";
import { otpSchema, phoneSchema } from "./validation";

export const DEV_OTP_CODE = "123456";
export const OTP_TTL_MS = 5 * 60 * 1000;
export const OTP_RESEND_COOLDOWN_MS = 30 * 1000;

type AuthErrorOptions = {
  retryAfterSeconds?: number;
};

export class AuthError extends Error {
  readonly code: AuthErrorCode;
  readonly retryAfterSeconds?: number;

  constructor(
    code: AuthErrorCode,
    message: string,
    options: AuthErrorOptions = {},
  ) {
    super(message);
    this.name = "AuthError";
    this.code = code;
    this.retryAfterSeconds = options.retryAfterSeconds;
  }
}

export function isAuthError(error: unknown): error is AuthError {
  return (
    error instanceof AuthError ||
    (typeof error === "object" &&
      error !== null &&
      "code" in error &&
      typeof (error as { code?: unknown }).code === "string" &&
      "name" in error &&
      (error as { name?: unknown }).name === "AuthError")
  );
}

export type DevFakeAuthServiceOptions = {
  now?: () => number;
  otpTtlMs?: number;
  resendCooldownMs?: number;
  code?: string;
};

type DevChallenge = {
  phone: string;
  code: string;
  expiresAt: number;
  resendAvailableAt: number;
};

function invalidPhoneError(): AuthError {
  return new AuthError("INVALID_PHONE", "Enter a valid 10-digit mobile number");
}

function buildDevProfile(phone: string): AccountProfile {
  const suffix = phone.slice(-4);
  return {
    accountId: `dev-account-${phone}`,
    ownerName: `Demo Owner ${suffix}`,
    username: `demo${suffix}`,
    businessName: `Demo Store ${suffix}`,
    phone,
    operatingLocation: "Kathmandu, Nepal",
    pan: "123456789",
  };
}

export function createDevFakeAuthService(
  options: DevFakeAuthServiceOptions = {},
): AuthService {
  const now = options.now ?? (() => Date.now());
  const otpTtlMs = options.otpTtlMs ?? OTP_TTL_MS;
  const resendCooldownMs =
    options.resendCooldownMs ?? OTP_RESEND_COOLDOWN_MS;
  const code = options.code ?? DEV_OTP_CODE;
  const challenges = new Map<string, DevChallenge>();

  return {
    async requestOtp(phoneInput): Promise<OtpRequestResult> {
      const parsedPhone = phoneSchema.safeParse(phoneInput);
      if (!parsedPhone.success) throw invalidPhoneError();

      const phone = parsedPhone.data;
      const requestedAt = now();
      const existing = challenges.get(phone);
      if (existing && requestedAt < existing.resendAvailableAt) {
        const retryAfterSeconds = Math.max(
          1,
          Math.ceil((existing.resendAvailableAt - requestedAt) / 1000),
        );
        throw new AuthError(
          "RESEND_COOLDOWN",
          `Please wait ${retryAfterSeconds}s before requesting a new OTP`,
          { retryAfterSeconds },
        );
      }

      const challenge: DevChallenge = {
        phone,
        code,
        expiresAt: requestedAt + otpTtlMs,
        resendAvailableAt: requestedAt + resendCooldownMs,
      };
      challenges.set(phone, challenge);

      return {
        phone,
        expiresAt: challenge.expiresAt,
        resendAvailableAt: challenge.resendAvailableAt,
        devCode: challenge.code,
      };
    },

    async verifyOtp({ phone: phoneInput, code: codeInput }): Promise<AccountProfile> {
      const parsedPhone = phoneSchema.safeParse(phoneInput);
      if (!parsedPhone.success) throw invalidPhoneError();

      const parsedCode = otpSchema.safeParse(codeInput);
      if (!parsedCode.success) {
        throw new AuthError(
          "INVALID_OTP",
          parsedCode.error.issues[0]?.message ?? "Enter the 6-digit OTP",
        );
      }

      const phone = parsedPhone.data;
      const challenge = challenges.get(phone);
      if (!challenge) {
        throw new AuthError(
          "OTP_NOT_REQUESTED",
          "Request an OTP before signing in",
        );
      }
      if (now() >= challenge.expiresAt) {
        throw new AuthError(
          "OTP_EXPIRED",
          "This OTP has expired. Request a new one.",
        );
      }
      if (parsedCode.data !== challenge.code) {
        throw new AuthError(
          "WRONG_OTP",
          "Incorrect OTP. Please check the code and try again.",
        );
      }

      challenges.delete(phone);
      return buildDevProfile(phone);
    },
  };
}

export const unavailableAuthService: AuthService = {
  async requestOtp() {
    throw new AuthError("AUTH_COMING_SOON", "Coming soon");
  },
  async verifyOtp() {
    throw new AuthError("AUTH_COMING_SOON", "Coming soon");
  },
};

export function createAuthService(
  isDev: boolean,
  options: DevFakeAuthServiceOptions = {},
): AuthService {
  return isDev ?
      createDevFakeAuthService(options)
    : unavailableAuthService;
}

export const authService = createAuthService(ENV.isDev);
