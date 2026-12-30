import type { MaterialCommunityIcons } from "@expo/vector-icons";

import { Colors_NavBar } from "./colors";
import { withAlpha } from "./shadows";

export type NavigationIconName = keyof typeof MaterialCommunityIcons.glyphMap;

export type NavTabKey = keyof typeof Colors_NavBar.selected;

export type NavTab = {
  /** Route name inside `src/app/(tabs)`. */
  routeName: string;
  /** Outline icon used when the tab is not focused and in Settings lists. */
  icon: NavigationIconName;
  /** Filled icon used when the tab is focused. */
  activeIcon: NavigationIconName;
  accent: string;
  accentDeep: string;
  softColor: string;
};

const SOFT_TINT_ALPHA = 0.16;

/**
 * Single source of truth for bottom-tab accents and icons. The tab bar and the
 * Settings → Pages rows/screens both read from here so they cannot drift apart.
 */
export const NAV_TABS: Record<NavTabKey, NavTab> = {
  sales: {
    routeName: "01-sales",
    icon: "rhombus-outline",
    activeIcon: "rhombus",
    accent: Colors_NavBar.selected.sales,
    accentDeep: "#215A4A",
    softColor: withAlpha(Colors_NavBar.selected.sales, SOFT_TINT_ALPHA),
  },
  buy: {
    routeName: "02-purchases",
    icon: "circle-outline",
    activeIcon: "circle",
    accent: Colors_NavBar.selected.buy,
    accentDeep: "#92400E",
    softColor: withAlpha(Colors_NavBar.selected.buy, SOFT_TINT_ALPHA),
  },
  udharo: {
    routeName: "03-udharo",
    icon: "triangle-outline",
    activeIcon: "triangle",
    accent: Colors_NavBar.selected.udharo,
    accentDeep: "#9F1239",
    softColor: withAlpha(Colors_NavBar.selected.udharo, SOFT_TINT_ALPHA),
  },
  dashBoard: {
    routeName: "04-dashboard",
    icon: "view-dashboard-outline",
    activeIcon: "view-dashboard",
    accent: Colors_NavBar.selected.dashBoard,
    accentDeep: "#215A4A",
    softColor: withAlpha(Colors_NavBar.selected.dashBoard, SOFT_TINT_ALPHA),
  },
  settings: {
    routeName: "05-settings",
    icon: "cog-outline",
    activeIcon: "cog",
    accent: Colors_NavBar.selected.settings,
    accentDeep: "#1E40AF",
    softColor: withAlpha(Colors_NavBar.selected.settings, SOFT_TINT_ALPHA),
  },
};

export function getNavTabByRoute(routeName: string): NavTab | undefined {
  return Object.values(NAV_TABS).find((tab) => tab.routeName === routeName);
}
