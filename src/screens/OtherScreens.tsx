import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, ScrollView,
  TouchableOpacity, RefreshControl, Alert,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import {
  ProductsAPI, CreditAPI, NotificationsAPI,
  RelationshipsAPI,
} from '../services/api';
import {
  Card, SectionHeader, Avatar, StatusBadge, Badge,
  Button, Input, EmptyState, LoadingScreen,
} from '../components/UI';
import { Colors, Spacing, Typography, Radii, Shadows, formatNaira, formatDate, timeAgo } from '../theme';

// ════════════════════════════════════════════════════════
// PRODUCTS SCREEN
// ════════════════════════════════════════════════════════
export function ProductsScreen({ navigation }: any) {
  const { user } = useAuth();
  const [products, setProducts]   = useState<any[]>([]);
  const [search, setSearch]       = useState('');
  const [loading, setLoading]     = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await ProductsAPI.list({ search: search || undefined });
      setProducts(res.data || []);
    } catch {}
    finally { setLoading(false); setRefreshing(false); }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(() => load(), 400);
    return () => clearTimeout(t);
  }, [search]);

  const onRefresh = () => { setRefreshing(true); load(); };

  if (loading && !refreshing) return <LoadingScreen/>;

  const isSupplier = user?.role === 'wholesaler';

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg }}>
      {/* Search bar */}
      <View style={styles.searchBar}>
        <Text style={styles.searchIcon}>🔍</Text>
        <Input
          placeholder="Search products…"
          value={search}
          onChangeText={setSearch}
          style={{ flex: 1, marginBottom: 0 }}
        />
      </View>

      <FlatList
        data={products}
        keyExtractor={i => String(i.id)}
        numColumns={2}
        columnWrapperStyle={{ gap: Spacing.sm }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary}/>}
        contentContainerStyle={{ padding: Spacing.md, gap: Spacing.sm, paddingBottom: 100 }}
        ListEmptyComponent={<EmptyState icon="📦" title="No products found"/>}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.productCard}
            activeOpacity={0.85}
            onPress={() => isSupplier
              ? navigation.navigate('EditProduct', { product: item })
              : null
            }
          >
            <View style={styles.productEmoji}>
              <Text style={{ fontSize: 28 }}>📦</Text>
            </View>
            <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
            <Text style={styles.productUnit}>{item.unit}</Text>
            <View style={styles.productPrices}>
              <View>
                <Text style={styles.priceLabel}>Cash</Text>
                <Text style={styles.priceValue}>{formatNaira(item.cash_price)}</Text>
              </View>
              <View style={styles.productPriceDivider}/>
              <View>
                <Text style={styles.priceLabel}>Credit</Text>
                <Text style={[styles.priceValue, { color: Colors.primary }]}>
                  {formatNaira(item.credit_price)}
                </Text>
              </View>
            </View>
            <View style={styles.stockRow}>
              <Text style={styles.stockText}>Stock: {item.stock_qty}</Text>
              {item.supplier_name && (
                <Text style={styles.stockText} numberOfLines={1}>{item.supplier_name}</Text>
              )}
            </View>
            {item.stock_qty === 0 && (
              <View style={styles.outOfStock}>
                <Text style={styles.outOfStockText}>Out of stock</Text>
              </View>
            )}
          </TouchableOpacity>
        )}
      />

      {isSupplier && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate('AddProduct')}
          activeOpacity={0.88}
        >
          <Text style={styles.fabText}>+ Add Product</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ── Add / Edit Product ─────────────────────────────────────────────
