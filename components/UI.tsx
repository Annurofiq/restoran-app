// components/UI.tsx
// [Person A] Reusable Core Primitives
// ============================================================
// Shared UI elements: Buttons, Inputs, Cards, Badges, etc.
// SEMUA MEMBER WAJIB menggunakan komponen dari file ini.
// JANGAN buat custom buttons/inputs sendiri.
// ============================================================

import React, { useState } from 'react';
import {
  TouchableOpacity,
  Text,
  TextInput,
  View,
  StyleSheet,
  ActivityIndicator,
  Modal,
  Pressable,
  TextInputProps,
  ViewStyle,
  TextStyle,
  KeyboardTypeOptions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, Shadows, ComponentTokens } from '../constants/theme';

// ═══════════════════════════════════════════════════════
// AppButton — Primary button component with variants
// ═══════════════════════════════════════════════════════
type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger' | 'success' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  style?: ViewStyle;
}

export const AppButton: React.FC<AppButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  icon,
  iconPosition = 'left',
  fullWidth = false,
  style,
}) => {
  const buttonStyles = getButtonStyles(variant, size, disabled);
  const textColor = getButtonTextColor(variant, disabled);
  const iconSize = size === 'sm' ? 16 : size === 'lg' ? 22 : 18;

  return (
    <TouchableOpacity
      style={[
        styles.button,
        buttonStyles,
        fullWidth && styles.fullWidth,
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <View style={styles.buttonContent}>
          {icon && iconPosition === 'left' && (
            <Ionicons name={icon} size={iconSize} color={textColor} style={styles.iconLeft} />
          )}
          <Text style={[styles.buttonText, { color: textColor, fontSize: Typography.fontSize[size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : 'base'] }]}>
            {title}
          </Text>
          {icon && iconPosition === 'right' && (
            <Ionicons name={icon} size={iconSize} color={textColor} style={styles.iconRight} />
          )}
        </View>
      )}
    </TouchableOpacity>
  );
};

function getButtonStyles(variant: ButtonVariant, size: ButtonSize, disabled: boolean): ViewStyle {
  const height = ComponentTokens.button.height[size];
  const paddingHorizontal = ComponentTokens.button.paddingHorizontal[size];
  const baseStyle: ViewStyle = {
    height,
    paddingHorizontal,
    borderRadius: BorderRadius.base,
    opacity: disabled ? 0.5 : 1,
  };

  switch (variant) {
    case 'primary':
      return { ...baseStyle, backgroundColor: Colors.primary };
    case 'secondary':
      return { ...baseStyle, backgroundColor: Colors.secondary };
    case 'outline':
      return { ...baseStyle, backgroundColor: 'transparent', borderWidth: 1.5, borderColor: Colors.primary };
    case 'danger':
      return { ...baseStyle, backgroundColor: Colors.error };
    case 'success':
      return { ...baseStyle, backgroundColor: Colors.success };
    case 'ghost':
      return { ...baseStyle, backgroundColor: 'transparent' };
    default:
      return baseStyle;
  }
}

function getButtonTextColor(variant: ButtonVariant, disabled: boolean): string {
  if (variant === 'outline') return Colors.primary;
  if (variant === 'ghost') return Colors.primary;
  return Colors.textWhite;
}

// ═══════════════════════════════════════════════════════
// AppInput — Text input field with label and error state
// ═══════════════════════════════════════════════════════
interface AppInputProps extends TextInputProps {
  label?: string;
  error?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  onRightIconPress?: () => void;
  containerStyle?: ViewStyle;
}

export const AppInput: React.FC<AppInputProps> = ({
  label,
  error,
  icon,
  rightIcon,
  onRightIconPress,
  containerStyle,
  style,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={[styles.inputContainer, containerStyle]}>
      {label && <Text style={styles.inputLabel}>{label}</Text>}
      <View
        style={[
          styles.inputWrapper,
          isFocused && styles.inputWrapperFocused,
          error ? styles.inputWrapperError : null,
        ]}
      >
        {icon && (
          <Ionicons
            name={icon}
            size={20}
            color={isFocused ? Colors.primary : Colors.textLight}
            style={styles.inputIcon}
          />
        )}
        <TextInput
          style={[styles.input, icon ? { paddingLeft: 0 } : null, style]}
          placeholderTextColor={Colors.textLight}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...props}
        />
        {rightIcon && (
          <TouchableOpacity onPress={onRightIconPress} style={styles.rightIconBtn}>
            <Ionicons
              name={rightIcon}
              size={20}
              color={Colors.textLight}
            />
          </TouchableOpacity>
        )}
      </View>
      {error && (
        <View style={styles.errorRow}>
          <Ionicons name="alert-circle" size={14} color={Colors.error} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
    </View>
  );
};

// ═══════════════════════════════════════════════════════
// AppCard — Container card with shadow
// ═══════════════════════════════════════════════════════
interface AppCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  noPadding?: boolean;
}

