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

/** Bumped on every in-memory session transition so hydration can detect races. */
let sessionTransitionVersion = 0;

/** Bumped when a sign-in or logout starts writing auth session storage. */
let sessionStorageVersion = 0;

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
  sessionTransitionVersion += 1;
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
  const storageVersion = sessionStorageVersion;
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

  // A sign-in or logout started while this read was pending; leave storage to it.
  if (sessionStorageVersion !== storageVersion) {
    return session;
  }

  const cleanupTasks: Promise<void>[] = [];
  let migratedLegacyGuest = false;
  if (migrateLegacyGuest && session) {
    try {
      await setSetting(SETTING_KEYS.authSession, serializeAuthSession(session));
      migratedLegacyGuest = true;
    } catch (error) {
      logger.warn("Could not migrate legacy guest session", error);
    }
  } else if (storedRaw !== null && !parsedSession) {
    cleanupTasks.push(removeSetting(SETTING_KEYS.authSession));
  }

  // Only clear legacy keys after the replacement session is saved, so a failed
  // write leaves the migrated guest login recoverable.
  if (!migrateLegacyGuest || migratedLegacyGuest) {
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
  const transitionVersion = sessionTransitionVersion;
  const storageVersion = sessionStorageVersion;
  let session: AuthSession | null = null;
  try {
    session = await loadStoredAuthSession();
  } catch (error) {
    logger.error("Failed to hydrate auth session", error);
  }

  if (
    sessionTransitionVersion !== transitionVersion ||
    sessionStorageVersion !== storageVersion
  ) {
    // A sign-in or logout started or finished while the stored session was
    // loading; keep that newer transition and just release the auth gate.
    useAuthStore.getState().markHydrated();
    return;
  }

  applyHydratedSession(session);
}

export async function signInAsGuest(): Promise<void> {
  sessionStorageVersion += 1;
  const session: AuthSession = { type: "guest" };
  await setSetting(SETTING_KEYS.authSession, serializeAuthSession(session));
  applyLocalSession(session);
}

export async function signInWithAccount(
  profile: AccountProfile,
): Promise<void> {
  sessionStorageVersion += 1;
  const parsedProfile = accountProfileSchema.parse(profile);
  const session: AuthSession = {
    type: "account",
    profile: parsedProfile,
  };
  await setSetting(SETTING_KEYS.authSession, serializeAuthSession(session));
  applyLocalSession(session);
}

export async function logoutSession(): Promise<void> {
  sessionStorageVersion += 1;
  await removeSetting(SETTING_KEYS.authSession);
  applyLocalSession(null);
}
