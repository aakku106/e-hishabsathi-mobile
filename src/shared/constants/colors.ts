export type PageColors = {
  background: string;
  surface: string;
  surfaceAlt: string;
  primary: string;
  primaryDeep: string;
  primarySoft: string;
  /** Accent for text on page surfaces; lightened for dark surfaces when set. */
  primaryText: string;
  /** Optional dark-surface override for `primaryText`. */
  primaryTextDark?: string;
  onPrimary: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  inputBG: string;
  success: string;
  danger: string;
  dangerSoft: string;
  dangerBorder: string;
  warning: string;
};

export function getThemedColors<T extends PageColors>(colors: T, isDark: boolean): T {
  if (!isDark) return colors;

  return {
    ...colors,
    background: "#000000",
    surface: "#111111",
    surfaceAlt: "#1A1A1A",
    textPrimary: "#FFFFFF",
    textSecondary: "#E5E5E5",
    textMuted: "#A3A3A3",
    border: "#333333",
    inputBG: "#111111",
    primaryText: colors.primaryTextDark ?? colors.primaryText,
    primarySoft: "#1A1A1A",
    dangerSoft: "#2A1315",
    dangerBorder: "#7F1D1D",
  };
}

/**
 * Shared brand green accent for the default header title and floating AI
 * button, matching the login and sales palette. The dark variant is a lighter
 * tint of the same hue so the glass button stays legible on dark surfaces.
 */
export const Colors_Accent = {
  light: "#2F7D68",
  dark: "#4FA88F",
} as const;

/** Icon/text color that stays readable on top of `Colors_Accent`. */
export const Colors_AccentForeground = {
  light: "#FFFFFF",
  dark: "#FFFFFF",
} as const;

export function getAccentColor(isDark: boolean): string {
  return isDark ? Colors_Accent.dark : Colors_Accent.light;
}

export function getAccentForegroundColor(isDark: boolean): string {
  return isDark ? Colors_AccentForeground.dark : Colors_AccentForeground.light;
}

const basePage = {
  surface: "#FFFFFF",
  onPrimary: "#FFFFFF",
  textPrimary: "#0F172A",
  textSecondary: "#475569",
  textMuted: "#94A3B8",
  border: "#E2E8F0",
  inputBG: "#FFFFFF",
  success: "#059669",
  danger: "#DC2626",
  dangerSoft: "#FEF2F2",
  dangerBorder: "#FECACA",
  warning: "#D97706",
} as const;

export const Colors_SalesPage: PageColors = {
  ...basePage,
  background: "#F4F8F5",
  surfaceAlt: "#EAF4EF",
  primary: "#2F7D68",
  primaryDeep: "#215A4A",
  primarySoft: "#DCEFE7",
  primaryText: "#2F7D68",
  primaryTextDark: "#4FA88F",
};

export const Colors_PurchasesPage: PageColors = {
  ...basePage,
  background: "#FFF9F4",
  surfaceAlt: "#FFF0E5",
  primary: "#FF5A00",
  primaryDeep: "#FF4D00",
  primarySoft: "#FFE0CC",
  primaryText: "#FF5A00",
};

export const Colors_UdharoPage: PageColors = {
  ...basePage,
  background: "#FDF5F6",
  surfaceAlt: "#FDE8EC",
  primary: "#F43F5E",
  primaryDeep: "#BE123C",
  primarySoft: "#FECDD3",
  primaryText: "#F43F5E",
};

export const Colors_DashboardPage: PageColors & {
  greenPrimary: string;
  redPrimary: string;
  heroTop: string;
  heroBottom: string;
} = {
  ...basePage,
  background: "#F4F8F5",
  surfaceAlt: "#EAF4EF",
  primary: "#2F7D68",
  primaryDeep: "#215A4A",
  primarySoft: "#DCEFE7",
  primaryText: "#2F7D68",
  primaryTextDark: "#4FA88F",
  greenPrimary: "#2F7D68",
  redPrimary: "#DC2626",
  heroTop: "#215A4A",
  heroBottom: "#3D806C",
};

export const Colors_SettingsPage: PageColors = {
  ...basePage,
  background: "#F5F8FD",
  surfaceAlt: "#E9F0FB",
  primary: "#3B82F6",
  primaryDeep: "#1D4ED8",
  primarySoft: "#DBEAFE",
  primaryText: "#3B82F6",
};

export const Colors_AiPage: PageColors = {
  ...basePage,
  background: "#FAF6FD",
  surfaceAlt: "#F3E8FF",
  primary: "#A855F7",
  primaryDeep: "#7E22CE",
  primarySoft: "#EDE9FE",
  primaryText: "#A855F7",
};

export const Colors_InventoryPage: PageColors = {
  ...basePage,
  background: "#F3F9FD",
  surfaceAlt: "#E0F2FE",
  primary: "#0EA5E9",
  primaryDeep: "#0369A1",
  primarySoft: "#BAE6FD",
  primaryText: "#0EA5E9",
};

export const Colors_TaxPage: PageColors = {
  ...basePage,
  background: "#F5F5FD",
  surfaceAlt: "#E9E9FB",
  primary: "#6366F1",
  primaryDeep: "#4338CA",
  primarySoft: "#E0E7FF",
  primaryText: "#6366F1",
};

export const Colors_NavBar = {
  selected: {
    sales: "#2F7D68",
    stock: "#B45309",
    udharo: "#E11D48",
    dashBoard: "#2F7D68",
    settings: "#1D4ED8",
  },
  barBackground: "#FFFFFF",
  barBorder: "rgba(15, 23, 42, 0.08)",
  inactive: "#94A3B8",
} as const;

export const Colors_LoginPage = {
  background: "#F4F8F5",
  surface: "#FFFFFF",
  surfaceAlt: "#EAF4EF",
  textPrimary: "#102A22",
  textSecondary: "#3C5A50",
  textMuted: "#5F7A70",
  border: "#D7E6DF",
  primary: "#2F7D68",
  primaryDeep: "#215A4A",
  primarySoft: "#DCEFE7",
  onPrimary: "#FFFFFF",
  danger: "#DC2626",
  heroTop: "#215A4A",
  heroBottom: "#3D806C",
} as const;
