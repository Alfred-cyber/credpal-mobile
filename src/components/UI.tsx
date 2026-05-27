import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  TextInput, ActivityIndicator, ViewStyle, TextStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Radii, Spacing, Typography, Shadows } from '../theme';

// ── CARD ────────────────────────────────────────────────────────
interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  variant?: 'white' | 'blue' | 'dark';
}
export function Card({ children, style, onPress, variant = 'white' }: CardProps) {
  const bg =
    variant === 'blue' ? Colors.primary :
    variant === 'dark' ? Colors.darkCard :
    Colors.surface;

  const Wrapper = onPress ? TouchableOpacity : View;

  return (
    <Wrapper
      onPress={onPress}
      activeOpacity={0.88}
      style={[styles.card, { backgroundColor: bg }, variant !== 'white' && styles.noShadow, Shadows.soft, style]}
    >
      {children}
    </Wrapper>
  );
}

// ── BUTTON ──────────────────────────────────────────────────────
interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
}
export function Button({
  label, onPress, variant = 'primary', size = 'md',
  loading, disabled, icon, style
}: ButtonProps) {
  const isPrimary = variant === 'primary';
  const isSecondary = variant === 'secondary';
  const isGhost = variant === 'ghost';
  const isDanger = variant === 'danger';

  const heights = { sm: 38, md: 48, lg: 56 };
  const fontSizes = { sm: 13, md: 15, lg: 16 };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.82}
      style={[
        styles.btn,
        { height: heights[size] },
        isPrimary   && { backgroundColor: Colors.primary },
        isSecondary && { backgroundColor: Colors.primaryBg, borderWidth: 0 },
        isGhost     && { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: Colors.border },
        isDanger    && { backgroundColor: Colors.dangerLight },
        (disabled || loading) && { opacity: 0.5 },
        style,
      ]}
    >
      {loading
        ? <ActivityIndicator color={isPrimary ? '#fff' : Colors.primary} size="small"/>
        : <>
            {icon && <View style={{ marginRight: 6 }}>{icon}</View>}
            <Text style={[
              styles.btnText,
              { fontSize: fontSizes[size] },
              isPrimary   && { color: Colors.white },
              isSecondary && { color: Colors.primary },
              isGhost     && { color: Colors.textSecondary },
              isDanger    && { color: Colors.danger },
            ]}>
              {label}
            </Text>
          </>
      }
    </TouchableOpacity>
  );
}

// ── INPUT ───────────────────────────────────────────────────────
interface InputProps {
  label?: string;
  placeholder?: string;
  value: string;
  onChangeText: (t: string) => void;
  secureTextEntry?: boolean;
  keyboardType?: any;
  autoCapitalize?: any;
  error?: string;
  multiline?: boolean;
  numberOfLines?: number;
  style?: ViewStyle;
  editable?: boolean;
}
export function Input({
  label, placeholder, value, onChangeText,
  secureTextEntry, keyboardType, autoCapitalize,
  error, multiline, numberOfLines, style, editable = true
}: InputProps) {
  return (
    <View style={[{ marginBottom: Spacing.md }, style]}>
      {label && <Text style={styles.inputLabel}>{label}</Text>}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.textMuted}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize || 'none'}
        multiline={multiline}
        numberOfLines={numberOfLines}
        editable={editable}
        style={[
          styles.input,
          multiline && { height: 90, textAlignVertical: 'top', paddingTop: 12 },
          error && { borderColor: Colors.danger },
          !editable && { backgroundColor: Colors.surfaceAlt, color: Colors.textSecondary },
        ]}
      />
      {error && <Text style={styles.inputError}>{error}</Text>}
    </View>
  );
}

// ── BADGE ───────────────────────────────────────────────────────
type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral';
interface BadgeProps { label: string; variant?: BadgeVariant; style?: ViewStyle }
export function Badge({ label, variant = 'neutral', style }: BadgeProps) {
  const configs: Record<BadgeVariant, { bg: string; text: string }> = {
    success: { bg: Colors.accentLight,   text: Colors.accent },
    warning: { bg: '#FFF8E6',            text: '#B45309' },
    danger:  { bg: Colors.dangerLight,   text: Colors.danger },
    info:    { bg: Colors.primaryBg,     text: Colors.primary },
    neutral: { bg: Colors.surfaceAlt,    text: Colors.textSecondary },
  };
  const cfg = configs[variant];
  return (
    <View style={[styles.badge, { backgroundColor: cfg.bg }, style]}>
      <Text style={[styles.badgeText, { color: cfg.text }]}>{label}</Text>
    </View>
  );
}

