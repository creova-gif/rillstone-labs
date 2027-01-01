/**
 * EnterpriseShell — the ERP application frame.
 *
 * Product boundary: this shell belongs ONLY to `app/enterprise/*`. The
 * consumer mobile app uses bottom-tab navigation and mobile-first patterns;
 * nothing in this file should be imported by mobile surfaces.
 *
 * Layout:
 *   - Persistent dark sidebar (>=1024px) with grouped navigation, org context
 *     and role. Below 1024px it becomes an overlay drawer.
 *   - Top bar with org switcher, role chip, sync status and exit-to-app.
 *   - Content area sized by useEnterpriseLayout breakpoints.
 */

import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Modal } from 'react-native';
import { usePathname, useRouter } from 'expo-router';
import {
  LayoutDashboard,
  ClipboardList,
  Zap,
  Package,
  FileText,
  Boxes,
  Landmark,
  ClipboardCheck,
  ArrowLeft,
  Menu,
  Building2,
  ChevronDown,
  Users,
  PanelLeftClose,
  PanelLeftOpen,
  type LucideIcon,
} from 'lucide-react-native';
import { COLORS, withAlpha } from '../../constants/colors';
import { EnterpriseThemeContext } from '../../constants/Theme';
import { useEnterpriseLayout } from '../../lib/enterprise/useEnterpriseLayout';
import { canAccessEnterpriseRoute } from '../../lib/enterprise/permissions';
import { useKilimoStore } from '../../store/useKilimoStore';
import {
  useEnterpriseStore,
  type EnterpriseOrg,
  type StaffRole,
} from '../../store/useEnterpriseStore';
import SyncBadge from './SyncBadge';

const SIDEBAR_WIDTH = 248;
const SIDEBAR_COLLAPSED_WIDTH = 64;

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: 'Operations',
    items: [
      { label: 'Command Center', href: '/enterprise', icon: LayoutDashboard },
      { label: 'Cherry Intake & Tare', href: '/enterprise/intake', icon: ClipboardList },
      { label: '8s Fast Intake', href: '/enterprise/fast-intake', icon: Zap },
    ],
  },
  {
    title: 'Supply & Compliance',
    items: [
      { label: 'Sourced Lots & EUDR', href: '/enterprise/lots', icon: Package },
      { label: 'Contracts & Escrow', href: '/enterprise/contracts', icon: FileText },
    ],
  },
  {
    title: 'Management',
    items: [
      { label: 'Operations', href: '/enterprise/operations', icon: Boxes },
      { label: 'Reconciliation', href: '/enterprise/reconciliation', icon: Landmark },
      { label: 'Approvals', href: '/enterprise/approvals', icon: ClipboardCheck },
    ],
  },
];

const ROLE_LABELS: Record<StaffRole, string> = {
  clerk: 'Clerk',
  treasurer: 'Treasurer',
  exporter_staff: 'Exporter',
  board_member: 'Board',
  admin: 'Admin',
};

const ORG_TYPE_LABELS: Record<EnterpriseOrg['type'], string> = {
  exporter: 'Exporter',
  cooperative: 'Cooperative',
  factory: 'Wet Mill',
};

/** Minimal FurrowMark — three rows, ochre accent on the living row. */
function FurrowMark({ size = 22, color = COLORS.accentGold }: { size?: number; color?: string }) {
  const widths = [0.4, 0.68, 1];
  return (
    <View style={{ width: size, height: size, justifyContent: 'center', gap: size * 0.14 }}>
      {widths.map((w, i) => (
        <View
          key={i}
          style={{
            height: Math.max(2, size * 0.12),
            width: size * w,
            borderRadius: 2,
            backgroundColor: i === 2 ? color : COLORS.ivory,
            opacity: i === 2 ? 1 : 0.85,
          }}
        />
      ))}
    </View>
  );
}

