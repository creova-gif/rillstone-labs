/**
 * Enterprise role → route permission map.
 *
 * Verifies the product boundary: staff roles only reach ERP surfaces their
 * role permits, demo sessions bypass, and unknown paths fail closed.
 */

import {
  canAccessEnterpriseRoute,
  canAccessApproval,
  canPerformEnterpriseAction,
  rolesForRoute,
  ENTERPRISE_HOME,
  ENTERPRISE_ROUTE_ROLES,
} from '../lib/enterprise/permissions';
import type { StaffRole } from '../store/useEnterpriseStore';

const ALL: StaffRole[] = ['clerk', 'treasurer', 'exporter_staff', 'board_member', 'admin'];

describe('enterprisePermissions', () => {
  test('command center is reachable by every staff role', () => {
    for (const role of ALL) {
      expect(canAccessEnterpriseRoute(role, ENTERPRISE_HOME, false)).toBe(true);
    }
  });

  test('clerk cannot reach treasury, compliance or approval surfaces', () => {
    expect(canAccessEnterpriseRoute('clerk', '/enterprise/reconciliation', false)).toBe(false);
    expect(canAccessEnterpriseRoute('clerk', '/enterprise/contracts', false)).toBe(false);
    expect(canAccessEnterpriseRoute('clerk', '/enterprise/approvals', false)).toBe(false);
    expect(canAccessEnterpriseRoute('clerk', '/enterprise/lots', false)).toBe(false);
  });

  test('exporter_staff reaches sourcing and contracts but not intake or approvals', () => {
    expect(canAccessEnterpriseRoute('exporter_staff', '/enterprise/lots', false)).toBe(true);
    expect(canAccessEnterpriseRoute('exporter_staff', '/enterprise/contracts', false)).toBe(true);
    expect(canAccessEnterpriseRoute('exporter_staff', '/enterprise/intake', false)).toBe(false);
    expect(canAccessEnterpriseRoute('exporter_staff', '/enterprise/approvals', false)).toBe(false);
  });

  test('board_member has oversight read access but not operational intake', () => {
    expect(canAccessEnterpriseRoute('board_member', '/enterprise/reconciliation', false)).toBe(
      true
    );
    expect(canAccessEnterpriseRoute('board_member', '/enterprise/approvals', false)).toBe(true);
    expect(canAccessEnterpriseRoute('board_member', '/enterprise/intake', false)).toBe(false);
    expect(canAccessEnterpriseRoute('board_member', '/enterprise/fast-intake', false)).toBe(false);
  });

  test('admin reaches every defined route', () => {
    for (const path of Object.keys(ENTERPRISE_ROUTE_ROLES)) {
      expect(canAccessEnterpriseRoute('admin', path, false)).toBe(true);
    }
  });

  test('demo mode bypasses role restrictions', () => {
    expect(canAccessEnterpriseRoute('clerk', '/enterprise/approvals', true)).toBe(true);
    expect(canAccessEnterpriseRoute('board_member', '/enterprise/fast-intake', true)).toBe(true);
  });

  test('unknown enterprise paths fail closed', () => {
    const roles = rolesForRoute('/enterprise/unknown-future-route');
    expect(roles).not.toContain('clerk');
    expect(roles).not.toContain('exporter_staff');
    expect(canAccessEnterpriseRoute('admin', '/enterprise/unknown-future-route', false)).toBe(true);
  });
});

describe('canAccessApproval', () => {
  test('clerk-level approvals are visible to every staff role', () => {
    for (const role of ALL) {
      expect(canAccessApproval(role, 'clerk')).toBe(true);
    }
  });

  test('treasurer-level approvals require treasurer or admin', () => {
    expect(canAccessApproval('treasurer', 'treasurer')).toBe(true);
    expect(canAccessApproval('admin', 'treasurer')).toBe(true);
    expect(canAccessApproval('board_member', 'treasurer')).toBe(false);
    expect(canAccessApproval('exporter_staff', 'treasurer')).toBe(false);
    expect(canAccessApproval('clerk', 'treasurer')).toBe(false);
  });

  test('admin-level approvals require admin', () => {
    expect(canAccessApproval('admin', 'admin')).toBe(true);
    for (const role of ALL.filter((r) => r !== 'admin')) {
      expect(canAccessApproval(role, 'admin')).toBe(false);
    }
  });

  test('unknown required_role fails closed', () => {
    expect(canAccessApproval('admin', 'superuser')).toBe(false);
  });
});

describe('canPerformEnterpriseAction', () => {
  test('board_member is read-only across every action', () => {
    const actions = [
      'fund_escrow',
      'verify_contract_delivery',
      'dispatch_settlement',
      'raise_dispute',
      'request_payout_batch',
      'create_contract',
    ] as const;
    for (const action of actions) {
      expect(canPerformEnterpriseAction('board_member', action)).toBe(false);
    }
  });

  test('clerk cannot perform any contracting or payout action', () => {
    const actions = [
      'fund_escrow',
      'verify_contract_delivery',
      'dispatch_settlement',
      'raise_dispute',
      'request_payout_batch',
      'create_contract',
    ] as const;
    for (const action of actions) {
      expect(canPerformEnterpriseAction('clerk', action)).toBe(false);
    }
  });

  test('settlement dispatch and payout requests are treasury/admin only', () => {
    for (const action of ['dispatch_settlement', 'request_payout_batch'] as const) {
      expect(canPerformEnterpriseAction('treasurer', action)).toBe(true);
      expect(canPerformEnterpriseAction('admin', action)).toBe(true);
      expect(canPerformEnterpriseAction('exporter_staff', action)).toBe(false);
    }
  });

  test('exporter_staff can fund and verify contracts but not settle', () => {
    expect(canPerformEnterpriseAction('exporter_staff', 'fund_escrow')).toBe(true);
    expect(canPerformEnterpriseAction('exporter_staff', 'verify_contract_delivery')).toBe(true);
    expect(canPerformEnterpriseAction('exporter_staff', 'raise_dispute')).toBe(true);
    expect(canPerformEnterpriseAction('exporter_staff', 'dispatch_settlement')).toBe(false);
  });
});