export const AppCard: React.FC<AppCardProps> = ({ children, style, onPress, noPadding }) => {
  const cardContent = (
    <View style={[styles.card, noPadding && { padding: 0 }, style]}>
      {children}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity activeOpacity={0.7} onPress={onPress}>
        {cardContent}
      </TouchableOpacity>
    );
  }
  return cardContent;
};

// ═══════════════════════════════════════════════════════
// Badge — Status badge for order states
// ═══════════════════════════════════════════════════════
type BadgeVariant = 'pending' | 'cooking' | 'ready' | 'served' | 'success' | 'warning' | 'error' | 'info' | 'default';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  style?: ViewStyle;
}

export const Badge: React.FC<BadgeProps> = ({ label, variant = 'default', style }) => {
  const badgeColors = getBadgeColors(variant);

  return (
    <View style={[styles.badge, { backgroundColor: badgeColors.bg }, style]}>
      <Text style={[styles.badgeText, { color: badgeColors.text }]}>{label}</Text>
    </View>
  );
};

function getBadgeColors(variant: BadgeVariant): { bg: string; text: string } {
  switch (variant) {
    case 'pending': return { bg: Colors.warningLight, text: Colors.warning };
    case 'cooking': return { bg: Colors.infoLight, text: Colors.info };
    case 'ready': return { bg: Colors.successLight, text: Colors.success };
    case 'served': return { bg: Colors.surfaceAlt, text: Colors.textSecondary };
    case 'success': return { bg: Colors.successLight, text: Colors.success };
    case 'warning': return { bg: Colors.warningLight, text: Colors.warning };
    case 'error': return { bg: Colors.errorLight, text: Colors.error };
    case 'info': return { bg: Colors.infoLight, text: Colors.info };
    default: return { bg: Colors.surfaceAlt, text: Colors.textSecondary };
  }
}

// ═══════════════════════════════════════════════════════
// LoadingSpinner — Full screen loading indicator
// ═══════════════════════════════════════════════════════
interface LoadingSpinnerProps {
  message?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ message }) => (
  <View style={styles.loadingContainer}>
    <ActivityIndicator size="large" color={Colors.primary} />
    {message && <Text style={styles.loadingText}>{message}</Text>}
  </View>
);

// ═══════════════════════════════════════════════════════
// EmptyState — Placeholder when data is empty
// ═══════════════════════════════════════════════════════
interface EmptyStateProps {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon = 'file-tray-outline',
  title,
  subtitle,
  actionLabel,
  onAction,
}) => (
  <View style={styles.emptyContainer}>
    <View style={styles.emptyIconCircle}>
      <Ionicons name={icon} size={48} color={Colors.primary} />
    </View>
    <Text style={styles.emptyTitle}>{title}</Text>
    {subtitle && <Text style={styles.emptySubtitle}>{subtitle}</Text>}
    {actionLabel && onAction && (
      <AppButton
        title={actionLabel}
        onPress={onAction}
        variant="primary"
        size="sm"
        style={{ marginTop: Spacing.base }}
      />
    )}
  </View>
);

// ═══════════════════════════════════════════════════════
// SearchBar — Search input component
// ═══════════════════════════════════════════════════════
interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  style?: ViewStyle;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChangeText,
  placeholder = 'Cari...',
  style,
}) => (
  <View style={[styles.searchContainer, style]}>
    <Ionicons name="search" size={20} color={Colors.textLight} style={styles.searchIcon} />
    <TextInput
      style={styles.searchInput}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={Colors.textLight}
    />
    {value.length > 0 && (
      <TouchableOpacity onPress={() => onChangeText('')}>
        <Ionicons name="close-circle" size={20} color={Colors.textLight} />
      </TouchableOpacity>
    )}
  </View>
);