function SidebarContent({
  collapsed,
  pathname,
  onNavigate,
}: {
  collapsed: boolean;
  pathname: string;
  onNavigate?: () => void;
}) {
  const router = useRouter();
  const activeOrg = useEnterpriseStore((s) => s.organizations.find((o) => o.id === s.activeOrgId));
  const activeRole = useEnterpriseStore((s) => s.activeRole);
  const isDemoMode = useKilimoStore((s) => s.isDemoMode);

  const visibleGroups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) =>
      canAccessEnterpriseRoute(activeRole, item.href, isDemoMode)
    ),
  })).filter((group) => group.items.length > 0);

  return (
    <View style={styles.sidebarInner}>
      <View style={[styles.brandRow, collapsed && { justifyContent: 'center' }]}>
        <FurrowMark size={collapsed ? 26 : 24} />
        {!collapsed && (
          <View style={{ marginLeft: 10, flex: 1 }}>
            <Text style={styles.brandName} numberOfLines={1}>
              KILIMO SAAS
            </Text>
            <Text style={styles.brandSub} numberOfLines={1}>
              Enterprise Agronomy OS
            </Text>
          </View>
        )}
      </View>

      {!collapsed && activeOrg && (
        <View style={styles.orgChip}>
          <Building2 size={13} color={COLORS.sand} />
          <Text style={styles.orgChipText} numberOfLines={1}>
            {activeOrg.name}
          </Text>
        </View>
      )}

      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 16 }}
      >
        {visibleGroups.map((group) => (
          <View key={group.title} style={styles.navGroup}>
            {!collapsed && <Text style={styles.navGroupTitle}>{group.title.toUpperCase()}</Text>}
            {collapsed && <View style={styles.navGroupRule} />}
            {group.items.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <TouchableOpacity
                  key={item.href}
                  style={[
                    styles.navItem,
                    active && styles.navItemActive,
                    collapsed && { alignSelf: 'center' },
                  ]}
                  onPress={() => {
                    onNavigate?.();
                    if (!active) router.push(item.href as never);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={item.label}
                  accessibilityState={{ selected: active }}
                >
                  <Icon size={17} color={active ? COLORS.accentGold : COLORS.sand} />
                  {!collapsed && (
                    <Text
                      style={[styles.navItemText, active && styles.navItemTextActive]}
                      numberOfLines={1}
                    >
                      {item.label}
                    </Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </ScrollView>

      {!collapsed && (
        <View style={styles.sidebarFooter}>
          <View style={styles.roleChip}>
            <Users size={12} color={COLORS.sand} />
            <Text style={styles.roleChipText}>{ROLE_LABELS[activeRole]}</Text>
          </View>
        </View>
      )}
    </View>
  );
}

function OrgSwitcher() {
  const [open, setOpen] = useState(false);
  const organizations = useEnterpriseStore((s) => s.organizations);
  const activeOrgId = useEnterpriseStore((s) => s.activeOrgId);
  const activeRole = useEnterpriseStore((s) => s.activeRole);
  const setActiveOrg = useEnterpriseStore((s) => s.setActiveOrg);
  const activeOrg = organizations.find((o) => o.id === activeOrgId);

  return (
    <>
      <TouchableOpacity
        style={styles.orgSwitcher}
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel="Switch organization"
      >
        <Building2 size={15} color={COLORS.brandPrimary} />
        <View style={{ marginLeft: 8, flexShrink: 1 }}>
          <Text style={styles.orgSwitcherName} numberOfLines={1}>
            {activeOrg?.name ?? 'Select organization'}
          </Text>
          <Text style={styles.orgSwitcherMeta} numberOfLines={1}>
            {activeOrg ? `${ORG_TYPE_LABELS[activeOrg.type]} · ${activeOrg.region}` : ''}
          </Text>
        </View>
        <ChevronDown size={14} color={COLORS.flint} />
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setOpen(false)}
        >
          <View style={styles.orgMenu}>
            <Text style={styles.orgMenuTitle}>Organization</Text>
            <ScrollView style={{ maxHeight: 320 }}>
              {organizations.map((org) => {
                const active = org.id === activeOrgId;
                return (
                  <TouchableOpacity
                    key={org.id}
                    style={[styles.orgMenuItem, active && styles.orgMenuItemActive]}
                    onPress={() => {
                      setActiveOrg(org.id);
                      setOpen(false);
                    }}
                  >
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[styles.orgMenuName, active && { color: COLORS.brandPrimary }]}
                        numberOfLines={1}
                      >
                        {org.name}
                        {org.source === 'server' ? '' : '  ·demo'}
                      </Text>
                      <Text style={styles.orgMenuMeta} numberOfLines={1}>
                        {ORG_TYPE_LABELS[org.type]} · {org.region} · {org.country}
                      </Text>
                    </View>
                    {active && <Text style={styles.orgMenuRole}>{ROLE_LABELS[activeRole]}</Text>}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

export function EnterpriseShell({ children }: { children: React.ReactNode }) {
  const { isSidebarPersistent, isCompact, contentMaxWidth } = useEnterpriseLayout();
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const sidebarWidth = collapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_WIDTH;
  const showPersistentSidebar = isSidebarPersistent;
  const contentPadding = isCompact ? 12 : isSidebarPersistent ? 20 : 16;

  const content = useMemo(
    () => (
      <View style={[styles.content, { padding: contentPadding }]}>
        <View style={[styles.contentInner, { maxWidth: contentMaxWidth }]}>{children}</View>
      </View>
    ),
    [children, contentPadding, contentMaxWidth]
  );

  return (
    <View style={styles.root}>
      {showPersistentSidebar && (
        <View style={[styles.sidebar, { width: sidebarWidth }]}>
          <SidebarContent collapsed={collapsed} pathname={pathname} />
        </View>
      )}

      {!showPersistentSidebar && (
        <Modal
          visible={drawerOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setDrawerOpen(false)}
        >
          <View style={styles.drawerRow}>
            <TouchableOpacity
              style={styles.drawerBackdrop}
              activeOpacity={1}
              onPress={() => setDrawerOpen(false)}
            />
            <View style={styles.drawerPanel}>
              <SidebarContent
                collapsed={false}
                pathname={pathname}
                onNavigate={() => setDrawerOpen(false)}
              />
            </View>
          </View>
        </Modal>
      )}

      <View style={[styles.main, showPersistentSidebar && { marginLeft: sidebarWidth }]}>
        <View style={[styles.topbar, { paddingHorizontal: contentPadding }]}>
          {!showPersistentSidebar && (
            <TouchableOpacity
              onPress={() => setDrawerOpen(true)}
              style={styles.iconButton}
              accessibilityRole="button"
              accessibilityLabel="Open navigation"
            >
              <Menu size={18} color={COLORS.textInk} />
            </TouchableOpacity>
          )}
          {showPersistentSidebar && (
            <TouchableOpacity
              onPress={() => setCollapsed((c) => !c)}
              style={styles.iconButton}
              accessibilityRole="button"
              accessibilityLabel={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? (
                <PanelLeftOpen size={17} color={COLORS.flint} />
              ) : (
                <PanelLeftClose size={17} color={COLORS.flint} />
              )}
            </TouchableOpacity>
          )}
          <OrgSwitcher />
          <View style={{ flex: 1 }} />
          <SyncBadge />
          <TouchableOpacity
            onPress={() => router.replace('/(tabs)' as never)}
            style={styles.exitButton}
            accessibilityRole="button"
            accessibilityLabel="Back to mobile app"
          >
            <ArrowLeft size={14} color={COLORS.flint} />
            <Text style={styles.exitText}>Back to app</Text>
          </TouchableOpacity>
        </View>
        {/* ERP theme boundary: every screen inside resolves the operations
            palette (cool slate ground, white cards) instead of the consumer
            app's warm bone/ivory — see EnterpriseThemeContext in Theme.ts. */}
        <EnterpriseThemeContext.Provider value={true}>{content}</EnterpriseThemeContext.Provider>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, flexDirection: 'row', backgroundColor: COLORS.slate[50] },
  sidebar: {
    backgroundColor: COLORS.green[900],
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: COLORS.ink[700],
  },
  sidebarInner: { flex: 1, paddingTop: 18, paddingHorizontal: 12 },
  brandRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingBottom: 14 },
  brandName: { color: COLORS.ivory, fontSize: 13, fontWeight: '800', letterSpacing: 1.2 },
  brandSub: { color: COLORS.sand, fontSize: 10, marginTop: 2, letterSpacing: 0.3 },
  orgChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: withAlpha(COLORS.ivory, 0.08),
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 14,
  },
  orgChipText: { color: COLORS.sand, fontSize: 11, fontWeight: '600', flex: 1 },
  navGroup: { marginBottom: 14 },
  navGroupTitle: {
    color: COLORS.flint,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    paddingHorizontal: 10,
    marginBottom: 4,
  },
  navGroupRule: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: COLORS.ink[600],
    marginVertical: 8,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginBottom: 2,
  },
  navItemActive: { backgroundColor: withAlpha(COLORS.accentGold, 0.14) },
  navItemText: { color: COLORS.sand, fontSize: 13, fontWeight: '500' },
  navItemTextActive: { color: COLORS.ivory, fontWeight: '700' },
  sidebarFooter: {
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS.ink[700],
  },
  roleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: withAlpha(COLORS.ivory, 0.08),
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  roleChipText: { color: COLORS.sand, fontSize: 11, fontWeight: '600' },
  main: { flex: 1, minWidth: 0 },
  topbar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    height: 56,
    backgroundColor: COLORS.cardLight,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.sand,
  },
  iconButton: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.limestone,
  },
  orgSwitcher: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: COLORS.sand,
    backgroundColor: COLORS.ivory,
    maxWidth: 340,
    flexShrink: 1,
    minWidth: 0,
  },
  orgSwitcherName: { fontSize: 13, fontWeight: '700', color: COLORS.textInk },
  orgSwitcherMeta: { fontSize: 10, color: COLORS.flint, marginTop: 1 },
  exitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: COLORS.sand,
    backgroundColor: COLORS.ivory,
    flexShrink: 0,
  },
  exitText: { fontSize: 12, fontWeight: '600', color: COLORS.flint },
  content: { flex: 1, backgroundColor: COLORS.slate[50] },
  contentInner: { flex: 1, width: '100%', alignSelf: 'center' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: withAlpha(COLORS.black, 0.35),
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  orgMenu: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: COLORS.ivory,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: COLORS.sand,
    padding: 8,
  },
  orgMenuTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.flint,
    letterSpacing: 0.8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  orgMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  orgMenuItemActive: { backgroundColor: COLORS.green[50] },
  orgMenuName: { fontSize: 13, fontWeight: '600', color: COLORS.textInk },
  orgMenuMeta: { fontSize: 11, color: COLORS.flint, marginTop: 2 },
  orgMenuRole: { fontSize: 10, fontWeight: '700', color: COLORS.brandPrimary },
  drawerRow: { flex: 1, flexDirection: 'row' },
  drawerBackdrop: { flex: 1, backgroundColor: withAlpha(COLORS.black, 0.4) },
  drawerPanel: {
    width: Math.min(SIDEBAR_WIDTH, 280),
    backgroundColor: COLORS.green[900],
  },
});
