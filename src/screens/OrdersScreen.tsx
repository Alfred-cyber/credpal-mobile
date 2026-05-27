import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, RefreshControl, Alert, TextInput,
  ScrollView,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { OrdersAPI, RelationshipsAPI, ProductsAPI } from '../services/api';
import {
  Card, SectionHeader, Avatar, StatusBadge,
  Badge, Button, Input, EmptyState, LoadingScreen,
} from '../components/UI';
import { Colors, Spacing, Typography, Radii, Shadows, formatNaira, formatDate } from '../theme';

// ── ORDERS LIST ──────────────────────────────────────────────────
export function OrdersScreen({ navigation }: any) {
  const { user } = useAuth();
  const [orders, setOrders]       = useState<any[]>([]);
  const [filter, setFilter]       = useState('');
  const [loading, setLoading]     = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const FILTERS = ['', 'pending', 'confirmed', 'dispatched', 'delivered', 'cancelled'];

  const load = useCallback(async (status?: string) => {
    try {
      const res = await OrdersAPI.list({ status: status || undefined });
      setOrders(res.data || []);
    } catch {}
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(filter); }, [filter]);

  const onRefresh = () => { setRefreshing(true); load(filter); };

  if (loading) return <LoadingScreen />;

  const isSupplier = user?.role === 'wholesaler';

  return (
    <View style={styles.root}>
      {/* Filter chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {FILTERS.map(f => (
          <TouchableOpacity
            key={f || 'all'}
            onPress={() => setFilter(f)}
            style={[styles.chip, filter === f && styles.chipActive]}
          >
            <Text style={[styles.chipText, filter === f && styles.chipTextActive]}>
              {f || 'All'}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={orders}
        keyExtractor={i => String(i.id)}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary}/>}
        contentContainerStyle={{ padding: Spacing.md, paddingBottom: 100 }}
        ListEmptyComponent={<EmptyState icon="🛒" title="No orders found" subtitle="Orders will appear here once placed" />}
        ItemSeparatorComponent={() => <View style={{ height: Spacing.sm }}/>}
        renderItem={({ item }) => {
          const name = isSupplier
            ? item.buyer_business || item.buyer_name
            : item.supplier_business || item.supplier_name;
          return (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => navigation.navigate('OrderDetail', { orderId: item.id })}
            >
              <View style={styles.orderCard}>
                <View style={styles.orderTop}>
                  <Text style={styles.orderRef}>{item.order_ref}</Text>
                  <StatusBadge status={item.status} />
                </View>
                <View style={styles.orderMid}>
                  <Avatar name={name || '?'} size={36}/>
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={styles.orderName} numberOfLines={1}>{name}</Text>
                    <Text style={styles.orderDate}>{formatDate(item.created_at)}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.orderAmount}>{formatNaira(item.total_amount)}</Text>
                    {item.due_date && (
                      <Text style={styles.orderDue}>Due {formatDate(item.due_date)}</Text>
                    )}
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
      />

      {/* FAB — retailer only */}
      {!isSupplier && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate('PlaceOrder')}
          activeOpacity={0.88}
        >
          <Text style={styles.fabText}>+ New Order</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ── ORDER DETAIL ─────────────────────────────────────────────────
export function OrderDetailScreen({ route, navigation }: any) {
  const { orderId } = route.params;
  const { user } = useAuth();
  const [order, setOrder]   = useState<any>(null);
  const [otp, setOtp]       = useState('');
  const [loading, setLoading] = useState(true);
  const [acting, setActing]   = useState(false);

  const load = async () => {
    try {
      const res = await OrdersAPI.get(orderId);
      setOrder(res.data);
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  if (loading) return <LoadingScreen />;
  if (!order)  return <EmptyState icon="❌" title="Order not found"/>;

  const isSupplier = user?.role === 'wholesaler';

  const handleConfirm = async () => {
    setActing(true);
    try {
      await OrdersAPI.confirm(order.id);
      load();
      Alert.alert('✅ Order confirmed');
    } catch (e: any) { Alert.alert('Error', e.message); }
    finally { setActing(false); }
  };

  const handleDispatch = async () => {
    setActing(true);
    try {
      const res = await OrdersAPI.dispatch(order.id);
      Alert.alert('📦 Order dispatched', `Delivery OTP: ${res.data.otp}\n\nShare this with the buyer to confirm receipt.`);
      load();
    } catch (e: any) { Alert.alert('Error', e.message); }
    finally { setActing(false); }
  };

  const handleDeliver = async () => {
    if (!otp || otp.length !== 6) {
      Alert.alert('Enter OTP', 'Please enter the 6-digit delivery OTP.');
      return;
    }
    setActing(true);
    try {
      await OrdersAPI.confirmDelivery(order.id, otp);
      Alert.alert('✅ Delivery confirmed!', 'The debt has been recorded on your account.');
      load();
    } catch (e: any) { Alert.alert('Error', e.message); }
    finally { setActing(false); }
  };

  const handleCancel = () => {
    Alert.alert('Cancel order?', 'This cannot be undone.', [
      { text: 'Back' },
      { text: 'Cancel Order', style: 'destructive', onPress: async () => {
        try { await OrdersAPI.cancel(order.id); load(); }
        catch (e: any) { Alert.alert('Error', e.message); }
      }},
    ]);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: Colors.bg }}
      contentContainerStyle={{ padding: Spacing.md, paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.detailHeader}>
        <View>
          <Text style={styles.orderRef}>{order.order_ref}</Text>
          <Text style={styles.orderDate}>{formatDate(order.created_at)}</Text>
        </View>
        <StatusBadge status={order.status}/>
      </View>

      {/* Amount hero */}
      <View style={styles.amountHero}>
        <Text style={styles.amountLabel}>Order Total</Text>
        <Text style={styles.amountValue}>{formatNaira(order.total_amount)}</Text>
        {order.due_date && (
          <Text style={styles.amountDue}>Due {formatDate(order.due_date)}</Text>
        )}
      </View>

      {/* Parties */}
      <SectionHeader title="Parties"/>
      <Card style={{ marginBottom: Spacing.md }}>
        <PartyRow label="Supplier" name={order.supplier_business || order.supplier_name} phone={order.supplier_phone}/>
        <View style={styles.divider}/>
        <PartyRow label="Buyer"    name={order.buyer_business    || order.buyer_name}    phone={order.buyer_phone}/>
      </Card>

      {/* Items */}
      <SectionHeader title="Items"/>
      <Card style={{ marginBottom: Spacing.md }}>
        {order.items?.map((item: any, idx: number) => (
          <View key={idx}>
            <View style={styles.itemRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemName}>{item.product_name}</Text>
                <Text style={styles.itemSub}>{item.qty} {item.unit} × {formatNaira(item.unit_price)}</Text>
              </View>
              <Text style={styles.itemTotal}>{formatNaira(item.line_total)}</Text>
            </View>
            {idx < order.items.length - 1 && <View style={styles.divider}/>}
          </View>
        ))}
        <View style={[styles.divider, { marginVertical: 8 }]}/>
        <View style={styles.itemRow}>
          <Text style={{ fontWeight: '700', color: Colors.textPrimary }}>Total</Text>
          <Text style={{ fontWeight: '800', color: Colors.primary, fontSize: 16 }}>
            {formatNaira(order.total_amount)}
          </Text>
        </View>
      </Card>

      {/* Notes */}
      {order.notes && (
        <>
          <SectionHeader title="Notes"/>
          <Card style={{ marginBottom: Spacing.md }}>
            <Text style={{ color: Colors.textSecondary, fontSize: 14 }}>{order.notes}</Text>
          </Card>
        </>
      )}

      {/* Actions */}
      {order.status === 'pending' && isSupplier && (
        <Button label="✅ Confirm Order" onPress={handleConfirm} loading={acting} style={{ marginBottom: Spacing.sm }}/>
      )}
      {order.status === 'confirmed' && isSupplier && (
        <Button label="📦 Mark Dispatched" onPress={handleDispatch} loading={acting} style={{ marginBottom: Spacing.sm }}/>
      )}
      {order.status === 'dispatched' && !isSupplier && (
        <View style={{ marginBottom: Spacing.sm }}>
          <Input
            label="Delivery OTP (6 digits)"
            placeholder="Enter OTP from supplier"
            value={otp}
            onChangeText={setOtp}
            keyboardType="number-pad"
          />
          <Button label="✅ Confirm Delivery" onPress={handleDeliver} loading={acting}/>
        </View>
      )}
      {['pending', 'confirmed'].includes(order.status) && (
        <Button label="Cancel Order" onPress={handleCancel} variant="danger" style={{ marginBottom: Spacing.sm }}/>
      )}
    </ScrollView>
  );
}

// ── PLACE ORDER SCREEN ───────────────────────────────────────────
export function PlaceOrderScreen({ navigation }: any) {
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [selectedSupplier, setSelectedSupplier] = useState<any>(null);
  const [products, setProducts]   = useState<any[]>([]);
  const [cart, setCart]           = useState<Record<number, number>>({});
  const [dueDate, setDueDate]     = useState('');
  const [notes, setNotes]         = useState('');
  const [loading, setLoading]     = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      const res = await RelationshipsAPI.list();
      const active = (res.data || []).filter((r: any) => r.status === 'active');
      setSuppliers(active);
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    if (!selectedSupplier) return;
    (async () => {
      const res = await ProductsAPI.list({ });
      setProducts((res.data || []).filter((p: any) => p.supplier_id === selectedSupplier.supplier_id));
    })();
  }, [selectedSupplier]);

  const addToCart = (productId: number) =>
    setCart(c => ({ ...c, [productId]: (c[productId] || 0) + 1 }));

  const removeFromCart = (productId: number) =>
    setCart(c => {
      const next = { ...c };
      if (next[productId] > 1) next[productId]--;
      else delete next[productId];
      return next;
    });

  const cartItems = products.filter(p => cart[p.id]);
  const total = cartItems.reduce((s, p) => s + p.credit_price * (cart[p.id] || 0), 0);

  const submit = async () => {
    if (!selectedSupplier) { Alert.alert('Select a supplier first'); return; }
    if (cartItems.length === 0) { Alert.alert('Add items to your cart'); return; }
    if (!dueDate) { Alert.alert('Enter a due date (YYYY-MM-DD)'); return; }

    setSubmitting(true);
    try {
      await OrdersAPI.create({
        supplier_id: selectedSupplier.supplier_id,
        due_date: dueDate,
        notes,
        items: cartItems.map(p => ({ product_id: p.id, qty: cart[p.id] })),
      });
      Alert.alert('✅ Order placed!', 'Your supplier has been notified.', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (e: any) { Alert.alert('Error', e.message); }
    finally { setSubmitting(false); }
  };

  if (loading) return <LoadingScreen/>;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: Colors.bg }}
      contentContainerStyle={{ padding: Spacing.md, paddingBottom: 120 }}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.pageTitle}>Place Order</Text>

      {/* Supplier picker */}
      <SectionHeader title="Select Supplier"/>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: Spacing.md }}>
        {suppliers.map(s => (
          <TouchableOpacity
            key={s.id}
            onPress={() => setSelectedSupplier(s)}
            style={[
              styles.supplierChip,
              selectedSupplier?.id === s.id && styles.supplierChipActive,
            ]}
          >
            <Text style={[
              styles.supplierChipText,
              selectedSupplier?.id === s.id && { color: Colors.primary }
            ]}>
              {s.supplier_business || s.supplier_name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Products */}
      {selectedSupplier && <>
        <SectionHeader title="Products"/>
        {products.map(p => (
          <View key={p.id} style={styles.productRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.productName}>{p.name}</Text>
              <Text style={styles.productSub}>{p.unit} · Stock: {p.stock_qty}</Text>
              <Text style={styles.productPrice}>{formatNaira(p.credit_price)} on credit</Text>
            </View>
            <View style={styles.qtyRow}>
              <TouchableOpacity onPress={() => removeFromCart(p.id)} style={styles.qtyBtn}>
                <Text style={styles.qtyBtnText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.qtyValue}>{cart[p.id] || 0}</Text>
              <TouchableOpacity onPress={() => addToCart(p.id)} style={[styles.qtyBtn, styles.qtyBtnAdd]}>
                <Text style={[styles.qtyBtnText, { color: '#fff' }]}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </>}

      {/* Order details */}
      <Input
        label="Due Date"
        placeholder="YYYY-MM-DD  e.g. 2025-08-30"
        value={dueDate}
        onChangeText={setDueDate}
      />
      <Input
        label="Notes (optional)"
        placeholder="Any delivery instructions…"
        value={notes}
        onChangeText={setNotes}
        multiline
      />

      {/* Cart summary */}
      {cartItems.length > 0 && (
        <View style={styles.cartSummary}>
          <Text style={styles.cartLabel}>{cartItems.length} item(s)</Text>
          <Text style={styles.cartTotal}>{formatNaira(total)}</Text>
        </View>
      )}

      <Button
        label={`Place Order · ${formatNaira(total)}`}
        onPress={submit}
        loading={submitting}
        disabled={cartItems.length === 0 || !selectedSupplier}
      />
    </ScrollView>
  );
}

// ── Helpers ──────────────────────────────────────────────────────
function PartyRow({ label, name, phone }: any) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 6 }}>
      <Avatar name={name || '?'} size={36}/>
      <View style={{ marginLeft: 10, flex: 1 }}>
        <Text style={{ fontSize: 11, color: Colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</Text>
        <Text style={{ fontSize: 14, fontWeight: '600', color: Colors.textPrimary }}>{name}</Text>
        {phone && <Text style={{ fontSize: 12, color: Colors.textSecondary }}>{phone}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },

  filterRow: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Radii.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.textSecondary,
    textTransform: 'capitalize',
  },
  chipTextActive: { color: '#fff' },

  orderCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    ...Shadows.soft,
  },
  orderTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  orderMid: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  orderRef: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: 0.3,
  },
  orderName: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  orderDate: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 1,
  },
  orderAmount: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: -0.3,
  },
  orderDue: {
    fontSize: 10,
    color: Colors.warning,
    marginTop: 2,
  },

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
  fabText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },

  // Detail
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  amountHero: {
    backgroundColor: Colors.primary,
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    alignItems: 'center',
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
  amountDue: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.65)',
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: 4,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  itemSub: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
  itemTotal: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },

  // Place order
  pageTitle: {
    ...Typography.h1,
    marginBottom: Spacing.lg,
    color: Colors.textPrimary,
  },
  supplierChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: Radii.full,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
    marginRight: Spacing.sm,
  },
  supplierChipActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryBg,
  },
  supplierChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadows.soft,
  },
  productName: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  productSub: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 1,
  },
  productPrice: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: '600',
    marginTop: 4,
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  qtyBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  qtyBtnAdd: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  qtyBtnText: {
    fontSize: 18,
    color: Colors.textPrimary,
    lineHeight: 22,
  },
  qtyValue: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
    minWidth: 24,
    textAlign: 'center',
  },
  cartSummary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.primaryBg,
    borderRadius: Radii.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  cartLabel: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '500',
  },
  cartTotal: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.primary,
    letterSpacing: -0.5,
  },
});
