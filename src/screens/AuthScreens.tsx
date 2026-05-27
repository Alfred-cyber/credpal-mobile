import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { Button, Input } from '../components/UI';
import { Colors, Spacing, Typography, Radii } from '../theme';

// ── LOGIN SCREEN ─────────────────────────────────────────────────
export function LoginScreen({ navigation }: any) {
  const { login } = useAuth();
  const [loginVal, setLogin]   = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);

  const handleLogin = async () => {
    if (!loginVal || !password) {
      Alert.alert('Missing fields', 'Please enter your email/phone and password.');
      return;
    }
    setLoading(true);
    try {
      await login(loginVal, password);
    } catch (e: any) {
      Alert.alert('Login failed', e.message || 'Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header graphic */}
        <View style={styles.hero}>
          <LinearGradient
            colors={[Colors.primary, Colors.primaryDark]}
            style={styles.heroGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.heroLogo}>CP</Text>
          </LinearGradient>
          <Text style={styles.heroTitle}>CredPal</Text>
          <Text style={styles.heroSub}>Credit-based trading, simplified</Text>
        </View>

        {/* Form card */}
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Welcome back</Text>
          <Text style={styles.formSub}>Sign in to your account</Text>

          <Input
            label="Email or Phone"
            placeholder="e.g. 08011111111"
            value={loginVal}
            onChangeText={setLogin}
            keyboardType="email-address"
          />
          <Input
            label="Password"
            placeholder="Your password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <Button
            label="Sign In"
            onPress={handleLogin}
            loading={loading}
            style={{ marginTop: Spacing.sm }}
          />

          <TouchableOpacity
            style={styles.switchRow}
            onPress={() => navigation.navigate('Register')}
          >
            <Text style={styles.switchText}>
              Don't have an account? {' '}
              <Text style={{ color: Colors.primary, fontWeight: '600' }}>Sign up</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ── REGISTER SCREEN ──────────────────────────────────────────────
export function RegisterScreen({ navigation }: any) {
  const { register } = useAuth();
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '',
    role: 'retailer' as 'wholesaler' | 'retailer',
    business_name: '', state: '',
  });
  const [loading, setLoading] = useState(false);

  const set = (key: string) => (val: string) => setForm(f => ({ ...f, [key]: val }));

  const handleRegister = async () => {
    if (!form.name || !form.password || (!form.email && !form.phone)) {
      Alert.alert('Missing fields', 'Name, password, and email or phone are required.');
      return;
    }
    setLoading(true);
    try {
      await register({
        ...form,
        email: form.email || undefined,
        phone: form.phone || undefined,
      });
    } catch (e: any) {
      Alert.alert('Registration failed', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: Colors.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.registerContainer}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Back + header */}
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Text style={{ color: Colors.primary, fontSize: 15 }}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.formTitle}>Create account</Text>
        <Text style={styles.formSub}>Start trading on credit today</Text>

        {/* Role selector */}
        <View style={styles.roleRow}>
          {(['retailer', 'wholesaler'] as const).map(r => (
            <TouchableOpacity
              key={r}
              onPress={() => setForm(f => ({ ...f, role: r }))}
              style={[styles.roleBtn, form.role === r && styles.roleBtnActive]}
            >
              <Text style={[
                styles.roleBtnText,
                form.role === r && { color: Colors.primary },
              ]}>
                {r === 'retailer' ? '🛍 Retailer' : '🏭 Wholesaler'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Input label="Full Name / Business Name" placeholder="e.g. Alaba Global Supplies" value={form.name} onChangeText={set('name')} autoCapitalize="words" />
        <Input label="Business Name (optional)" placeholder="Registered business name" value={form.business_name} onChangeText={set('business_name')} autoCapitalize="words" />
        <Input label="Phone Number" placeholder="08011111111" value={form.phone} onChangeText={set('phone')} keyboardType="phone-pad" />
        <Input label="Email (optional)" placeholder="email@example.com" value={form.email} onChangeText={set('email')} keyboardType="email-address" />
        <Input label="State" placeholder="Lagos" value={form.state} onChangeText={set('state')} autoCapitalize="words" />
        <Input label="Password" placeholder="Minimum 6 characters" value={form.password} onChangeText={set('password')} secureTextEntry />

        <Button
          label="Create Account"
          onPress={handleRegister}
          loading={loading}
          style={{ marginTop: Spacing.sm, marginBottom: Spacing.xxl }}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: Colors.bg,
    paddingBottom: 40,
  },
  hero: {
    alignItems: 'center',
    paddingTop: 80,
    paddingBottom: 40,
  },
  heroGradient: {
    width: 72,
    height: 72,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  heroLogo: {
    fontSize: 28,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: -1,
  },
  heroTitle: {
    ...Typography.h1,
    color: Colors.textPrimary,
    letterSpacing: -1,
  },
  heroSub: {
    ...Typography.body,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  formCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    marginHorizontal: Spacing.md,
    ...{
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 20,
      elevation: 8,
    },
  },
  formTitle: {
    ...Typography.h2,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  formSub: {
    ...Typography.body,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
  },
  switchRow: {
    alignItems: 'center',
    marginTop: Spacing.lg,
  },
  switchText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },

  registerContainer: {
    flexGrow: 1,
    padding: Spacing.lg,
    paddingBottom: 40,
  },
  backBtn: {
    marginBottom: Spacing.lg,
    marginTop: 16,
  },
  roleRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  roleBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: Radii.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    backgroundColor: Colors.surface,
  },
  roleBtnActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryBg,
  },
  roleBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
});
