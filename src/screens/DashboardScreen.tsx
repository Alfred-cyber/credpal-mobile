import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, RefreshControl, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { AnalyticsAPI, NotificationsAPI, OrdersAPI } from '../services/api';
import {
  Card, SectionHeader, Avatar, StatusBadge,
  EmptyState, LoadingScreen,
} from '../components/UI';
import { Colors, Spacing, Typography, Radii, Shadows, formatNaira, formatDate } from '../theme';

const { width } = Dimensions.get('window');

export function DashboardScreen({ navigation }: any) {
  const { user, logout } = useAuth();
  const [dashboard, setDashboard]   = useState<any>(null);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [unreadCount, setUnreadCount]   = useState(0);
  const [loading, setLoading]           = useState(true);
  const [refreshing, setRefreshing]     = useState(false);

  const load = useCallback(async () => {
    try {
      const [dash, orders, notifs] = await Promise.all([
        AnalyticsAPI.dashboard(),
        OrdersAPI.list({ page: 1 }),
        NotificationsAPI.list(true),
      ]);
      setDashboard(dash.data);
      setRecentOrders((orders.data || []).slice(0, 4));
      setUnreadCount(notifs.meta?.unread_count ?? notifs.data?.length ?? 0);
    } catch {}
    finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const onRefresh = () => { setRefreshing(true); load(); };

  if (loading) return <LoadingScreen />;

  const isSupplier = user?.role === 'wholesaler';
  const summary    = dashboard?.summary ?? {};

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={Colors.primary}
        />
      }
    >
      {/* ── Top bar ── */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
          <Avatar name={user?.name ?? 'User'} size={42} />
        </TouchableOpacity>

        <View style={{ flex: 1, marginLeft: 12 }}>
          <View style={styles.greetingRow}>
            <Text style={styles.greeting}>Welcome</Text>
          </View>
          <Text style={styles.userName} numberOfLines={1}>
            {user?.business_name || user?.name}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.notifBtn}
          onPress={() => navigation.navigate('Notifications')}
          activeOpacity={0.75}
        >
          <Feather name="bell" size={20} color={Colors.textPrimary} />
          {unreadCount > 0 && (
            <View style={styles.notifBadge}>
              <Text style={styles.notifBadgeText}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* ── Hero card ── */}
      <LinearGradient
        colors={[Colors.primary, Colors.primaryDark]}
        style={styles.heroCard}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={styles.heroCardTitle}>
          {isSupplier ? 'Total Receivables' : 'Outstanding Balance'}
        </Text>
        <Text style={styles.heroCardAmount}>
          {formatNaira(
            isSupplier ? summary.total_receivables ?? 0 : summary.total_debt ?? 0
          )}
        </Text>

        {/* Three stats row */}
        <View style={styles.heroStats}>
          {isSupplier ? (
            <>
              <HeroStat label="Overdue"    value={formatNaira(summary.total_overdue ?? 0)}       warn />
              <View style={styles.heroStatDivider} />
              <HeroStat label="Retailers"  value={String(summary.active_retailers ?? 0)} />
              <View style={styles.heroStatDivider} />
              <HeroStat label="This Month" value={formatNaira(summary.revenue_this_month ?? 0)} />
            </>
          ) : (
            <>
              <HeroStat label="Overdue"   value={formatNaira(summary.total_overdue ?? 0)} warn />
              <View style={styles.heroStatDivider} />
              <HeroStat label="Suppliers" value={String(summary.supplier_count ?? 0)} />
              <View style={styles.heroStatDivider} />
              <HeroStat label="Trust"     value={`${summary.trust_score ?? 5}/10`} />
            </>
          )}
        </View>
      </LinearGradient>

      {/* ── Quick action row ── */}
      <View style={styles.quickRow}>
        <QuickAction
          icon="credit-card"
          label="Pay"
          onPress={() => navigation.navigate('Payments')}
          color={Colors.accent}
        />
        <QuickAction
          icon="shopping-cart"
          label="Order"
          onPress={() => navigation.navigate('Orders')}
          color={Colors.primary}
        />
        <QuickAction
          icon="package"
          label="Products"
          onPress={() => navigation.navigate('Products')}
          color="#8B5CF6"
        />
        <QuickAction
          icon="bar-chart-2"
          label="Analytics"
          onPress={() => navigation.navigate('Analytics')}
          color={Colors.warning}
        />
      </View>

      {/* ── Metric mini cards ── */}
      <View style={styles.miniCards}>
        <MiniCard
          label={isSupplier ? 'Pending Orders' : 'Pending Payments'}
          value={String(
            isSupplier ? summary.pending_orders ?? 0 : summary.pending_payments ?? 0
          )}
          icon="clock"
          dark
        />
        <MiniCard
          label="Open Disputes"
          value={String(summary.open_disputes ?? 0)}
          icon="alert-triangle"
          warn={summary.open_disputes > 0}
        />
        <MiniCard
          label="Orders / Month"
          value={String(summary.orders_this_month ?? 0)}
          icon="trending-up"
        />
      </View>

      {/* ── Recent orders ── */}
      <SectionHeader
        title="Recent Orders"
        actionLabel="See all"
        onAction={() => navigation.navigate('Orders')}
      />
      {recentOrders.length === 0 ? (
        <EmptyStateFeather
          title="No orders yet"
          subtitle="Start by browsing products from your suppliers"
        />
      ) : (
        recentOrders.map(order => (
          <OrderRow
            key={order.id}
            order={order}
            isSupplier={isSupplier}
            onPress={() => navigation.navigate('OrderDetail', { orderId: order.id })}
          />
        ))
      )}

      <View style={{ height: 20 }} />
    </ScrollView>
  );
}

// ── Sub-components ──────────────────────────────────────────────

function HeroStat({
  label,
  value,
  warn,
}: {
  label: string;
  value: string;
  warn?: boolean;
}) {
  return (
    <View style={{ alignItems: 'center', flex: 1 }}>
      <Text style={[styles.heroStatValue, warn && { color: '#FFD6D6' }]}>{value}</Text>
      <Text style={styles.heroStatLabel}>{label}</Text>
    </View>
  );
}

interface QuickActionProps {
  icon: React.ComponentProps<typeof Feather>['name'];
  label: string;
  onPress: () => void;
  color: string;
}

function QuickAction({ icon, label, onPress, color }: QuickActionProps) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.quickAction} activeOpacity={0.75}>
      <View style={[styles.quickIcon, { backgroundColor: color + '18' }]}>
        <Feather name={icon} size={22} color={color} />
      </View>
      <Text style={styles.quickLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

interface MiniCardProps {
  label: string;
  value: string;
  icon: React.ComponentProps<typeof Feather>['name'];
  dark?: boolean;
  warn?: boolean;
}

function MiniCard({ label, value, icon, dark, warn }: MiniCardProps) {
  const iconColor = warn
    ? Colors.danger
    : dark
    ? 'rgba(255,255,255,0.75)'
    : Colors.textMuted;

  return (
    <View
      style={[
        styles.miniCard,
        dark && { backgroundColor: Colors.darkCard },
        warn && { backgroundColor: Colors.dangerLight },
      ]}
    >
      <View style={styles.miniIconWrap}>
        <Feather name={icon} size={20} color={iconColor} />
      </View>
      <Text
        style={[
          styles.miniValue,
          dark && { color: '#fff' },
          warn && { color: Colors.danger },
        ]}
      >
        {value}
      </Text>
      <Text
        style={[
          styles.miniLabel,
          dark && { color: 'rgba(255,255,255,0.6)' },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

// Replaces the emoji-based EmptyState for this screen
function EmptyStateFeather({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <View style={styles.emptyState}>
      <View style={styles.emptyIconWrap}>
        <Feather name="shopping-cart" size={32} color={Colors.textMuted} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptySubtitle}>{subtitle}</Text>
    </View>
  );
}

function OrderRow({
  order,
  isSupplier,
  onPress,
}: {
  order: any;
  isSupplier: boolean;
  onPress: () => void;
}) {
  const name = isSupplier
    ? order.buyer_business || order.buyer_name
    : order.supplier_business || order.supplier_name;
  const amount = formatNaira(order.total_amount);

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
      <View style={styles.orderRow}>
        <Avatar name={name || '?'} size={44} />
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.orderName} numberOfLines={1}>{name}</Text>
          <Text style={styles.orderRef}>{order.order_ref}</Text>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 4 }}>
          <Text style={styles.orderAmount}>{amount}</Text>
          <StatusBadge status={order.status} />
        </View>
      </View>
    </TouchableOpacity>
  );
}

