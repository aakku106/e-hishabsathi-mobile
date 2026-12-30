import type { GuestDataCounts } from "./types";

export function hasGuestData(
  counts: GuestDataCounts | null | undefined,
): boolean {
  if (!counts) return false;
  return (
    counts.sales > 0 ||
    counts.purchases > 0 ||
    counts.products > 0 ||
    counts.udharoCustomers > 0 ||
    counts.udharoEntries > 0
  );
}

export type GuestImportPromptAction = "skip" | "mark-prompted" | "show";

export function resolveGuestImportPromptAction(
  prompted: boolean,
  counts: GuestDataCounts,
): GuestImportPromptAction {
  if (prompted) return "skip";
  return hasGuestData(counts) ? "show" : "mark-prompted";
}

export type GuestImportSessionAccess = {
  isAuthenticated: boolean;
  isGuest: boolean;
  hasProfile: boolean;
};

/** Guest import is only available inside an authenticated account session. */
export function isAccountGuestImportSession(
  access: GuestImportSessionAccess,
): boolean {
  return access.isAuthenticated && !access.isGuest && access.hasProfile;
}

export function shouldShowSettingsGuestImport(
  access: GuestImportSessionAccess,
  counts: GuestDataCounts | null | undefined,
): boolean {
  return isAccountGuestImportSession(access) && hasGuestData(counts);
}
