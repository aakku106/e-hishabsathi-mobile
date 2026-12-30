import { Redirect, Stack } from "expo-router";

import { useAuthStore } from "@/store/auth.store";

export const unstable_settings = {
  // Initial route for the auth stack: the login screen.
  anchor: "login",
};

export default function AuthLayout() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);

  if (isHydrated && isAuthenticated) {
    return <Redirect href="/(tabs)/04-dashboard" />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "fade",
      }}
    />
  );
}
