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

/**
 * Approval visibility/decision ceiling — mirrors the `approvals` RLS
 * policies in supabase/migrations/20261123000100_approvals.sql exactly:
 * clerk-level requests are decidable by any active staff member,
 * treasurer-level by treasurer/admin, admin-level by admin only.
 * Read and decide share the same predicate server-side, so one check
 * covers both "can see" and "can decide" in the UI.
 */
export function canAccessApproval(role: StaffRole, requiredRole: string): boolean {
  if (requiredRole === 'clerk') return true;
  if (requiredRole === 'treasurer') return role === 'treasurer' || role === 'admin';
  if (requiredRole === 'admin') return role === 'admin';
  return false;
}

/**
 * State-changing ERP actions, keyed by the screen surface they belong to.
 * `board_member` is read-only oversight and `clerk` is intake-scoped, so
 * neither appears in any action set. Route access is necessary but not
 * sufficient — these gates mirror what the underlying writes assume.
 */
export type EnterpriseAction =
  | 'fund_escrow'
  | 'verify_contract_delivery'
  | 'dispatch_settlement'
  | 'raise_dispute'
  | 'request_payout_batch'
  | 'create_contract';

const ACTION_ROLES: Record<EnterpriseAction, StaffRole[]> = {
  // Buyer-side or clerk-recorded trust deposit — not a money movement itself.
  fund_escrow: ['treasurer', 'exporter_staff', 'admin'],
  // Co-op inspects delivered cherry and confirms grade before settlement.
  verify_contract_delivery: ['treasurer', 'exporter_staff', 'admin'],
  // Settlement instruction pays the seller — treasury function only.
  dispatch_settlement: ['treasurer', 'admin'],
  // Either contracting party can escalate; oversight roles cannot.
  raise_dispute: ['treasurer', 'exporter_staff', 'admin'],
  // Creates a pending payout batch + treasurer approval request.
  request_payout_batch: ['treasurer', 'admin'],
  create_contract: ['treasurer', 'exporter_staff', 'admin'],
};

export function canPerformEnterpriseAction(role: StaffRole, action: EnterpriseAction): boolean {
  return ACTION_ROLES[action].includes(role);
}
