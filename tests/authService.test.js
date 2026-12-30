import { expect, mock, test } from "bun:test";

globalThis.__DEV__ = false;

mock.module("expo-constants", () => ({
  default: { expoConfig: { name: "E-HishabSathi", version: "test" } },
}));

const auth = await import("../src/features/auth/auth.service.ts");
const validation = await import("../src/features/auth/validation.ts");

function createClock(start = 1_700_000_000_000) {
  let current = start;
  return {
    now: () => current,
    advance: (ms) => {
      current += ms;
    },
  };
}

async function expectAuthError(promise, code) {
  let caught = null;
  try {
    await promise;
  } catch (error) {
    caught = error;
  }
  expect(caught).not.toBeNull();
  expect(auth.isAuthError(caught)).toBe(true);
  expect(caught.code).toBe(code);
  return caught;
}

test("Zod validation normalizes phones and validates OTP format", () => {
  const local = validation.phoneSchema.safeParse(" 98000 00000 ");
  expect(local.success).toBe(true);
  expect(local.data).toBe("9800000000");

  const prefixed = validation.phoneSchema.safeParse("+977 98000-00000");
  expect(prefixed.success).toBe(true);
  expect(prefixed.data).toBe("9800000000");

  const zeroPrefixed = validation.phoneSchema.safeParse("009779800000000");
  expect(zeroPrefixed.success).toBe(true);
  expect(zeroPrefixed.data).toBe("9800000000");

  expect(validation.phoneSchema.safeParse("12345").success).toBe(false);
  expect(validation.phoneSchema.safeParse("980000000").success).toBe(false);
  expect(validation.phoneSchema.safeParse("97000000").success).toBe(false);

  expect(validation.otpSchema.safeParse("123456").success).toBe(true);
  expect(validation.otpSchema.safeParse("12345").success).toBe(false);
  expect(validation.otpSchema.safeParse("12ab56").success).toBe(false);
});

test("dev fake rejects invalid phone, unknown, wrong, and malformed OTPs with typed errors", async () => {
  const clock = createClock();
  const service = auth.createDevFakeAuthService({ now: clock.now });

  await expectAuthError(service.requestOtp("12345"), "INVALID_PHONE");
  await expectAuthError(
    service.verifyOtp({ phone: "12345", code: auth.DEV_OTP_CODE }),
    "INVALID_PHONE",
  );

  await expectAuthError(
    service.verifyOtp({ phone: "9800000000", code: auth.DEV_OTP_CODE }),
    "OTP_NOT_REQUESTED",
  );

  const requested = await service.requestOtp("+977 9800000000");
  expect(requested.phone).toBe("9800000000");
  expect(requested.devCode).toBe(auth.DEV_OTP_CODE);

  await expectAuthError(
    service.verifyOtp({ phone: "9800000000", code: "12" }),
    "INVALID_OTP",
  );
  await expectAuthError(
    service.verifyOtp({ phone: "9800000000", code: "000000" }),
    "WRONG_OTP",
  );

  const profile = await service.verifyOtp({
    phone: "9800000000",
    code: auth.DEV_OTP_CODE,
  });
  expect(profile).toMatchObject({
    phone: "9800000000",
    operatingLocation: "Kathmandu, Nepal",
  });
  expect(profile.accountId).not.toBe("guest");
  expect(profile.accountId.length).toBeGreaterThan(0);

  // A verified OTP is consumed.
  await expectAuthError(
    service.verifyOtp({ phone: "9800000000", code: auth.DEV_OTP_CODE }),
    "OTP_NOT_REQUESTED",
  );
});

test("dev fake returns a deterministic profile per phone", async () => {
  const verifyProfile = async (phone) => {
    const clock = createClock();
    const service = auth.createDevFakeAuthService({ now: clock.now });
    await service.requestOtp(phone);
    return service.verifyOtp({ phone, code: auth.DEV_OTP_CODE });
  };

  const first = await verifyProfile("9811111111");
  const second = await verifyProfile("9811111111");
  const other = await verifyProfile("9822222222");

  expect(first).toEqual(second);
  expect(other.accountId).not.toBe(first.accountId);
  expect(first).toMatchObject({
    accountId: "dev-account-9811111111",
    ownerName: "Demo Owner 1111",
    username: "demo1111",
    businessName: "Demo Store 1111",
    phone: "9811111111",
    operatingLocation: "Kathmandu, Nepal",
    pan: "123456789",
  });
});

test("dev fake enforces OTP expiry and resend cooldown", async () => {
  const clock = createClock();
  const service = auth.createDevFakeAuthService({ now: clock.now });
  const phone = "9800000000";

  const first = await service.requestOtp(phone);
  expect(first.expiresAt).toBe(clock.now() + auth.OTP_TTL_MS);
  expect(first.resendAvailableAt).toBe(
    clock.now() + auth.OTP_RESEND_COOLDOWN_MS,
  );

  clock.advance(5_000);
  const cooldownError = await expectAuthError(
    service.requestOtp(phone),
    "RESEND_COOLDOWN",
  );
  expect(cooldownError.retryAfterSeconds).toBe(25);

  clock.advance(25_000);
  const resent = await service.requestOtp(phone);
  expect(resent.resendAvailableAt).toBe(
    clock.now() + auth.OTP_RESEND_COOLDOWN_MS,
  );

  clock.advance(auth.OTP_TTL_MS);
  await expectAuthError(
    service.verifyOtp({ phone, code: auth.DEV_OTP_CODE }),
    "OTP_EXPIRED",
  );
});

test("production factory rejects fake OTP requests and verification with Coming soon", async () => {
  const production = auth.createAuthService(false);

  const requestError = await expectAuthError(
    production.requestOtp("9800000000"),
    "AUTH_COMING_SOON",
  );
  expect(requestError.message).toBe("Coming soon");

  const verifyError = await expectAuthError(
    production.verifyOtp({
      phone: "9800000000",
      code: auth.DEV_OTP_CODE,
    }),
    "AUTH_COMING_SOON",
  );
  expect(verifyError.message).toBe("Coming soon");

  await expectAuthError(
    auth.unavailableAuthService.requestOtp("9800000000"),
    "AUTH_COMING_SOON",
  );
  await expectAuthError(
    auth.unavailableAuthService.verifyOtp({
      phone: "9800000000",
      code: auth.DEV_OTP_CODE,
    }),
    "AUTH_COMING_SOON",
  );
});

test("dev factory wires the fake service when enabled", async () => {
  const clock = createClock();
  const service = auth.createAuthService(true, { now: clock.now });
  const requested = await service.requestOtp("9800000000");
  expect(requested.devCode).toBe(auth.DEV_OTP_CODE);
});
