// constants/theme.ts
// [Person A] Design System: Single Source of Truth
// ============================================================
// All colors, typography, spacing, and component tokens.
// SEMUA MEMBER WAJIB menggunakan tokens dari file ini.
// JANGAN buat inline styles atau hardcoded colors sendiri.
// ============================================================

export const Colors = {
  // ── Primary Palette ──────────────────────────────
  primary: '#FF6B35',       // Warm Orange - Main brand color
  primaryLight: '#FF8F5E',  // Lighter orange for hover/pressed states
  primaryDark: '#E55A25',   // Darker orange for contrast
  primarySurface: '#FFF3ED', // Very light orange background

  // ── Secondary Palette ────────────────────────────
  secondary: '#1B2838',     // Deep Navy - Secondary brand color
  secondaryLight: '#2C3E50', // Lighter navy
  secondaryDark: '#0F1923',  // Darker navy

  // ── Accent ───────────────────────────────────────
  accent: '#27AE60',        // Green accent
  accentLight: '#2ECC71',
  accentDark: '#1E8449',

  // ── Background & Surface ─────────────────────────
  background: '#F8F9FA',    // Main app background
  surface: '#FFFFFF',       // Card / container backgrounds
  surfaceAlt: '#F1F3F5',    // Alternative surface (e.g., input fields)
  overlay: 'rgba(0, 0, 0, 0.5)', // Modal overlay

  // ── Text ─────────────────────────────────────────
  textPrimary: '#1A1A2E',   // Primary text
  textSecondary: '#6C757D', // Secondary / muted text
  textLight: '#ADB5BD',     // Placeholder text
  textWhite: '#FFFFFF',     // Text on dark backgrounds
  textLink: '#FF6B35',      // Link text

  // ── Semantic Colors ──────────────────────────────
  success: '#27AE60',
  successLight: '#D4EDDA',
  warning: '#F39C12',
  warningLight: '#FFF3CD',
  error: '#E74C3C',
  errorLight: '#F8D7DA',
  info: '#3498DB',
  infoLight: '#D1ECF1',

  // ── Border ───────────────────────────────────────
  border: '#DEE2E6',
  borderLight: '#E9ECEF',
  borderFocus: '#FF6B35',

  // ── Order Status Colors ──────────────────────────
  statusPending: '#F39C12',
  statusCooking: '#3498DB',
  statusReady: '#27AE60',
  statusServed: '#6C757D',
};

export const Typography = {
  // ── Font Families ────────────────────────────────
  fontFamily: {
    regular: 'System',
    medium: 'System',
    bold: 'System',
    semiBold: 'System',
  },

  // ── Font Sizes ───────────────────────────────────
  fontSize: {
    xs: 10,
    sm: 12,
    md: 14,
    base: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 28,
    display: 32,
    hero: 40,
  },

  // ── Font Weights ─────────────────────────────────
  fontWeight: {
    regular: '400' as const,
    medium: '500' as const,
    semiBold: '600' as const,
    bold: '700' as const,
    extraBold: '800' as const,
  },

  // ── Line Heights ─────────────────────────────────
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
  section: 48,
  screen: 56,
};

export const BorderRadius = {
  xs: 4,
  sm: 6,
  md: 8,
  base: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 9999,
};

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 5,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
};

// ── Component-Specific Tokens ────────────────────────
export const ComponentTokens = {
  button: {
    height: {
      sm: 36,
      md: 44,
      lg: 52,
    },
    paddingHorizontal: {
      sm: 12,
      md: 20,
      lg: 28,
    },
  },
  input: {
    height: 48,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  card: {
    padding: 16,
    borderRadius: 12,
  },
  header: {
    height: 56,
  },
  bottomNav: {
    height: 64,
  },
  badge: {
    height: 24,
    paddingHorizontal: 10,
    fontSize: 12,
  },
};

// ── Convenience Theme Object ─────────────────────────
const Theme = {
  Colors,
  Typography,
  Spacing,
  BorderRadius,
  Shadows,
  ComponentTokens,
};

export default Theme;
