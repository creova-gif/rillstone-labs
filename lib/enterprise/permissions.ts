/**
 * Enterprise role → route permissions.
 *
 * Single source of truth for which staff roles may see which ERP surface.
 * The sidebar/drawer nav and the route guard in `app/enterprise/_layout.tsx`
 * both read from this map so they can never drift apart.
 *
 * This is a UX/product boundary only — Supabase RLS on the underlying tables
 * remains the real enforcement. Demo sessions bypass the map (see
 * `canAccessEnterpriseRoute`) so the sandbox can showcase every surface.
 */

import type { StaffRole } from '../../store/useEnterpriseStore';

const ALL_ROLES: StaffRole[] = ['clerk', 'treasurer', 'exporter_staff', 'board_member', 'admin'];

/**
 * Roles allowed per ERP route. Mirrors the role model already embedded in the
 * Command Center tab definitions (app/enterprise/index.tsx TAB_DEFS).
 */
export const ENTERPRISE_ROUTE_ROLES: Record<string, StaffRole[]> = {
  '/enterprise': ALL_ROLES,
  '/enterprise/intake': ['clerk', 'treasurer', 'admin'],
  '/enterprise/fast-intake': ['clerk', 'treasurer', 'admin'],
  '/enterprise/lots': ['exporter_staff', 'admin'],
  '/enterprise/contracts': ['treasurer', 'exporter_staff', 'board_member', 'admin'],
  '/enterprise/operations': ['clerk', 'treasurer', 'admin'],
  '/enterprise/reconciliation': ['treasurer', 'exporter_staff', 'board_member', 'admin'],
  '/enterprise/approvals': ['treasurer', 'board_member', 'admin'],
};

/** Fallback for unknown enterprise paths — fail closed to admin+treasurer. */
const DEFAULT_ROLES: StaffRole[] = ['treasurer', 'board_member', 'admin'];

export function rolesForRoute(pathname: string): StaffRole[] {
  return ENTERPRISE_ROUTE_ROLES[pathname] ?? DEFAULT_ROLES;
}

export function canAccessEnterpriseRoute(
  role: StaffRole,
  pathname: string,
  isDemoMode: boolean
): boolean {
  if (isDemoMode) return true;
  return rolesForRoute(pathname).includes(role);
}

/** First route the role can always reach — used as the guard's redirect target. */
export const ENTERPRISE_HOME = '/enterprise';
