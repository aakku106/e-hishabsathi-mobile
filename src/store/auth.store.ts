import { create } from "zustand";

import { GUEST_OWNER_ID } from "@/database/ownership";
import type { AccountProfile, AuthSession } from "@/features/auth/types";

export type AuthState = {
  ownerId: string | null;
  isGuest: boolean;
  profile: AccountProfile | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  setSession: (session: AuthSession | null) => void;
  markHydrated: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  ownerId: null,
  isGuest: false,
  profile: null,
  isAuthenticated: false,
  isHydrated: false,
  setSession: (session) => {
    if (!session) {
      set({
        ownerId: null,
        isGuest: false,
        profile: null,
        isAuthenticated: false,
      });
      return;
    }

    if (session.type === "guest") {
      set({
        ownerId: GUEST_OWNER_ID,
        isGuest: true,
        profile: null,
        isAuthenticated: true,
      });
      return;
    }

    set({
      ownerId: session.profile.accountId,
      isGuest: false,
      profile: session.profile,
      isAuthenticated: true,
    });
  },
  markHydrated: () => set({ isHydrated: true }),
}));
