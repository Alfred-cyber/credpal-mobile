import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, RefreshControl, Alert, ScrollView,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { PaymentsAPI, CreditAPI, RelationshipsAPI } from '../services/api';
import {
  Card, SectionHeader, Avatar, StatusBadge,
  Button, Input, EmptyState, LoadingScreen,
} from '../components/UI';
import { Colors, Spacing, Typography, Radii, Shadows, formatNaira, formatDate } from '../theme';

// ── PAYMENTS LIST ────────────────────────────────────────────────
export function PaymentsScreen({ navigation }: any) {
  const { user } = useAuth();
  const [payments, setPayments]   = useState<any[]>([]);
  const [loading, setLoading]     = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter]       = useState('');

  const load = useCallback(async () => {
    try {
      const res = await PaymentsAPI.list({ status: filter || undefined });
      setPayments(res.data || []);
    } catch {}
    finally { setLoading(false); setRefreshing(false); }
  }, [filter]);

  useEffect(() => { load(); }, [filter]);
  const onRefresh = () => { setRefreshing(true); load(); };

  if (loading) return <LoadingScreen />;

  const isSupplier = user?.role === 'wholesaler';

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg }}>
      {/* Filter row */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, gap: Spacing.sm }}
      >
        {['', 'pending', 'confirmed', 'rejected'].map(f => (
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
        data={payments}
        keyExtractor={i => String(i.id)}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary}/>}
        contentContainerStyle={{ padding: Spacing.md, paddingBottom: 100 }}
        ListEmptyComponent={<EmptyState icon="💰" title="No payments yet" subtitle="Payment records will appear here"/>}
        ItemSeparatorComponent={() => <View style={{ height: Spacing.sm }}/>}
        renderItem={({ item }) => {
          const name = isSupplier
            ? item.buyer_business || item.buyer_name
            : item.supplier_business || item.supplier_name;
          return (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => navigation.navigate('PaymentDetail', { paymentId: item.id })}
            >
              <View style={styles.paymentCard}>
                <View style={styles.paymentLeft}>
                  <Avatar name={name || '?'} size={44}/>
                  <View style={{ marginLeft: 12, flex: 1 }}>
                    <Text style={styles.paymentName} numberOfLines={1}>{name}</Text>
                    <Text style={styles.paymentRef}>{item.payment_ref}</Text>
                    <Text style={styles.paymentDate}>{formatDate(item.created_at)}</Text>
                  </View>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 6 }}>
                  <Text style={styles.paymentAmount}>{formatNaira(item.amount)}</Text>
                  <StatusBadge status={item.status}/>
                  <Text style={styles.paymentMethod}>{item.method.replace('_', ' ')}</Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
      />

      {!isSupplier && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate('MakePayment')}
          activeOpacity={0.88}
        >
          <Text style={styles.fabText}>+ Make Payment</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ── PAYMENT DETAIL ───────────────────────────────────────────────
export function PaymentDetailScreen({ route, navigation }: any) {
  const { paymentId } = route.params;
  const { user } = useAuth();
  const [payment, setPayment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [acting, setActing]   = useState(false);

  const load = async () => {
    try {
      const res = await PaymentsAPI.get(paymentId);
      setPayment(res.data);
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  if (loading) return <LoadingScreen/>;
  if (!payment) return <EmptyState icon="❌" title="Payment not found"/>;

  const isSupplier = user?.role === 'wholesaler';

  const handleConfirm = async () => {
    setActing(true);
    try {
      await PaymentsAPI.confirm(payment.id);
      Alert.alert('✅ Payment confirmed', 'Credit account has been updated.');
      load();
    } catch (e: any) { Alert.alert('Error', e.message); }
    finally { setActing(false); }
  };

  const handleReject = () => {
    Alert.prompt(
      'Reject payment',
      'Enter rejection reason:',
      async (reason) => {
        if (!reason) return;
        setActing(true);
        try {
          await PaymentsAPI.reject(payment.id, reason);
          Alert.alert('Payment rejected');
          load();
        } catch (e: any) { Alert.alert('Error', e.message); }
        finally { setActing(false); }
      }
    );
  };

  const methodEmoji: Record<string, string> = {
    cash: '💵', bank_transfer: '🏦', pos: '💳', mobile_money: '📱',
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: Colors.bg }}
      contentContainerStyle={{ padding: Spacing.md, paddingBottom: 100 }}
    >
      {/* Amount hero */}
      <View style={[styles.amountHero, payment.status === 'confirmed' && { backgroundColor: Colors.accent }]}>
        <Text style={styles.amountLabel}>Payment Amount</Text>
        <Text style={styles.amountValue}>{formatNaira(payment.amount)}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }}>
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 14 }}>
            {methodEmoji[payment.method] || '💳'} {payment.method.replace('_', ' ')}
          </Text>
        </View>
      </View>

      {/* Status card */}
      <Card style={{ marginBottom: Spacing.md }}>
        <DetailRow label="Reference"  value={payment.payment_ref}/>
        <DetailRow label="Date"       value={formatDate(payment.created_at)}/>
        <DetailRow label="Status"     value={payment.status} isStatus/>
        {payment.reference_number && (
          <DetailRow label="Bank / POS Ref" value={payment.reference_number}/>
        )}
        {payment.buyer_note && (
          <DetailRow label="Buyer Note" value={payment.buyer_note}/>
        )}
        {payment.supplier_note && (
          <DetailRow label="Supplier Note" value={payment.supplier_note}/>
        )}
        {payment.confirmed_at && (
          <DetailRow label="Confirmed" value={formatDate(payment.confirmed_at)}/>
        )}
      </Card>

      {/* Parties */}
      <Card style={{ marginBottom: Spacing.md }}>
        <PartyRow label="From (Buyer)"   name={payment.buyer_business || payment.buyer_name}/>
        <View style={styles.divider}/>
        <PartyRow label="To (Supplier)"  name={payment.supplier_business || payment.supplier_name}/>
      </Card>

      {/* Actions */}
      {isSupplier && payment.status === 'pending' && (
        <>
          <Button
            label="✅ Confirm Payment"
            onPress={handleConfirm}
            loading={acting}
            style={{ marginBottom: Spacing.sm }}
          />
          <Button
            label="Reject Payment"
            onPress={handleReject}
            variant="danger"
            loading={acting}
          />
        </>
      )}
    </ScrollView>
  );
}