// ── Styles ──────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root:    { flex: 1, backgroundColor: Colors.bg },
  content: { padding: Spacing.md, paddingBottom: 100 },

  // Top bar
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
    marginTop: Spacing.sm,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  userName: {
    ...Typography.h3,
    color: Colors.textPrimary,
    marginTop: 1,
  },
  notifBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.soft,
  },
  notifBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: Colors.danger,
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  notifBadgeText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: '700',
  },

  // Hero card
  heroCard: {
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    ...Shadows.card,
  },
  heroCardTitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.75)',
    fontWeight: '500',
    marginBottom: 4,
  },
  heroCardAmount: {
    fontSize: 36,
    color: '#fff',
    fontWeight: '800',
    letterSpacing: -1.5,
    marginBottom: Spacing.md,
  },
  heroStats: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.15)',
    paddingTop: Spacing.sm,
  },
  heroStatDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  heroStatValue: {
    fontSize: 15,
    color: '#fff',
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  heroStatLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.65)',
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },

  // Quick actions
  quickRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  quickAction: {
    alignItems: 'center',
    flex: 1,
  },
  quickIcon: {
    width: 54,
    height: 54,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  quickLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: '500',
  },

  // Mini cards
  miniCards: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  miniCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    padding: 14,
    ...Shadows.soft,
  },
  miniIconWrap: {
    marginBottom: 8,
  },
  miniValue: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  miniLabel: {
    fontSize: 10,
    color: Colors.textMuted,
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },

  // Order rows
  orderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadows.soft,
  },
  orderName: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  orderRef: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
  orderAmount: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: -0.3,
  },

  // Empty state
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.lg,
  },
  emptyIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
    ...Shadows.soft,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 6,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 13,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
});