export function AddProductScreen({ route, navigation }: any) {
  const existing = route.params?.product;
  const [form, setForm] = useState({
    name: existing?.name ?? '',
    description: existing?.description ?? '',
    unit: existing?.unit ?? '',
    cash_price: String(existing?.cash_price ?? ''),
    credit_price: String(existing?.credit_price ?? ''),
    stock_qty: String(existing?.stock_qty ?? ''),
    category: existing?.category ?? '',
  });
  const [saving, setSaving] = useState(false);

  const set = (k: string) => (v: string) => setForm(f => ({ ...f, [k]: v }));

  const save = async () => {
    if (!form.name || !form.unit || !form.cash_price || !form.credit_price) {
      Alert.alert('Fill in required fields: name, unit, cash price, credit price');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        cash_price:   parseFloat(form.cash_price),
        credit_price: parseFloat(form.credit_price),
        stock_qty:    parseInt(form.stock_qty) || 0,
      };
      if (existing) {
        await ProductsAPI.update(existing.id, payload);
        Alert.alert('✅ Product updated');
      } else {
        await ProductsAPI.create(payload);
        Alert.alert('✅ Product added');
      }
      navigation.goBack();
    } catch (e: any) { Alert.alert('Error', e.message); }
    finally { setSaving(false); }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: Colors.bg }}
      contentContainerStyle={{ padding: Spacing.md, paddingBottom: 120 }}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.pageTitle}>{existing ? 'Edit Product' : 'Add Product'}</Text>
      <Input label="Product Name *"       placeholder="e.g. Indomie Noodles (Carton)" value={form.name}         onChangeText={set('name')} autoCapitalize="words" />
      <Input label="Description"          placeholder="70g × 40 packs"                value={form.description}  onChangeText={set('description')} multiline />
      <Input label="Unit *"               placeholder="carton / bag / piece"           value={form.unit}         onChangeText={set('unit')} />
      <Input label="Category"             placeholder="Food & Beverages"               value={form.category}     onChangeText={set('category')} autoCapitalize="words"/>
      <Input label="Cash Price (₦) *"     placeholder="4500"                           value={form.cash_price}   onChangeText={set('cash_price')}   keyboardType="numeric"/>
      <Input label="Credit Price (₦) *"   placeholder="4800"                           value={form.credit_price} onChangeText={set('credit_price')} keyboardType="numeric"/>
      <Input label="Stock Quantity"       placeholder="500"                            value={form.stock_qty}    onChangeText={set('stock_qty')} keyboardType="number-pad"/>
      <Button label={existing ? 'Save Changes' : 'Add Product'} onPress={save} loading={saving}/>
    </ScrollView>
  );
}

