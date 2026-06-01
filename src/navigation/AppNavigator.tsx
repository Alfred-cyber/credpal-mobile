import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Feather } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { Colors, Radii, Shadows } from '../theme';

// ── Screens ──────────────────────────────────────────────────────
import { LoginScreen, RegisterScreen } from '../screens/AuthScreens';
import { DashboardScreen } from '../screens/DashboardScreen';
import {
  OrdersScreen, OrderDetailScreen, PlaceOrderScreen,
} from '../screens/OrdersScreen';
import {
  PaymentsScreen, PaymentDetailScreen, MakePaymentScreen,
} from '../screens/PaymentsScreen';
import {
  ProductsScreen, AddProductScreen,
  CreditAccountsScreen, AccountDetailScreen,
  NotificationsScreen,
  ProfileScreen,
} from '../screens/OtherScreens';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// ── Shared header style ──────────────────────────────────────────
const screenOptions = {
  headerStyle: {
    backgroundColor: Colors.bg,
    elevation: 0,
    shadowOpacity: 0,
    borderBottomWidth: 0,
  },
  headerTintColor: Colors.textPrimary,
  headerTitleStyle: {
    fontWeight: '700' as const,
    fontSize: 17,
    color: Colors.textPrimary,
  },
  headerBackTitleVisible: false,
  cardStyle: { backgroundColor: Colors.bg },
};

// ── TAB ICON MAPPING ─────────────────────────────────────────────
type FeatherIconName = React.ComponentProps<typeof Feather>['name'];

const TAB_ICONS: Record<string, FeatherIconName> = {
  Home:     'grid',
  Orders:   'shopping-cart',
  Payments: 'credit-card',
  Credit:   'bar-chart-2',
  Profile:  'user',
};

// ── CUSTOM TAB BAR ───────────────────────────────────────────────
function CustomTabBar({ state, descriptors, navigation }: any) {
  return (
    <View style={styles.tabBar}>
      <View style={styles.tabBarInner}>
        {state.routes.map((route: any, index: number) => {
          const isFocused = state.index === index;
          const icon: FeatherIconName = TAB_ICONS[route.name] ?? 'circle';

          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              onPress={() => {
                const event = navigation.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!isFocused && !event.defaultPrevented) {
                  navigation.navigate(route.name);
                }
              }}
              style={[styles.tabItem, isFocused && styles.tabItemActive]}
            >
              <Feather
                name={icon}
                size={20}
                color={isFocused ? Colors.navActive : Colors.navInactive}
              />
              <Text style={[styles.tabLabel, isFocused && styles.tabLabelActive]}>
                {route.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

// ── MAIN TABS ────────────────────────────────────────────────────
function MainTabs() {
  return (
    <Tab.Navigator
      tabBar={props => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Home"     component={HomeStack} />
      <Tab.Screen name="Orders"   component={OrdersStack} />
      <Tab.Screen name="Payments" component={PaymentsStack} />
      <Tab.Screen name="Credit"   component={CreditStack} />
      <Tab.Screen name="Profile"  component={ProfileStack} />
    </Tab.Navigator>
  );
}

// ── STACKS ───────────────────────────────────────────────────────
function HomeStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="Dashboard"      component={DashboardScreen}          options={{ headerShown: false }} />
      <Stack.Screen name="Notifications"  component={NotificationsScreen}      options={{ title: 'Notifications' }} />
      <Stack.Screen name="Profile"        component={ProfileScreen}            options={{ title: 'My Profile' }} />
      <Stack.Screen name="Analytics"      component={AnalyticsPlaceholder}     options={{ title: 'Analytics' }} />
      <Stack.Screen name="Relationships"  component={RelationshipsPlaceholder} options={{ title: 'Trading Partners' }} />
      <Stack.Screen name="EditProfile"    component={EditProfileScreen}        options={{ title: 'Edit Profile' }} />
      <Stack.Screen name="ChangePassword" component={ChangePasswordScreen}     options={{ title: 'Change Password' }} />
    </Stack.Navigator>
  );
}

function OrdersStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="OrdersList"  component={OrdersScreen}      options={{ title: 'Orders' }} />
      <Stack.Screen name="OrderDetail" component={OrderDetailScreen} options={{ title: 'Order Details' }} />
      <Stack.Screen name="PlaceOrder"  component={PlaceOrderScreen}  options={{ title: 'New Order' }} />
      <Stack.Screen name="Products"    component={ProductsScreen}    options={{ title: 'Products' }} />
      <Stack.Screen name="AddProduct"  component={AddProductScreen}  options={{ title: 'Add Product' }} />
      <Stack.Screen name="EditProduct" component={AddProductScreen}  options={{ title: 'Edit Product' }} />
    </Stack.Navigator>
  );
}

function PaymentsStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="PaymentsList"  component={PaymentsScreen}      options={{ title: 'Payments' }} />
      <Stack.Screen name="PaymentDetail" component={PaymentDetailScreen} options={{ title: 'Payment Details' }} />
      <Stack.Screen name="MakePayment"   component={MakePaymentScreen}   options={{ title: 'Make Payment' }} />
    </Stack.Navigator>
  );
}

function CreditStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="CreditAccounts" component={CreditAccountsScreen} options={{ title: 'Credit Accounts' }} />
      <Stack.Screen name="AccountDetail"  component={AccountDetailScreen}  options={{ title: 'Account Details' }} />
    </Stack.Navigator>
  );
}

function ProfileStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="ProfileMain"    component={ProfileScreen}            options={{ title: 'Profile' }} />
      <Stack.Screen name="EditProfile"    component={EditProfileScreen}        options={{ title: 'Edit Profile' }} />
      <Stack.Screen name="ChangePassword" component={ChangePasswordScreen}     options={{ title: 'Change Password' }} />
      <Stack.Screen name="Relationships"  component={RelationshipsPlaceholder} options={{ title: 'Trading Partners' }} />
      <Stack.Screen name="Notifications"  component={NotificationsScreen}      options={{ title: 'Notifications' }} />
    </Stack.Navigator>
  );
}

// ── AUTH STACK ───────────────────────────────────────────────────
function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ ...screenOptions, headerShown: false }}>
      <Stack.Screen name="Login"    component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

// ── ROOT NAVIGATOR ───────────────────────────────────────────────
export function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.splashContainer}>
        <View style={styles.splashLogo}>
          <Text style={styles.splashLogoText}>CP</Text>
        </View>
        <Text style={styles.splashTitle}>CredPal</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      {user ? <MainTabs /> : <AuthStack />}
    </NavigationContainer>
  );
}

// ── INLINE UTILITY SCREENS ───────────────────────────────────────

import { ScrollView, Alert } from 'react-native';
import { AuthAPI, RelationshipsAPI } from '../services/api';
import { Input, Button, SectionHeader, Avatar, StatusBadge } from '../components/UI';
import { Spacing, Typography } from '../theme';

function EditProfileScreen({ navigation }: any) {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = React.useState({
    name:          user?.name ?? '',
    business_name: user?.business_name ?? '',
    state:         user?.state ?? '',
  });
  const [saving, setSaving] = React.useState(false);
  const set = (k: string) => (v: string) => setForm(f => ({ ...f, [k]: v }));

  const save = async () => {
    setSaving(true);
    try {
      await AuthAPI.updateProfile(form);
      await refreshUser();
      Alert.alert('Profile updated successfully');
      navigation.goBack();
    } catch (e: any) { Alert.alert('Error', e.message); }
    finally { setSaving(false); }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: Colors.bg }}
      contentContainerStyle={{ padding: Spacing.md, paddingBottom: 100 }}
      keyboardShouldPersistTaps="handled"
    >
      <Input label="Full Name"     value={form.name}          onChangeText={set('name')}          autoCapitalize="words" />
      <Input label="Business Name" value={form.business_name} onChangeText={set('business_name')} autoCapitalize="words" />
      <Input label="State"         value={form.state}         onChangeText={set('state')}         autoCapitalize="words" />
      <Button label="Save Changes" onPress={save} loading={saving} />
    </ScrollView>
  );
}

function ChangePasswordScreen({ navigation }: any) {
  const [current, setCurrent] = React.useState('');
  const [next,    setNext]    = React.useState('');
  const [saving,  setSaving]  = React.useState(false);

  const save = async () => {
    if (!current || !next) { Alert.alert('Fill in both fields'); return; }
    setSaving(true);
    try {
      await AuthAPI.changePassword(current, next);
      Alert.alert('Password changed', 'Please log in again.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (e: any) { Alert.alert('Error', e.message); }
    finally { setSaving(false); }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: Colors.bg }}
      contentContainerStyle={{ padding: Spacing.md, paddingBottom: 100 }}
      keyboardShouldPersistTaps="handled"
    >
      <Input label="Current Password" value={current} onChangeText={setCurrent} secureTextEntry />
      <Input label="New Password"     value={next}    onChangeText={setNext}    secureTextEntry />
      <Button label="Change Password" onPress={save} loading={saving} />
    </ScrollView>
  );
}

