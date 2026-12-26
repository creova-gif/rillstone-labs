/**
 * Enterprise layout breakpoints — the ERP is a desktop-first product with an
 * adaptive companion experience on smaller screens. The consumer mobile app
 * uses its own mobile-first patterns; do not share these breakpoints there.
 */

import { useWindowDimensions } from 'react-native';

export const ENTERPRISE_BREAKPOINTS = {
  /** Persistent sidebar + full desktop chrome. */
  desktop: 1280,
  /** Persistent sidebar still fits; content grids relax. */
  laptop: 1024,
  /** Sidebar collapses to an overlay drawer. */
  tablet: 768,
} as const;

export interface EnterpriseLayout {
  width: number;
  /** >= 1280px — full desktop density. */
  isDesktop: boolean;
  /** >= 1024px — persistent sidebar visible. */
  isSidebarPersistent: boolean;
  /** >= 768px — tablet and up (two-column content allowed). */
  isTabletOrUp: boolean;
  /** < 768px — companion/mobile mode: single column, drawer nav only. */
  isCompact: boolean;
  /** Content container max width — keeps dense tables readable on ultra-wide. */
  contentMaxWidth: number;
}

export function useEnterpriseLayout(): EnterpriseLayout {
  const { width } = useWindowDimensions();
  const isDesktop = width >= ENTERPRISE_BREAKPOINTS.desktop;
  const isSidebarPersistent = width >= ENTERPRISE_BREAKPOINTS.laptop;
  const isTabletOrUp = width >= ENTERPRISE_BREAKPOINTS.tablet;
  const isCompact = width < ENTERPRISE_BREAKPOINTS.tablet;
  return {
    width,
    isDesktop,
    isSidebarPersistent,
    isTabletOrUp,
    isCompact,
    contentMaxWidth: isDesktop ? 1680 : isSidebarPersistent ? 1400 : 960,
  };
}