// ── MAKE PAYMENT SCREEN ───────────────────────────────────────────
export function MakePaymentScreen({ navigation }: any) {
  const [relationships, setRelationships] = useState<any[]>([]);
  const [selectedRel, setSelectedRel]     = useState<any>(null);
  const [account, setAccount]             = useState<any>(null);
  const [amount, setAmount]               = useState('');
  const [method, setMethod]               = useState<'cash'|'bank_transfer'|'pos'|'mobile_money'>('bank_transfer');
  const [ref, setRef]                     = useState('');
  const [note, setNote]                   = useState('');
  const [loading, setLoading]             = useState(true);
  const [submitting, setSubmitting]       = useState(false);

  useEffect(() => {
    (async () => {
      const res = await RelationshipsAPI.list();
      setRelationships((res.data || []).filter((r: any) => r.status === 'active'));
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    if (!selectedRel) { setAccount(null); return; }
    (async () => {
      try {
        const res = await CreditAPI.withPartner(selectedRel.supplier_id);
        setAccount(res.data);
      } catch {}
    })();
  }, [selectedRel]);

  const submit = async () => {
    const n = parseFloat(amount);
    if (!selectedRel)   { Alert.alert('Select a supplier'); return; }
    if (!n || n <= 0)   { Alert.alert('Enter a valid amount'); return; }

    setSubmitting(true);
    try {
      await PaymentsAPI.create({
        supplier_id: selectedRel.supplier_id,
        amount: n,
        method,
        reference_number: ref || undefined,
        buyer_note: note || undefined,
      });
      Alert.alert('✅ Payment submitted', 'Awaiting supplier confirmation.', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (e: any) { Alert.alert('Error', e.message); }
    finally { setSubmitting(false); }
  };

  if (loading) return <LoadingScreen/>;

  const METHODS = [
    { key: 'cash',         label: '💵 Cash',         needsRef: false },
    { key: 'bank_transfer',label: '🏦 Bank Transfer', needsRef: true  },
    { key: 'pos',          label: '💳 POS',           needsRef: true  },
    { key: 'mobile_money', label: '📱 Mobile Money',  needsRef: true  },
  ];

  const selectedMethod = METHODS.find(m => m.key === method)!;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: Colors.bg }}
      contentContainerStyle={{ padding: Spacing.md, paddingBottom: 120 }}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.pageTitle}>Make Payment</Text>

      {/* Supplier */}
      <Text style={styles.sectionLabel}>Select Supplier</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: Spacing.md }}>
        {relationships.map(r => (
          <TouchableOpacity
            key={r.id}
            onPress={() => setSelectedRel(r)}
            style={[styles.supplierChip, selectedRel?.id === r.id && styles.supplierChipActive]}
          >
            <Text style={[styles.supplierChipText, selectedRel?.id === r.id && { color: Colors.primary }]}>
              {r.supplier_business || r.supplier_name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Balance */}
      {account && (
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Outstanding Balance</Text>
          <Text style={styles.balanceValue}>{formatNaira(account.current_balance)}</Text>
          {account.overdue_amount > 0 && (
            <Text style={{ color: Colors.danger, fontSize: 12, marginTop: 2 }}>
              ⚠️ Overdue: {formatNaira(account.overdue_amount)}
            </Text>
          )}
        </View>
      )}

      {/* Amount */}
      <Input
        label="Amount (₦)"
        placeholder="e.g. 25000"
        value={amount}
        onChangeText={setAmount}
        keyboardType="numeric"
      />

      {/* Method */}
      <Text style={styles.sectionLabel}>Payment Method</Text>
      <View style={styles.methodGrid}>
        {METHODS.map(m => (
          <TouchableOpacity
            key={m.key}
            onPress={() => setMethod(m.key as any)}
            style={[styles.methodBtn, method === m.key && styles.methodBtnActive]}
          >
            <Text style={[styles.methodBtnText, method === m.key && { color: Colors.primary }]}>
              {m.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {selectedMethod.needsRef && (
        <Input
          label="Reference Number"
          placeholder="Bank ref / POS receipt number"
          value={ref}
          onChangeText={setRef}
        />
      )}

      <Input
        label="Note (optional)"
        placeholder="e.g. Part payment for May order"
        value={note}
        onChangeText={setNote}
        multiline
      />

      <Button
        label={`Submit Payment · ${amount ? formatNaira(parseFloat(amount) || 0) : '₦0'}`}
        onPress={submit}
        loading={submitting}
        disabled={!selectedRel || !amount}
      />
    </ScrollView>
  );
}

// ── Helpers ──────────────────────────────────────────────────────
function DetailRow({ label, value, isStatus }: any) {
  return (
    <View style={[styles.detailRow]}>
      <Text style={styles.detailLabel}>{label}</Text>
      {isStatus
        ? <StatusBadge status={value}/>
        : <Text style={styles.detailValue}>{value}</Text>
      }
    </View>
  );
}

function PartyRow({ label, name }: any) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 6 }}>
      <Avatar name={name || '?'} size={36}/>
      <View style={{ marginLeft: 10 }}>
        <Text style={{ fontSize: 11, color: Colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</Text>
        <Text style={{ fontSize: 14, fontWeight: '600', color: Colors.textPrimary }}>{name}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Radii.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive:     { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText:       { fontSize: 12, fontWeight: '500', color: Colors.textSecondary, textTransform: 'capitalize' },
  chipTextActive: { color: '#fff' },

  paymentCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    ...Shadows.soft,
  },
  paymentLeft:   { flexDirection: 'row', alignItems: 'center', flex: 1 },
  paymentName:   { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  paymentRef:    { fontSize: 11, color: Colors.textMuted, marginTop: 1 },
  paymentDate:   { fontSize: 11, color: Colors.textMuted },
  paymentAmount: { fontSize: 16, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -0.3 },
  paymentMethod: { fontSize: 10, color: Colors.textMuted, textTransform: 'capitalize' },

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
  divider: { height: 1, backgroundColor: Colors.borderLight, marginVertical: 4 },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  detailLabel: { fontSize: 12, color: Colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 },
  detailValue: { fontSize: 14, fontWeight: '500', color: Colors.textPrimary, flex: 1, textAlign: 'right' },

  // Make payment
  pageTitle:  { ...Typography.h1, marginBottom: Spacing.lg, color: Colors.textPrimary },
  sectionLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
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
  supplierChipActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryBg },
  supplierChipText: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
  balanceCard: {
    backgroundColor: Colors.primaryBg,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  balanceLabel: { fontSize: 11, color: Colors.primary, textTransform: 'uppercase', letterSpacing: 0.5 },
  balanceValue: { fontSize: 28, fontWeight: '800', color: Colors.primary, letterSpacing: -1, marginTop: 2 },
  methodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  methodBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: Radii.md,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  methodBtnActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryBg },
  methodBtnText: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
});