// ── STATUS BADGE (for orders/payments) ──────────────────────────
export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, BadgeVariant> = {
    pending:   'warning',
    confirmed: 'info',
    dispatched:'info',
    delivered: 'success',
    cancelled: 'neutral',
    disputed:  'danger',
    active:    'success',
    frozen:    'danger',
    open:      'danger',
    resolved:  'success',
  };
  return <Badge label={status} variant={map[status] || 'neutral'} />;
}

// ── SECTION HEADER ──────────────────────────────────────────────
interface SectionHeaderProps {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}
export function SectionHeader({ title, actionLabel, onAction }: SectionHeaderProps) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {actionLabel && (
        <TouchableOpacity onPress={onAction}>
          <Text style={styles.sectionAction}>{actionLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ── AVATAR ──────────────────────────────────────────────────────
interface AvatarProps {
  name: string;
  size?: number;
  color?: string;
}
export function Avatar({ name, size = 40, color = Colors.primary }: AvatarProps) {
  const initials = name.split(' ').slice(0,2).map(w => w[0]).join('').toUpperCase();
  return (
    <View style={[styles.avatar, {
      width: size, height: size, borderRadius: size / 2,
      backgroundColor: color + '20',
    }]}>
      <Text style={{ color, fontSize: size * 0.38, fontWeight: '700' }}>{initials}</Text>
    </View>
  );
}

// ── STAT PILL ────────────────────────────────────────────────────
interface StatPillProps { label: string; value: string; color?: string }
export function StatPill({ label, value, color = Colors.primary }: StatPillProps) {
  return (
    <View style={[styles.statPill, { borderColor: color + '30' }]}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

// ── EMPTY STATE ─────────────────────────────────────────────────
interface EmptyProps { icon?: string; title: string; subtitle?: string }
export function EmptyState({ icon = '📭', title, subtitle }: EmptyProps) {
  return (
    <View style={styles.empty}>
      <Text style={{ fontSize: 40 }}>{icon}</Text>
      <Text style={styles.emptyTitle}>{title}</Text>
      {subtitle && <Text style={styles.emptySub}>{subtitle}</Text>}
    </View>
  );
}

// ── LOADING SCREEN ───────────────────────────────────────────────
export function LoadingScreen() {
  return (
    <View style={styles.loadingScreen}>
      <ActivityIndicator color={Colors.primary} size="large"/>
    </View>
  );
}

// ── METRIC CARD (blue hero card matching template) ───────────────
interface MetricCardProps {
  title: string;
  value: string;
  subtitle?: string;
  right?: React.ReactNode;
  dark?: boolean;
}
export function MetricCard({ title, value, subtitle, right, dark }: MetricCardProps) {
  return (
    <View style={[
      styles.metricCard,
      dark ? { backgroundColor: Colors.darkCard } : { backgroundColor: Colors.primary }
    ]}>
      <View style={{ flex: 1 }}>
        <Text style={styles.metricTitle}>{title}</Text>
        <Text style={styles.metricValue}>{value}</Text>
        {subtitle && <Text style={styles.metricSub}>{subtitle}</Text>}
      </View>
      {right && <View>{right}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    ...Shadows.soft,
  },
  noShadow: { shadowOpacity: 0 },

  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radii.full,
    paddingHorizontal: Spacing.lg,
  },
  btnText: {
    fontWeight: '600',
    letterSpacing: 0.1,
  },

  inputLabel: {
    ...Typography.caption,
    color: Colors.textSecondary,
    fontWeight: '500',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    height: 52,
    backgroundColor: Colors.surfaceAlt,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  inputError: {
    color: Colors.danger,
    fontSize: 12,
    marginTop: 4,
  },

  badge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: Radii.full,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'capitalize',
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
  },
  sectionAction: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: '600',
  },

  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  statPill: {
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: Radii.md,
    borderWidth: 1,
    backgroundColor: Colors.surface,
    ...Shadows.soft,
  },
  statValue: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: 10,
    color: Colors.textMuted,
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xxl,
    gap: 10,
  },
  emptyTitle: {
    ...Typography.h3,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  emptySub: {
    ...Typography.body,
    color: Colors.textMuted,
    textAlign: 'center',
  },

  loadingScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.bg,
  },

  metricCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  metricTitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.75)',
    fontWeight: '500',
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 28,
    color: Colors.white,
    fontWeight: '700',
    letterSpacing: -1,
  },
  metricSub: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 4,
  },
});