// ════════════════════════════════════════════════════════
// CREDIT ACCOUNTS SCREEN
// ════════════════════════════════════════════════════════
export function CreditAccountsScreen({ navigation }: any) {
  const { user } = useAuth();
  const [accounts, setAccounts]   = useState<any[]>([]);
  const [loading, setLoading]     = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await CreditAPI.list();
      setAccounts(res.data || []);
    } catch {}
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(); }, []);
  const onRefresh = () => { setRefreshing(true); load(); };

  if (loading) return <LoadingScreen/>;

  const isSupplier = user?.role === 'wholesaler';
  const totalBalance = accounts.reduce((s, a) => s + parseFloat(a.current_balance || 0), 0);
  const totalOverdue = accounts.reduce((s, a) => s + parseFloat(a.overdue_amount || 0), 0);

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg }}>
      {/* Summary header */}
      <View style={styles.creditHeader}>
        <View style={styles.creditStat}>
          <Text style={styles.creditStatLabel}>
            {isSupplier ? 'Total Receivables' : 'Total Owed'}
          </Text>
          <Text style={styles.creditStatValue}>{formatNaira(totalBalance)}</Text>
        </View>
        {totalOverdue > 0 && (
          <View style={[styles.creditStat, { backgroundColor: Colors.dangerLight }]}>
            <Text style={[styles.creditStatLabel, { color: Colors.danger }]}>Overdue</Text>
            <Text style={[styles.creditStatValue, { color: Colors.danger }]}>{formatNaira(totalOverdue)}</Text>
          </View>
        )}
      </View>

      <FlatList
        data={accounts}
        keyExtractor={i => String(i.id)}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary}/>}
        contentContainerStyle={{ padding: Spacing.md, gap: Spacing.sm, paddingBottom: 100 }}
        ListEmptyComponent={<EmptyState icon="💳" title="No credit accounts" subtitle="Link with a trading partner to get started"/>}
        renderItem={({ item }) => {
          const name = isSupplier
            ? item.buyer_business || item.buyer_name
            : item.supplier_business || item.supplier_name;
          const pct = item.credit_limit > 0
            ? Math.min(100, (item.current_balance / item.credit_limit) * 100)
            : 0;
          return (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => navigation.navigate('AccountDetail', { accountId: item.id })}
            >
              <View style={styles.accountCard}>
                <View style={styles.accountTop}>
                  <Avatar name={name || '?'} size={44}/>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={styles.accountName} numberOfLines={1}>{name}</Text>
                    <Text style={styles.accountSub}>
                      {isSupplier ? item.buyer_phone : item.supplier_phone}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.accountBalance}>{formatNaira(item.current_balance)}</Text>
                    {item.overdue_amount > 0 && (
                      <Text style={styles.accountOverdue}>⚠️ {formatNaira(item.overdue_amount)}</Text>
                    )}
                  </View>
                </View>

                {/* Credit utilisation bar */}
                {item.credit_limit > 0 && (
                  <View style={styles.progressRow}>
                    <View style={styles.progressTrack}>
                      <View style={[
                        styles.progressFill,
                        { width: `${pct}%` as any },
                        pct > 80 && { backgroundColor: Colors.danger },
                      ]}/>
                    </View>
                    <Text style={styles.progressLabel}>
                      {formatNaira(item.current_balance)} / {formatNaira(item.credit_limit)}
                    </Text>
                  </View>
                )}

                <View style={styles.accountStats}>
                  <MiniStat label="Orders" value={String(item.total_orders || 0)}/>
                  <MiniStat label="Paid"   value={formatNaira(item.total_paid || 0)}/>
                  <StatusBadge status={item.status}/>
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

// ── Account Detail ────────────────────────────────────────────────
export function AccountDetailScreen({ route, navigation }: any) {
  const { accountId } = route.params;
  const { user }  = useAuth();
  const [account, setAccount]       = useState<any>(null);
  const [txns,    setTxns]          = useState<any[]>([]);
  const [loading, setLoading]       = useState(true);
  const [acting,  setActing]        = useState(false);

  const load = async () => {
    try {
      const [aRes, tRes] = await Promise.all([
        CreditAPI.get(accountId),
        CreditAPI.transactions(accountId),
      ]);
      setAccount(aRes.data);
      setTxns(tRes.data || []);
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  if (loading) return <LoadingScreen/>;
  if (!account) return <EmptyState icon="❌" title="Account not found"/>;

  const isSupplier = user?.role === 'wholesaler';
  const partnerName = isSupplier
    ? account.buyer_business || account.buyer_name
    : account.supplier_business || account.supplier_name;

  const handleFreeze = async () => {
    setActing(true);
    try {
      if (account.status === 'frozen') {
        await CreditAPI.unfreeze(accountId);
        Alert.alert('Account unfrozen');
      } else {
        await CreditAPI.freeze(accountId);
        Alert.alert('Account frozen');
      }
      load();
    } catch (e: any) { Alert.alert('Error', e.message); }
    finally { setActing(false); }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: Colors.bg }}
      contentContainerStyle={{ padding: Spacing.md, paddingBottom: 100 }}
    >
      {/* Balance hero */}
      <View style={styles.amountHero}>
        <Avatar name={partnerName || '?'} size={52} color="#fff"/>
        <Text style={[styles.amountLabel, { marginTop: 12 }]}>{partnerName}</Text>
        <Text style={styles.amountValue}>{formatNaira(account.current_balance)}</Text>
        {account.overdue_amount > 0 && (
          <Text style={{ color: '#FFB3B3', fontSize: 13, marginTop: 4 }}>
            ⚠️ Overdue: {formatNaira(account.overdue_amount)}
          </Text>
        )}
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <MiniStat label="Credit Limit"  value={formatNaira(account.credit_limit)}/>
        <MiniStat label="Total Orders"  value={String(account.total_orders || 0)}/>
        <MiniStat label="Total Paid"    value={formatNaira(account.total_paid)}/>
      </View>

      {/* Ledger */}
      <SectionHeader title="Transaction History"/>
      {txns.length === 0
        ? <EmptyState icon="📋" title="No transactions yet"/>
        : txns.map(t => (
            <View key={t.id} style={styles.txnRow}>
              <View style={[
                styles.txnDot,
                { backgroundColor: t.type === 'credit' ? Colors.accent : Colors.danger }
              ]}/>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.txnDesc} numberOfLines={1}>{t.description || t.type}</Text>
                <Text style={styles.txnDate}>{formatDate(t.created_at)}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={[
                  styles.txnAmount,
                  { color: t.type === 'credit' ? Colors.accent : Colors.danger }
                ]}>
                  {t.type === 'credit' ? '−' : '+'}{formatNaira(t.amount)}
                </Text>
                <Text style={styles.txnBalance}>Bal: {formatNaira(t.balance_after)}</Text>
              </View>
            </View>
          ))
      }

      {/* Freeze/unfreeze (supplier only) */}
      {isSupplier && (
        <Button
          label={account.status === 'frozen' ? '🔓 Unfreeze Account' : '🔒 Freeze Account'}
          onPress={handleFreeze}
          variant={account.status === 'frozen' ? 'secondary' : 'danger'}
          loading={acting}
          style={{ marginTop: Spacing.md }}
        />
      )}
    </ScrollView>
  );
}

