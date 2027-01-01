export const Routes = {
  auth: {
    login: "/(auth)/login",
  },
  tabs: {
    sales: "/(tabs)/01-sales",
    stock: "/(tabs)/02-stock",
    udharo: "/(tabs)/03-udharo",
    dashboard: "/(tabs)/04-dashboard",
    settings: "/(tabs)/05-settings",
  },
} as const;
