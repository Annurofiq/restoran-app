// components/Header.tsx
// [Person A] Top Navigation Bar
// ============================================================
// Shared header component for all screens.
// Supports title, back button, and optional right actions.
// ============================================================

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Platform,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors, Typography, Spacing, Shadows, ComponentTokens } from '../constants/theme';

type HeaderVariant = 'solid' | 'transparent' | 'gradient';

interface HeaderAction {
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  badge?: number;
}

interface HeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBackPress?: () => void;
  variant?: HeaderVariant;
  rightActions?: HeaderAction[];
  backgroundColor?: string;
  textColor?: string;
  style?: ViewStyle;
}

const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  showBack = false,
  onBackPress,
  variant = 'solid',
  rightActions = [],
  backgroundColor,
  textColor,
  style,
}) => {
  const router = useRouter();

  const handleBack = () => {
    if (onBackPress) {
      onBackPress();
    } else {
      router.back();
    }
  };

  const getBgColor = () => {
    if (backgroundColor) return backgroundColor;
    switch (variant) {
      case 'solid': return Colors.surface;
      case 'transparent': return 'transparent';
      case 'gradient': return Colors.primary;
      default: return Colors.surface;
    }
  };

  const getTextColor = () => {
    if (textColor) return textColor;
    switch (variant) {
      case 'gradient': return Colors.textWhite;
      default: return Colors.textPrimary;
    }
  };

  const getIconColor = () => {
    if (textColor) return textColor;
    switch (variant) {
      case 'gradient': return Colors.textWhite;
      default: return Colors.textPrimary;
    }
  };

  const statusBarStyle = variant === 'gradient' ? 'light-content' : 'dark-content';

  return (
    <>
      <StatusBar barStyle={statusBarStyle} />
      <View
        style={[
          styles.container,
          { backgroundColor: getBgColor() },
          variant === 'solid' && Shadows.sm,
          style,
        ]}
      >
        <View style={styles.statusBarSpacer} />
        <View style={styles.content}>
          {/* Left Section */}
          <View style={styles.leftSection}>
            {showBack && (
              <TouchableOpacity
                onPress={handleBack}
                style={styles.backButton}
                activeOpacity={0.7}
              >
                <Ionicons name="chevron-back" size={24} color={getIconColor()} />
              </TouchableOpacity>
            )}
          </View>

          {/* Center Section */}
          <View style={styles.centerSection}>
            <Text
              style={[styles.title, { color: getTextColor() }]}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {title}
            </Text>
            {subtitle && (
              <Text
                style={[styles.subtitle, { color: getTextColor(), opacity: 0.7 }]}
                numberOfLines={1}
              >
                {subtitle}
              </Text>
            )}
          </View>

          {/* Right Section */}
          <View style={styles.rightSection}>
            {rightActions.map((action, index) => (
              <TouchableOpacity
                key={index}
                onPress={action.onPress}
                style={styles.actionButton}
                activeOpacity={0.7}
              >
                <Ionicons name={action.icon} size={22} color={getIconColor()} />
                {action.badge != null && action.badge > 0 && (
                  <View style={styles.badgeContainer}>
                    <Text style={styles.badgeText}>
                      {action.badge > 99 ? '99+' : action.badge}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    </>
  );
};

const STATUSBAR_HEIGHT = Platform.OS === 'android' ? (StatusBar.currentHeight || 24) : 44;

const styles = StyleSheet.create({
  container: {
    zIndex: 100,
  },
  statusBarSpacer: {
    height: STATUSBAR_HEIGHT,
  },
  content: {
    height: ComponentTokens.header.height,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
  },
  leftSection: {
    width: 40,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  centerSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rightSection: {
    minWidth: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  title: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
  },
  subtitle: {
    fontSize: Typography.fontSize.xs,
    marginTop: 1,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: Spacing.xs,
  },
  badgeContainer: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: Colors.error,
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textWhite,
  },
});

export default Header;