// ═══════════════════════════════════════════════════════
// ConfirmDialog — Modal confirmation for actions
// ═══════════════════════════════════════════════════════
interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary';
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  visible,
  title,
  message,
  confirmLabel = 'Konfirmasi',
  cancelLabel = 'Batal',
  variant = 'primary',
  onConfirm,
  onCancel,
}) => (
  <Modal transparent visible={visible} animationType="fade" onRequestClose={onCancel}>
    <Pressable style={styles.modalOverlay} onPress={onCancel}>
      <Pressable style={styles.modalContent} onPress={() => {}}>
        <Text style={styles.modalTitle}>{title}</Text>
        <Text style={styles.modalMessage}>{message}</Text>
        <View style={styles.modalActions}>
          <AppButton
            title={cancelLabel}
            onPress={onCancel}
            variant="ghost"
            size="md"
            style={{ flex: 1, marginRight: Spacing.sm }}
          />
          <AppButton
            title={confirmLabel}
            onPress={onConfirm}
            variant={variant === 'danger' ? 'danger' : 'primary'}
            size="md"
            style={{ flex: 1 }}
          />
        </View>
      </Pressable>
    </Pressable>
  </Modal>
);

// ═══════════════════════════════════════════════════════
// Divider — Simple horizontal line
// ═══════════════════════════════════════════════════════
export const Divider: React.FC<{ style?: ViewStyle }> = ({ style }) => (
  <View style={[styles.divider, style]} />
);

// ═══════════════════════════════════════════════════════
// Styles
// ═══════════════════════════════════════════════════════
const styles = StyleSheet.create({
  // Button
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  fullWidth: {
    width: '100%',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontWeight: Typography.fontWeight.semiBold,
  },
  iconLeft: {
    marginRight: Spacing.sm,
  },
  iconRight: {
    marginLeft: Spacing.sm,
  },

  // Input
  inputContainer: {
    marginBottom: Spacing.base,
  },
  inputLabel: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceAlt,
    borderRadius: BorderRadius.base,
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
    height: ComponentTokens.input.height,
    paddingHorizontal: ComponentTokens.input.paddingHorizontal,
  },
  inputWrapperFocused: {
    borderColor: Colors.borderFocus,
    backgroundColor: Colors.surface,
  },
  inputWrapperError: {
    borderColor: Colors.error,
    backgroundColor: Colors.errorLight,
  },
  inputIcon: {
    marginRight: Spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: ComponentTokens.input.fontSize,
    color: Colors.textPrimary,
    paddingLeft: 0,
  },
  rightIconBtn: {
    padding: Spacing.xs,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  errorText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.error,
    marginLeft: Spacing.xs,
  },

  // Card
  card: {
    backgroundColor: Colors.surface,
    borderRadius: ComponentTokens.card.borderRadius,
    padding: ComponentTokens.card.padding,
    ...Shadows.md,
  },

  // Badge
  badge: {
    height: ComponentTokens.badge.height,
    paddingHorizontal: ComponentTokens.badge.paddingHorizontal,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: ComponentTokens.badge.fontSize,
    fontWeight: Typography.fontWeight.semiBold,
  },

  // Loading
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
  },
  loadingText: {
    marginTop: Spacing.base,
    fontSize: Typography.fontSize.md,
    color: Colors.textSecondary,
  },

  // Empty
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xxl,
  },
  emptyIconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.base,
  },
  emptyTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semiBold,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: Typography.fontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },

  // SearchBar
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceAlt,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.base,
    height: 44,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  searchIcon: {
    marginRight: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: Typography.fontSize.md,
    color: Colors.textPrimary,
  },

  // Modal / ConfirmDialog
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    width: '100%',
    maxWidth: 360,
    ...Shadows.xl,
  },
  modalTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  modalMessage: {
    fontSize: Typography.fontSize.md,
    color: Colors.textSecondary,
    lineHeight: Typography.fontSize.md * Typography.lineHeight.normal,
    marginBottom: Spacing.xl,
  },
  modalActions: {
    flexDirection: 'row',
  },

  // Divider
  divider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: Spacing.base,
  },
});
