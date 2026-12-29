import { queryClient } from "@/lib/queryClient";
import {
  getSetting,
  removeSetting,
  setSetting,
  SETTING_KEYS,
} from "@/database/helpers/settings";
import {
  GUEST_OWNER_ID,
  resetActiveOwnerId,
  setActiveOwnerId,
} from "@/database/ownership";
import { logger } from "@/shared/utils/logger";
import { useAuthStore } from "@/store/auth.store";

import type { AccountProfile, AuthSession } from "./types";
import {
  accountProfileSchema,
  parseStoredAuthSession,
} from "./validation";

export function serializeAuthSession(session: AuthSession): string {
  return JSON.stringify(session);
}

export function ownerIdForSession(session: AuthSession | null): string | null {
  if (!session) return null;
  return session.type === "guest" ? GUEST_OWNER_ID : session.profile.accountId;
}

/**
 * The single in-memory session transition: updates the active owner context,
 * auth state, and React Query cache together.
 */
export function applyLocalSession(session: AuthSession | null): void {
  const previousOwnerId = useAuthStore.getState().ownerId;
  const nextOwnerId = ownerIdForSession(session);

  if (nextOwnerId) {
    setActiveOwnerId(nextOwnerId);
  } else {
    resetActiveOwnerId();
  }
  useAuthStore.getState().setSession(session);

  if (previousOwnerId !== nextOwnerId) {
    // Clear synchronously so an old owner's data can never flash for the new one.
    void queryClient.cancelQueries().catch(() => {});
    queryClient.clear();
  }
}

export async function loadStoredAuthSession(): Promise<AuthSession | null> {
  const [storedRaw, legacyPan, legacyUsername, legacyGuest] =
    await Promise.all([
      getSetting(SETTING_KEYS.authSession),
      getSetting(SETTING_KEYS.legacyAuthPan),
      getSetting(SETTING_KEYS.legacyAuthUsername),
      getSetting(SETTING_KEYS.legacyAuthGuest),
    ]);

  const parsedSession = parseStoredAuthSession(storedRaw);
  let session = parsedSession;
  let migrateLegacyGuest = false;

  if (!session && legacyGuest === "true") {
    session = { type: "guest" };
    migrateLegacyGuest = true;
  }

  const cleanupTasks: Promise<void>[] = [];
  if (migrateLegacyGuest && session) {
    cleanupTasks.push(
      setSetting(SETTING_KEYS.authSession, serializeAuthSession(session)),
    );
  } else if (storedRaw !== null && !parsedSession) {
    cleanupTasks.push(removeSetting(SETTING_KEYS.authSession));
  }

  const legacyValues: [string, string | null][] = [
    [SETTING_KEYS.legacyAuthPan, legacyPan],
    [SETTING_KEYS.legacyAuthUsername, legacyUsername],
    [SETTING_KEYS.legacyAuthGuest, legacyGuest],
  ];
  for (const [key, value] of legacyValues) {
    if (value !== null) {
      cleanupTasks.push(removeSetting(key));
    }
  }

  if (cleanupTasks.length > 0) {
    try {
      await Promise.all(cleanupTasks);
    } catch (error) {
      logger.warn("Could not finish auth session storage cleanup", error);
    }
  }

  return session;
}

export function applyHydratedSession(session: AuthSession | null): void {
  applyLocalSession(session);
  useAuthStore.getState().markHydrated();
}

export async function hydrateAuthSession(): Promise<void> {
  let session: AuthSession | null = null;
  try {
    session = await loadStoredAuthSession();
  } catch (error) {
    logger.error("Failed to hydrate auth session", error);
  }
  applyHydratedSession(session);
}

export async function signInAsGuest(): Promise<void> {
  const session: AuthSession = { type: "guest" };
  await setSetting(SETTING_KEYS.authSession, serializeAuthSession(session));
  applyLocalSession(session);
}

export async function signInWithAccount(
  profile: AccountProfile,
): Promise<void> {
  const parsedProfile = accountProfileSchema.parse(profile);
  const session: AuthSession = {
    type: "account",
    profile: parsedProfile,
  };
  await setSetting(SETTING_KEYS.authSession, serializeAuthSession(session));
  applyLocalSession(session);
}

export async function logoutSession(): Promise<void> {
  await removeSetting(SETTING_KEYS.authSession);
  applyLocalSession(null);
}
