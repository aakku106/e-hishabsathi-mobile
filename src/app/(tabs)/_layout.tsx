import { Redirect, Tabs } from "expo-router";

import { useAuthStore } from "@/store/auth.store";
import { useSettingsStore } from "@/store/settings.store";
import { CustomTabBar } from "@/shared/components/TabBar/CustomTabBar";
import { SwipeableTabScreen } from "@/shared/components/TabBar/SwipeableTabScreen";

export const unstable_settings = {
  // Initial tab for the tabs navigator: the dashboard.
  anchor: "04-dashboard",
};

export default function TabsLayout() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const tabSwipeEnabled = useSettingsStore((state) => state.tabSwipeEnabled);

  // Wait for auth hydration before mounting tabs so no screen query can run
  // under the wrong owner.
  if (!isHydrated) return null;

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenLayout={({ route, navigation, children }) => (
        <SwipeableTabScreen
          routeName={route.name}
          enabled={tabSwipeEnabled}
          onNavigate={(name) => navigation.navigate(name)}>
          {children}
        </SwipeableTabScreen>
      )}
      screenOptions={{
        headerShown: false,
        // Pages swap instantly. The only motion on a tab change is the
        // selection pill sliding in `CustomTabBar`; animating the scenes made
        // the glass headers fade and look transparent mid-transition.
        animation: "none",
      }}>
      <Tabs.Screen name="01-sales" options={{ title: "Sales" }} />
      <Tabs.Screen name="02-purchases" options={{ title: "Buy" }} />
      <Tabs.Screen name="03-udharo" options={{ title: "Udharo" }} />
      <Tabs.Screen name="04-dashboard" options={{ title: "Dashboard" }} />
      <Tabs.Screen name="05-settings" options={{ title: "Setting" }} />
    </Tabs>
  );
}
