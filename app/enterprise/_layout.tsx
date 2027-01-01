/**
 * Enterprise ERP layout — product boundary gate + application shell.
 *
 * Access rule (product separation): the ERP is for organization members and
 * demo sessions only. Individual farmer accounts without an organization
 * membership are denied and returned to the consumer app. Server-side RLS
 * remains the real enforcement — this gate only controls which product
 * experience a user sees.
 */

import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Stack, usePathname, useRouter, Redirect } from 'expo-router';
import { Building2, ArrowLeft, FlaskConical } from 'lucide-react-native';
import { COLORS } from '../../constants/colors';
import { EnterpriseShell } from '../../components/enterprise/EnterpriseShell';
import { hydrateEnterpriseOrgs, type HydrationStatus } from '../../lib/enterprise/orgHydration';
import { hydrateCoopMembers } from '../../lib/enterprise/memberSync';
import { hydrateEnterpriseDeliveries } from '../../lib/enterprise/deliverySync';
import { hydrateEudrLots } from '../../lib/enterprise/lotSync';
import { hydrateApprovals } from '../../lib/enterprise/approvals';
import { canAccessEnterpriseRoute, ENTERPRISE_HOME } from '../../lib/enterprise/permissions';
import { useKilimoStore } from '../../store/useKilimoStore';
import { useEnterpriseStore } from '../../store/useEnterpriseStore';

function useKilimoHydrated(): boolean {
  const [hydrated, setHydrated] = useState(() => useKilimoStore.persist.hasHydrated());
  useEffect(() => {
    if (hydrated) return;
    const unsub = useKilimoStore.persist.onFinishHydration(() => setHydrated(true));
    if (useKilimoStore.persist.hasHydrated()) setHydrated(true);
    return unsub;
  }, [hydrated]);
  return hydrated;
}

function AccessDenied() {
  const router = useRouter();
  const enterDemoMode = useKilimoStore((s) => s.enterDemoMode);
  return (
    <View style={styles.deniedRoot}>
      <View style={styles.deniedCard}>
        <View style={styles.deniedIcon}>
          <Building2 size={26} color={COLORS.brandPrimary} />
        </View>
        <Text style={styles.deniedTitle}>Organization access required</Text>
        <Text style={styles.deniedBody}>
          The Enterprise Agronomy OS is available to members of an agricultural organization —
          cooperatives, exporters, wet mills and commercial estates. Individual farmer accounts use
          the RillField app.
        </Text>
        <TouchableOpacity
          style={styles.deniedPrimary}
          onPress={() => router.replace('/(tabs)' as never)}
          accessibilityRole="button"
        >
          <ArrowLeft size={15} color={COLORS.ivory} />
          <Text style={styles.deniedPrimaryText}>Back to RillField</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deniedSecondary}
          onPress={() => {
            enterDemoMode();
            router.replace('/enterprise' as never);
          }}
          accessibilityRole="button"
        >
          <FlaskConical size={14} color={COLORS.brandPrimary} />
          <Text style={styles.deniedSecondaryText}>Explore the ERP demo</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function EnterpriseLayout() {
  const kilimoHydrated = useKilimoHydrated();
  const isDemoMode = useKilimoStore((s) => s.isDemoMode);
  const hasServerOrgs = useEnterpriseStore((s) =>
    s.organizations.some((o) => o.source === 'server')
  );
  const pathname = usePathname();
  const activeRole = useEnterpriseStore((s) => s.activeRole);
  const [hydrationStatus, setHydrationStatus] = useState<HydrationStatus | 'pending'>('pending');

  useEffect(() => {
    let cancelled = false;
    hydrateEnterpriseOrgs()
      .then(async (result) => {
        if (cancelled) return;
        setHydrationStatus(result.status);
        // Members, deliveries, lots, and approvals each only merge their own
        // collection — independent once org UUIDs are resolved, so they
        // hydrate in parallel instead of four serial network round trips.
        await Promise.all([
          hydrateCoopMembers(),
          hydrateEnterpriseDeliveries(),
          hydrateEudrLots(),
          hydrateApprovals(),
        ]);
      })
      .catch(() => {
        if (!cancelled) setHydrationStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Wait for persisted state before deciding access — isDemoMode and any
  // previously-hydrated server orgs live in zustand-persist.
  if (!kilimoHydrated || hydrationStatus === 'pending') {
    return (
      <View style={styles.loadingRoot}>
        <ActivityIndicator size="large" color={COLORS.brandPrimary} />
      </View>
    );
  }

  const allowed = isDemoMode || hydrationStatus === 'hydrated' || hasServerOrgs;
  if (!allowed) {
    return <AccessDenied />;
  }

  // Role gate: real sessions may only reach routes their staff role permits.
  // Demo sessions bypass (the sandbox showcases every surface); RLS on the
  // server remains the real enforcement either way.
  if (!canAccessEnterpriseRoute(activeRole, pathname, isDemoMode)) {
    return <Redirect href={ENTERPRISE_HOME as never} />;
  }

  return (
    <EnterpriseShell>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: COLORS.bone } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="contracts" />
        <Stack.Screen name="fast-intake" />
        <Stack.Screen name="intake" />
        <Stack.Screen name="lots" />
        <Stack.Screen name="operations" />
        <Stack.Screen name="reconciliation" />
        <Stack.Screen name="approvals" />
      </Stack>
    </EnterpriseShell>
  );
}

const styles = StyleSheet.create({
  loadingRoot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.bone,
  },
  deniedRoot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.bone,
    padding: 24,
  },
  deniedCard: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: COLORS.cardLight,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: COLORS.sand,
    padding: 28,
    alignItems: 'center',
  },
  deniedIcon: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: COLORS.green[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  deniedTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textInk,
    marginBottom: 8,
    textAlign: 'center',
  },
  deniedBody: {
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.flint,
    textAlign: 'center',
    marginBottom: 20,
  },
  deniedPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.brandPrimary,
    borderRadius: 10,
    paddingVertical: 11,
    paddingHorizontal: 18,
    marginBottom: 10,
    alignSelf: 'stretch',
    justifyContent: 'center',
  },
  deniedPrimaryText: { color: COLORS.ivory, fontSize: 13, fontWeight: '700' },
  deniedSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: COLORS.sand,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 18,
    alignSelf: 'stretch',
    justifyContent: 'center',
  },
  deniedSecondaryText: { color: COLORS.brandPrimary, fontSize: 13, fontWeight: '600' },
});
