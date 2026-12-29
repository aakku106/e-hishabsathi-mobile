import { z } from "zod";

import type { AuthSession } from "./types";

const NEPAL_MOBILE_REGEX = /^9[6-8]\d{8}$/;

/** Accepts local 10-digit numbers as well as +977 / 00977 prefixes. */
export function normalizePhone(value: string): string {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("00977")) {
    digits = digits.slice(5);
  } else if (digits.startsWith("977") && digits.length === 13) {
    digits = digits.slice(3);
  }
  return digits;
}

export const phoneSchema = z
  .string()
  .trim()
  .transform(normalizePhone)
  .refine((value) => NEPAL_MOBILE_REGEX.test(value), {
    message: "Enter a valid 10-digit mobile number",
  });

export const otpSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, "Enter the 6-digit OTP");

export const requestOtpSchema = z.object({
  phone: phoneSchema,
});

export const verifyOtpSchema = z.object({
  phone: phoneSchema,
  code: otpSchema,
});

const requiredProfileText = z.string().trim().min(1);

export const accountProfileSchema = z.object({
  accountId: z
    .string()
    .trim()
    .min(1)
    .refine((value) => value !== "guest", {
      message: "Account id cannot be the guest owner id",
    }),
  ownerName: requiredProfileText,
  username: requiredProfileText,
  businessName: requiredProfileText,
  phone: requiredProfileText,
  operatingLocation: requiredProfileText,
  pan: z.string().trim().min(1).nullable().default(null),
});

export const authSessionSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("guest") }),
  z.object({
    type: z.literal("account"),
    profile: accountProfileSchema,
  }),
]);

export function parseStoredAuthSession(raw: string | null): AuthSession | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    const result = authSessionSchema.safeParse(parsed);
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}