function AnalyticsPlaceholder({ navigation }: any) {
  const [data, setData] = React.useState<any>(null);

  React.useEffect(() => {
    import('../services/api').then(({ AnalyticsAPI }) => {
      AnalyticsAPI.dashboard().then(r => setData(r.data)).catch(() => {});
    });
  }, []);

  const { formatNaira } = require('../theme');
  const s = data?.summary ?? {};

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: Colors.bg }}
      contentContainerStyle={{ padding: Spacing.md, paddingBottom: 100 }}
    >
      {/* Header row with Feather icon */}
      <View style={styles.screenHeaderRow}>
        <Feather name="bar-chart-2" size={22} color={Colors.primary} style={styles.screenHeaderIcon} />
        <Text style={{ ...Typography.h2, color: Colors.textPrimary }}>Analytics</Text>
      </View>

      {data ? (
        <>
          {Object.entries(s).map(([key, val]) => (
            <View
              key={key}
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                paddingVertical: 12,
                borderBottomWidth: 1,
                borderBottomColor: Colors.borderLight,
              }}
            >
              <Text style={{ fontSize: 13, color: Colors.textSecondary, textTransform: 'capitalize' }}>
                {key.replace(/_/g, ' ')}
              </Text>
              <Text style={{ fontSize: 14, fontWeight: '700', color: Colors.textPrimary }}>
                {typeof val === 'number' && val > 999 ? formatNaira(val as number) : String(val)}
              </Text>
            </View>
          ))}
        </>
      ) : (
        <View style={styles.loadingRow}>
          <Feather name="loader" size={16} color={Colors.textMuted} style={{ marginRight: 8 }} />
          <Text style={{ color: Colors.textMuted }}>Loading…</Text>
        </View>
      )}
    </ScrollView>
  );
}

