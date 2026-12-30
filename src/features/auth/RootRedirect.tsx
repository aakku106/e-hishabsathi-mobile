import { Redirect } from "expo-router";

import { useAuthStore } from "@/store/auth.store";

export default function RootRedirect() {
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (!isHydrated) return null;

  return (
    <Redirect
      href={isAuthenticated ? "/(tabs)/04-dashboard" : "/(auth)/login"}
    />
  );
}