// ════════════════════════════════════════════════════════
// NOTIFICATIONS SCREEN
// ════════════════════════════════════════════════════════
export function NotificationsScreen({ navigation }: any) {
  const [notifs, setNotifs]       = useState<any[]>([]);
  const [loading, setLoading]     = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await NotificationsAPI.list();
      setNotifs(res.data || []);
    } catch {}
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(); }, []);
  const onRefresh = () => { setRefreshing(true); load(); };

  const markAll = async () => {
    await NotificationsAPI.markAllRead();
    load();
  };

  if (loading) return <LoadingScreen/>;

  const typeEmoji: Record<string, string> = {
    ORDER_PLACED:    '🛒', ORDER_CONFIRMED:  '✅', ORDER_DISPATCHED: '📦',
    ORDER_DELIVERED: '🎉', ORDER_CANCELLED:  '❌', PAYMENT_SUBMITTED:'💰',
    PAYMENT_CONFIRMED:'✅', PAYMENT_REJECTED: '❌', PAYMENT_DUE_SOON: '⏰',
    PAYMENT_OVERDUE: '🚨', DISPUTE_OPENED:   '⚠️', DISPUTE_RESOLVED: '✅',
    LINK_REQUEST:    '🤝', LINK_ACCEPTED:    '🎉', ACCOUNT_FROZEN:   '🔒',
    WELCOME:         '👋', KYC_UPDATE:       '📋',
  };

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg }}>
      <View style={styles.notifHeader}>
        <Text style={styles.pageTitle}>Notifications</Text>
        <TouchableOpacity onPress={markAll}>
          <Text style={{ color: Colors.primary, fontSize: 13, fontWeight: '600' }}>Mark all read</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={notifs}
        keyExtractor={i => String(i.id)}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary}/>}
        contentContainerStyle={{ padding: Spacing.md, gap: Spacing.sm, paddingBottom: 100 }}
        ListEmptyComponent={<EmptyState icon="🔔" title="You're all caught up!" subtitle="No new notifications"/>}
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={async () => {
              if (!item.read_at) {
                await NotificationsAPI.markRead(item.id);
                load();
              }
            }}
          >
            <View style={[styles.notifCard, !item.read_at && styles.notifCardUnread]}>
              <View style={styles.notifEmoji}>
                <Text style={{ fontSize: 22 }}>{typeEmoji[item.type] || '🔔'}</Text>
                {!item.read_at && <View style={styles.unreadDot}/>}
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={[styles.notifTitle, !item.read_at && { fontWeight: '700' }]}>
                  {item.title}
                </Text>
                <Text style={styles.notifBody} numberOfLines={2}>{item.body}</Text>
                <Text style={styles.notifTime}>{timeAgo(item.created_at)}</Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

