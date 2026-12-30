import { useEffect, useState } from "react";

import { logger } from "@/shared/utils/logger";
import { useAuthStore } from "@/store/auth.store";

import { GuestImportModal } from "./components/GuestImportModal";
import {
  fetchGuestDataCounts,
  isGuestImportPrompted,
  markGuestImportPrompted,
} from "./data/guestImport.repository";
import {
  isAccountGuestImportSession,
  resolveGuestImportPromptAction,
} from "./utils";

/**
 * First-login automatic guest-import prompt. Mounted once at the root so it
 * can only run for an authenticated account session, never for guests.
 */
export function GuestImportPrompt() {
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isGuest = useAuthStore((state) => state.isGuest);
  const profile = useAuthStore((state) => state.profile);

  if (
    !isHydrated ||
    !isAccountGuestImportSession({
      isAuthenticated,
      isGuest,
      hasProfile: profile !== null,
    }) ||
    !profile
  ) {
    return null;
  }

  return (
    <GuestImportPromptForAccount
      key={profile.accountId}
      accountId={profile.accountId}
    />
  );
}

function GuestImportPromptForAccount({ accountId }: { accountId: string }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const check = async () => {
      try {
        const [prompted, counts] = await Promise.all([
          isGuestImportPrompted(accountId),
          fetchGuestDataCounts(),
        ]);
        if (cancelled) return;

        const action = resolveGuestImportPromptAction(prompted, counts);
        if (action === "mark-prompted") {
          await markGuestImportPrompted(accountId);
          return;
        }
        if (action === "show") {
          setVisible(true);
        }
      } catch (error) {
        logger.warn("Guest import prompt check failed", error);
      }
    };

    void check();
    return () => {
      cancelled = true;
    };
  }, [accountId]);

  if (!visible) return null;
  return (
    <GuestImportModal
      visible
      accountId={accountId}
      onClose={() => setVisible(false)}
    />
  );
}

export default GuestImportPrompt;
