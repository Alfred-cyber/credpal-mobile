// ================================================================
// CredPal Design Tokens
// Inspired by the template: bold blue cards, dark nav, clean white surfaces
// ================================================================

export const Colors = {
  // Primary brand
  primary:      '#1A6BF0',   // vibrant blue (main cards)
  primaryDark:  '#1256C7',
  primaryLight: '#4D8FF4',
  primaryBg:    '#EBF1FE',

  // Dark card (like Protein card in template)
  dark:         '#111827',
  darkCard:     '#1C2333',

  // Accent
  accent:       '#00C896',   // teal-green for positive states
  accentLight:  '#E6FAF5',
  warning:      '#F59E0B',
  danger:       '#EF4444',
  dangerLight:  '#FEF2F2',

  // Neutrals
  white:        '#FFFFFF',
  bg:           '#F4F6FA',   // page background
  surface:      '#FFFFFF',   // card surface
  surfaceAlt:   '#F0F3F9',

  // Text
  textPrimary:  '#0D1117',
  textSecondary:'#6B7280',
  textMuted:    '#9CA3AF',
  textOnBlue:   '#FFFFFF',
  textOnDark:   '#FFFFFF',

  // Borders
  border:       '#E5E9F0',
  borderLight:  '#F3F4F6',

  // Pill / tab bar
  navBg:        '#111827',
  navActive:    '#FFFFFF',
  navInactive:  '#6B7280',
};

export const Typography = {
  // Display numbers (big KPIs like "87 kg")
  display: {
    fontSize: 32,
    fontWeight: '700' as const,
    letterSpacing: -1,
  },
  h1: {
    fontSize: 24,
    fontWeight: '700' as const,
    letterSpacing: -0.5,
  },
  h2: {
    fontSize: 20,
    fontWeight: '600' as const,
    letterSpacing: -0.3,
  },
  h3: {
    fontSize: 16,
    fontWeight: '600' as const,
  },
  body: {
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 20,
  },
  caption: {
    fontSize: 12,
    fontWeight: '400' as const,
    lineHeight: 16,
  },
  label: {
    fontSize: 11,
    fontWeight: '500' as const,
    letterSpacing: 0.5,
    textTransform: 'uppercase' as const,
  },
};

export const Spacing = {
  xs:  4,
  sm:  8,
  md:  16,
  lg:  24,
  xl:  32,
  xxl: 48,
};

export const Radii = {
  sm:   8,
  md:   12,
  lg:   18,
  xl:   24,
  full: 9999,
};

export const Shadows = {
  card: {
    shadowColor: '#1A6BF0',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
  soft: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
};

export function formatNaira(amount: number | string): string {
  const n = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (n >= 1_000_000) return `₦${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000)     return `₦${(n / 1_000).toFixed(1)}K`;
  return `₦${n.toFixed(0)}`;
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins < 1)  return 'just now';
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}