function RelationshipsPlaceholder({ navigation }: any) {
  const { user } = useAuth();
  const [rels,    setRels]    = React.useState<any[]>([]);
  const [loading, setL]       = React.useState(true);
  const [partnerId, setP]     = React.useState('');
  const [linking, setLinking] = React.useState(false);

  React.useEffect(() => {
    RelationshipsAPI.list()
      .then(r => setRels(r.data || []))
      .catch(() => {})
      .finally(() => setL(false));
  }, []);

  const sendLink = async () => {
    const id = parseInt(partnerId);
    if (!id) { Alert.alert('Enter a valid user ID'); return; }
    setLinking(true);
    try {
      await RelationshipsAPI.linkRequest(id);
      Alert.alert('Link request sent');
      setP('');
      RelationshipsAPI.list().then(r => setRels(r.data || [])).catch(() => {});
    } catch (e: any) { Alert.alert('Error', e.message); }
    finally { setLinking(false); }
  };

  const respond = async (relId: number, action: 'accept' | 'decline') => {
    try {
      await RelationshipsAPI.respond(relId, action, action === 'accept' ? 100000 : undefined);
      RelationshipsAPI.list().then(r => setRels(r.data || [])).catch(() => {});
      Alert.alert(action === 'accept' ? 'Accepted' : 'Declined');
    } catch (e: any) { Alert.alert('Error', e.message); }
  };

  const { formatNaira } = require('../theme');

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: Colors.bg }}
      contentContainerStyle={{ padding: Spacing.md, paddingBottom: 100 }}
      keyboardShouldPersistTaps="handled"
    >
      {/* Header row with Feather icon */}
      <View style={[styles.screenHeaderRow, { marginBottom: Spacing.lg }]}>
        <Feather name="users" size={22} color={Colors.primary} style={styles.screenHeaderIcon} />
        <Text style={{ ...Typography.h2, color: Colors.textPrimary }}>Trading Partners</Text>
      </View>

      {/* Link request form */}
      <View style={{
        backgroundColor: Colors.surface,
        borderRadius: Radii.lg,
        padding: Spacing.md,
        marginBottom: Spacing.lg,
        ...Shadows.soft,
      }}>
        <Text style={{ fontSize: 13, fontWeight: '600', color: Colors.textPrimary, marginBottom: 10 }}>
          Link with a Partner
        </Text>
        <Text style={{ fontSize: 12, color: Colors.textMuted, marginBottom: 10 }}>
          Enter the CredPal User ID of the{' '}
          {user?.role === 'wholesaler' ? 'retailer' : 'wholesaler'} you want to trade with.
        </Text>
        <Input
          label="Partner User ID"
          placeholder="e.g. 3"
          value={partnerId}
          onChangeText={setP}
          keyboardType="number-pad"
        />
        <Button label="Send Link Request" onPress={sendLink} loading={linking} size="sm" />
      </View>

      {/* Relationships list */}
      <SectionHeader title="My Partners" />

      {loading ? (
        <View style={styles.loadingRow}>
          <Feather name="loader" size={16} color={Colors.textMuted} style={{ marginRight: 8 }} />
          <Text style={{ color: Colors.textMuted }}>Loading…</Text>
        </View>
      ) : rels.length === 0 ? (
        <View style={styles.emptyRow}>
          <Feather name="users" size={32} color={Colors.textMuted} style={{ marginBottom: 8 }} />
          <Text style={{ color: Colors.textMuted, fontSize: 13 }}>No partners yet</Text>
        </View>
      ) : (
        rels.map(r => {
          const name = user?.role === 'wholesaler'
            ? r.retailer_business || r.retailer_name
            : r.supplier_business || r.supplier_name;

          return (
            <View
              key={r.id}
              style={{
                backgroundColor: Colors.surface,
                borderRadius: Radii.lg,
                padding: Spacing.md,
                marginBottom: Spacing.sm,
                ...Shadows.soft,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                <Avatar name={name || '?'} size={40} />
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text
                    style={{ fontSize: 14, fontWeight: '600', color: Colors.textPrimary }}
                    numberOfLines={1}
                  >
                    {name}
                  </Text>
                  <Text style={{ fontSize: 11, color: Colors.textMuted }}>
                    Credit limit:{' '}
                    {r.account_credit_limit ? formatNaira(r.account_credit_limit) : 'Not set'}
                  </Text>
                </View>
                <StatusBadge status={r.status} />
              </View>

              {r.status === 'pending' && r.invited_by !== user?.role && (
                <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
                  <Button
                    label="Accept"
                    onPress={() => respond(r.id, 'accept')}
                    size="sm"
                    style={{ flex: 1 }}
                  />
                  <Button
                    label="Decline"
                    onPress={() => respond(r.id, 'decline')}
                    variant="ghost"
                    size="sm"
                    style={{ flex: 1 }}
                  />
                </View>
              )}

              {r.status === 'pending' && r.invited_by === user?.role && (
                <View style={styles.pendingRow}>
                  <Feather name="clock" size={12} color={Colors.textMuted} style={{ marginRight: 4 }} />
                  <Text style={{ fontSize: 11, color: Colors.textMuted }}>
                    Waiting for partner to accept
                  </Text>
                </View>
              )}
            </View>
          );
        })
      )}
    </ScrollView>
  );
}

// ── STYLES ───────────────────────────────────────────────────────
const styles = StyleSheet.create({
  // Tab bar
  tabBar: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 24 : 16,
    left: 20,
    right: 20,
  },
  tabBarInner: {
    flexDirection: 'row',
    backgroundColor: Colors.navBg,
    borderRadius: Radii.full,
    paddingVertical: 8,
    paddingHorizontal: 8,
    ...Shadows.card,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: Radii.full,
  },
  tabItemActive: {
    backgroundColor: Colors.primary,
  },
  tabLabel: {
    fontSize: 9,
    color: Colors.navInactive,
    fontWeight: '500',
    marginTop: 3,
    letterSpacing: 0.3,
  },
  tabLabelActive: {
    color: Colors.navActive,
    fontWeight: '700',
  },

  // Splash
  splashContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.bg,
  },
  splashLogo: {
    width: 80,
    height: 80,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    ...Shadows.card,
  },
  splashLogoText: {
    fontSize: 32,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: -1,
  },
  splashTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -1,
  },

  // Inline screen helpers
  screenHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  screenHeaderIcon: {
    marginRight: 10,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  emptyRow: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  pendingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});