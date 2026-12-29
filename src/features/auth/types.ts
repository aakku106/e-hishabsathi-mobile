export type AccountProfile = {
  accountId: string;
  ownerName: string;
  username: string;
  businessName: string;
  phone: string;
  operatingLocation: string;
  pan: string | null;
};

export type GuestSession = {
  type: "guest";
};

export type AccountSession = {
  type: "account";
  profile: AccountProfile;
};

export type AuthSession = GuestSession | AccountSession;

export type OtpRequestResult = {
  phone: string;
  expiresAt: number;
  resendAvailableAt: number;
  /** Present only in development so the fake flow can show a local hint. */
  devCode?: string;
};

export type VerifyOtpInput = {
  phone: string;
  code: string;
};

export type AuthService = {
  requestOtp: (phone: string) => Promise<OtpRequestResult>;
  verifyOtp: (input: VerifyOtpInput) => Promise<AccountProfile>;
};

export type AuthErrorCode =
  | "INVALID_PHONE"
  | "INVALID_OTP"
  | "OTP_NOT_REQUESTED"
  | "OTP_EXPIRED"
  | "WRONG_OTP"
  | "RESEND_COOLDOWN"
  | "AUTH_COMING_SOON";
