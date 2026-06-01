import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  StatusBar,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { Button, Input } from '../components/UI';
import { Colors, Spacing, Typography, Radii } from '../theme';

// ── LOGIN SCREEN ─────────────────────────────────────────────────
export function LoginScreen({ navigation }: any) {
  const { login } = useAuth();
  const [loginVal, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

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
      style={{ flex: 1, backgroundColor: Colors.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="dark-content" backgroundColor={Colors.bg} />
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Brand Header */}
        <View style={styles.brandBlock}>
          <View style={styles.logoMark}>
            <Text style={styles.logoText}>CP</Text>
          </View>
          <Text style={styles.brandName}>CredPal</Text>
          <Text style={styles.brandTagline}>Credit-based trading, simplified</Text>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Form */}
        <View style={styles.formBlock}>
          <Text style={styles.pageTitle}>Sign in</Text>
          <Text style={styles.pageSubtitle}>Welcome back — enter your details below</Text>

          <View style={styles.fieldGroup}>
            <Input
              label="Email or Phone"
              placeholder="e.g. 08011111111"
              value={loginVal}
              onChangeText={setLogin}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <Input
              label="Password"
              placeholder="Your password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          <TouchableOpacity style={styles.forgotRow}>
            <Text style={styles.forgotText}>Forgot password?</Text>
          </TouchableOpacity>

          <Button
            label="Sign In"
            onPress={handleLogin}
            loading={loading}
            style={styles.primaryBtn}
          />

          <View style={styles.switchRow}>
            <Text style={styles.switchText}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={styles.switchLink}>Create one</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ── REGISTER SCREEN ──────────────────────────────────────────────
export function RegisterScreen({ navigation }: any) {
  const { register } = useAuth();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'retailer' as 'wholesaler' | 'retailer',
    business_name: '',
    state: '',
  });
  const [loading, setLoading] = useState(false);

  const set = (key: string) => (val: string) =>
    setForm(f => ({ ...f, [key]: val }));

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
      <StatusBar barStyle="dark-content" backgroundColor={Colors.bg} />
      <ScrollView
        contentContainerStyle={styles.registerContainer}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Back nav */}
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.pageTitle}>Create account</Text>
        <Text style={styles.pageSubtitle}>Start trading on credit today</Text>

        {/* Role selector */}
        <View style={styles.roleRow}>
          {(['retailer', 'wholesaler'] as const).map(r => (
            <TouchableOpacity
              key={r}
              onPress={() => setForm(f => ({ ...f, role: r }))}
              style={[styles.roleBtn, form.role === r && styles.roleBtnActive]}
            >
              <Text
                style={[
                  styles.roleBtnText,
                  form.role === r && styles.roleBtnTextActive,
                ]}
              >
                {r === 'retailer' ? 'Retailer' : 'Wholesaler'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.fieldGroup}>
          <Input
            label="Full Name"
            placeholder="e.g. Alaba Global Supplies"
            value={form.name}
            onChangeText={set('name')}
            autoCapitalize="words"
          />
          <Input
            label="Business Name (optional)"
            placeholder="Registered business name"
            value={form.business_name}
            onChangeText={set('business_name')}
            autoCapitalize="words"
          />
          <Input
            label="Phone Number"
            placeholder="08011111111"
            value={form.phone}
            onChangeText={set('phone')}
            keyboardType="phone-pad"
          />
          <Input
            label="Email (optional)"
            placeholder="email@example.com"
            value={form.email}
            onChangeText={set('email')}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Input
            label="State"
            placeholder="Lagos"
            value={form.state}
            onChangeText={set('state')}
            autoCapitalize="words"
          />
          <Input
            label="Password"
            placeholder="Minimum 6 characters"
            value={form.password}
            onChangeText={set('password')}
            secureTextEntry
          />
        </View>

        <Button
          label="Create Account"
          onPress={handleRegister}
          loading={loading}
          style={styles.primaryBtn}
        />

        <View style={[styles.switchRow, { marginBottom: Spacing.xxl }]}>
          <Text style={styles.switchText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.switchLink}>Sign in</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ── STYLES ────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  // ── Shared layout
  container: {
    flexGrow: 1,
    backgroundColor: Colors.bg,
  },
  registerContainer: {
    flexGrow: 1,
    backgroundColor: Colors.bg,
    paddingHorizontal: Spacing.lg,
    paddingBottom: 40,
  },

  // ── Brand block (login only)
  brandBlock: {
    alignItems: 'center',
    paddingTop: 80,
    paddingBottom: 36,
    paddingHorizontal: Spacing.lg,
  },
  logoMark: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  logoText: {
    fontSize: 22,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: -0.5,
  },
  brandName: {
    fontSize: 26,
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: -0.8,
    marginBottom: 4,
  },
  brandTagline: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '400',
  },

  // ── Divider
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.lg,
  },

  // ── Form block (login)
  formBlock: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
  },

  // ── Page heading
  pageTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  pageSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
  },

  // ── Fields
  fieldGroup: {
    gap: Spacing.xs,
  },

  // ── Forgot
  forgotRow: {
    alignSelf: 'flex-end',
    marginTop: 8,
    marginBottom: Spacing.md,
  },
  forgotText: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: '500',
  },

  // ── Primary button
  primaryBtn: {
    marginTop: Spacing.md,
    borderRadius: 10,
  },

  // ── Switch row
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.lg,
  },
  switchText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  switchLink: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '600',
  },

  // ── Back button (register)
  backBtn: {
    marginTop: 20,
    marginBottom: Spacing.lg,
    alignSelf: 'flex-start',
  },
  backText: {
    fontSize: 15,
    color: Colors.primary,
    fontWeight: '500',
  },

  // ── Role selector
  roleRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  roleBtn: {
    flex: 1,
    paddingVertical: 12,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 8,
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
  roleBtnTextActive: {
    color: Colors.primary,
  },
});