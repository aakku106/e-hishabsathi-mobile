import type { MaterialCommunityIcons } from "@expo/vector-icons";
import type { SFSymbol } from "expo-symbols";

import { Colors_NavBar } from "./colors";
import { withAlpha } from "./shadows";

export type NavigationIconName = keyof typeof MaterialCommunityIcons.glyphMap;

/** Platform-specific glyph metadata for a navigation icon. */
export type NavigationIcon = {
  /** MaterialCommunityIcons glyph used on Android and web. */
  material: NavigationIconName;
  /** SF Symbol used on iOS. */
  ios: SFSymbol;
};

export type NavTabKey = keyof typeof Colors_NavBar.selected;

export type NavTab = {
  /** Route name inside `src/app/(tabs)`. */
  routeName: string;
  /** Outline icon used when the tab is not focused and in Settings lists. */
  icon: NavigationIcon;
  /** Filled icon used when the tab is focused. */
  activeIcon: NavigationIcon;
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
    icon: { material: "rhombus-outline", ios: "diamond" },
    activeIcon: { material: "rhombus", ios: "diamond.fill" },
    accent: Colors_NavBar.selected.sales,
    accentDeep: "#215A4A",
    softColor: withAlpha(Colors_NavBar.selected.sales, SOFT_TINT_ALPHA),
  },
  stock: {
    routeName: "02-stock",
    icon: { material: "circle-outline", ios: "circle" },
    activeIcon: { material: "circle", ios: "circle.fill" },
    accent: Colors_NavBar.selected.stock,
    accentDeep: "#92400E",
    softColor: withAlpha(Colors_NavBar.selected.stock, SOFT_TINT_ALPHA),
  },
  udharo: {
    routeName: "03-udharo",
    icon: { material: "triangle-outline", ios: "triangle" },
    activeIcon: { material: "triangle", ios: "triangle.fill" },
    accent: Colors_NavBar.selected.udharo,
    accentDeep: "#9F1239",
    softColor: withAlpha(Colors_NavBar.selected.udharo, SOFT_TINT_ALPHA),
  },
  dashBoard: {
    routeName: "04-dashboard",
    icon: { material: "view-dashboard-outline", ios: "square.grid.2x2" },
    activeIcon: { material: "view-dashboard", ios: "square.grid.2x2.fill" },
    accent: Colors_NavBar.selected.dashBoard,
    accentDeep: "#215A4A",
    softColor: withAlpha(Colors_NavBar.selected.dashBoard, SOFT_TINT_ALPHA),
  },
  settings: {
    routeName: "05-settings",
    icon: { material: "cog-outline", ios: "gearshape" },
    activeIcon: { material: "cog", ios: "gearshape.fill" },
    accent: Colors_NavBar.selected.settings,
    accentDeep: "#1E40AF",
    softColor: withAlpha(Colors_NavBar.selected.settings, SOFT_TINT_ALPHA),
  },
};

export function getNavTabByRoute(routeName: string): NavTab | undefined {
  return Object.values(NAV_TABS).find((tab) => tab.routeName === routeName);
}