// ════════════════════════════════════════════════════════
// PROFILE SCREEN
// ════════════════════════════════════════════════════════
export function ProfileScreen({ navigation }: any) {
  const { user, logout, refreshUser } = useAuth();
  const [relationships, setRelationships] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    RelationshipsAPI.list().then(r => setRelationships(r.data || [])).catch(() => {});
  }, []);

  const handleLogout = () => {
    Alert.alert('Sign out?', 'You will need to log in again.', [
      { text: 'Cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: Colors.bg }}
      contentContainerStyle={{ padding: Spacing.md, paddingBottom: 120 }}
    >
      {/* Profile hero */}
      <View style={styles.profileHero}>
        <Avatar name={user?.name ?? 'U'} size={80}/>
        <Text style={styles.profileName}>{user?.business_name || user?.name}</Text>
        <Text style={styles.profileRole}>{user?.role}</Text>
        <View style={styles.profileBadgeRow}>
          <Badge
            label={user?.kyc_status || 'pending'}
            variant={user?.kyc_status === 'verified' ? 'success' : 'warning'}
          />
          <Badge
            label={`⭐ ${user?.trust_score ?? 5}/10`}
            variant="info"
          />
        </View>
      </View>

      {/* Info card */}
      <Card style={{ marginBottom: Spacing.md }}>
        {user?.email && <InfoRow icon="📧" label="Email"  value={user.email}/>}
        {user?.phone && <InfoRow icon="📱" label="Phone"  value={user.phone}/>}
        {user?.state && <InfoRow icon="📍" label="State"  value={user.state}/>}
      </Card>

      {/* Relationships */}
      <SectionHeader
        title="Trading Partners"
        actionLabel="Manage"
        onAction={() => navigation.navigate('Relationships')}
      />
      <Card style={{ marginBottom: Spacing.lg }}>
        {relationships.length === 0
          ? <Text style={{ color: Colors.textMuted, fontSize: 13 }}>No partners linked yet</Text>
          : relationships.slice(0, 3).map((r, i) => {
              const name = user?.role === 'wholesaler'
                ? r.retailer_business || r.retailer_name
                : r.supplier_business || r.supplier_name;
              return (
                <View key={r.id}>
                  {i > 0 && <View style={{ height: 1, backgroundColor: Colors.borderLight, marginVertical: 6 }}/>}
                  <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 4 }}>
                    <Avatar name={name || '?'} size={32}/>
                    <Text style={{ flex: 1, fontSize: 13, fontWeight: '500', color: Colors.textPrimary, marginLeft: 8 }} numberOfLines={1}>
                      {name}
                    </Text>
                    <StatusBadge status={r.status}/>
                  </View>
                </View>
              );
            })
        }
      </Card>

      {/* Actions */}
      <Button
        label="✏️  Edit Profile"
        variant="secondary"
        onPress={() => navigation.navigate('EditProfile')}
        style={{ marginBottom: Spacing.sm }}
      />
      <Button
        label="🔒  Change Password"
        variant="ghost"
        onPress={() => navigation.navigate('ChangePassword')}
        style={{ marginBottom: Spacing.sm }}
      />
      <Button
        label="Sign Out"
        variant="danger"
        onPress={handleLogout}
        style={{ marginTop: Spacing.sm }}
      />
    </ScrollView>
  );
}

// ── Helpers ──────────────────────────────────────────────────────
function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.textPrimary, letterSpacing: -0.3 }}>
        {value}
      </Text>
      <Text style={{ fontSize: 10, color: Colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.3, marginTop: 2 }}>
        {label}
      </Text>
    </View>
  );
}

function InfoRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8 }}>
      <Text style={{ fontSize: 16, marginRight: 10 }}>{icon}</Text>
      <Text style={{ fontSize: 12, color: Colors.textMuted, width: 60 }}>{label}</Text>
      <Text style={{ fontSize: 14, color: Colors.textPrimary, fontWeight: '500', flex: 1 }} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pageTitle: { ...Typography.h1, color: Colors.textPrimary, marginBottom: Spacing.lg },

  // Products
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    gap: Spacing.sm,
  },
  searchIcon: { fontSize: 16, marginTop: -16 },

  productCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    ...Shadows.soft,
  },
  productEmoji: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: Colors.primaryBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  productName:  { fontSize: 13, fontWeight: '600', color: Colors.textPrimary, lineHeight: 18 },
  productUnit:  { fontSize: 11, color: Colors.textMuted, marginTop: 2, marginBottom: Spacing.sm },
  productPrices: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  productPriceDivider: {
    width: 1,
    height: 28,
    backgroundColor: Colors.borderLight,
    marginHorizontal: 8,
  },
  priceLabel: { fontSize: 9, color: Colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.4 },
  priceValue: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary, marginTop: 1 },
  stockRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  stockText: { fontSize: 10, color: Colors.textMuted },
  outOfStock: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: Colors.danger,
    borderRadius: Radii.full,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  outOfStockText: { fontSize: 9, color: '#fff', fontWeight: '700' },

  fab: {
    position: 'absolute',
    bottom: 30,
    right: Spacing.md,
    backgroundColor: Colors.primary,
    borderRadius: Radii.full,
    paddingHorizontal: 22,
    paddingVertical: 14,
    ...Shadows.card,
  },
  fabText: { color: '#fff', fontWeight: '700', fontSize: 14 },

  // Credit accounts
  creditHeader: {
    flexDirection: 'row',
    gap: Spacing.sm,
    padding: Spacing.md,
    paddingBottom: 0,
  },
  creditStat: {
    flex: 1,
    backgroundColor: Colors.primaryBg,
    borderRadius: Radii.lg,
    padding: Spacing.md,
  },
  creditStatLabel: {
    fontSize: 11,
    color: Colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  creditStatValue: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.primary,
    letterSpacing: -0.5,
    marginTop: 2,
  },
  accountCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    ...Shadows.soft,
  },
  accountTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  accountName:    { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  accountSub:     { fontSize: 11, color: Colors.textMuted, marginTop: 1 },
  accountBalance: { fontSize: 16, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -0.5 },
  accountOverdue: { fontSize: 11, color: Colors.danger, marginTop: 2 },
  progressRow:    { marginBottom: Spacing.sm },
  progressTrack: {
    height: 5,
    backgroundColor: Colors.borderLight,
    borderRadius: Radii.full,
    marginBottom: 4,
  },
  progressFill: {
    height: 5,
    backgroundColor: Colors.primary,
    borderRadius: Radii.full,
  },
  progressLabel:  { fontSize: 10, color: Colors.textMuted },
  accountStats:   { flexDirection: 'row', gap: Spacing.md, alignItems: 'center' },

  amountHero: {
    backgroundColor: Colors.primary,
    borderRadius: Radii.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  amountLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  amountValue: {
    fontSize: 36,
    color: '#fff',
    fontWeight: '800',
    letterSpacing: -1.5,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    ...Shadows.soft,
  },
  txnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  txnDot: { width: 10, height: 10, borderRadius: 5 },
  txnDesc: { fontSize: 13, fontWeight: '500', color: Colors.textPrimary },
  txnDate: { fontSize: 11, color: Colors.textMuted, marginTop: 1 },
  txnAmount: { fontSize: 14, fontWeight: '700', letterSpacing: -0.3 },
  txnBalance: { fontSize: 10, color: Colors.textMuted, marginTop: 1 },

  // Notifications
  notifHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.md,
    paddingBottom: 0,
  },
  notifCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    ...Shadows.soft,
  },
  notifCardUnread: {
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
  },
  notifEmoji: { width: 44, height: 44, borderRadius: 14, backgroundColor: Colors.primaryBg, alignItems: 'center', justifyContent: 'center' },
  unreadDot: { position: 'absolute', top: 2, right: 2, width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.danger },
  notifTitle: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary, marginBottom: 3 },
  notifBody:  { fontSize: 12, color: Colors.textSecondary, lineHeight: 17 },
  notifTime:  { fontSize: 10, color: Colors.textMuted, marginTop: 4 },

  // Profile
  profileHero: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  profileName: { ...Typography.h2, color: Colors.textPrimary, marginTop: 14, textAlign: 'center' },
  profileRole: {
    fontSize: 12,
    color: Colors.textSecondary,
    textTransform: 'capitalize',
    fontWeight: '500',
    marginTop: 2,
    letterSpacing: 0.5,
  },
  profileBadgeRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
});
