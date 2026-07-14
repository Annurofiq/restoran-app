// app/index.tsx
// [Person A] Landing Splash Screen / Redirector
// ============================================================
// Checks auth state and redirects to login or role dashboard.
// ============================================================

import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from './_layout';
import { ROLE_ROUTES } from '../config/firebase';
import { Colors, Typography, Spacing } from '../constants/theme';

export default function IndexScreen() {
  const router = useRouter();
  const { user, role, isLoading } = useAuth();
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const scaleAnim = React.useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    // Entry animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  useEffect(() => {
    if (isLoading) return;

    const timer = setTimeout(() => {
      if (user && role) {
        // User is logged in, redirect to their role dashboard
        router.replace(ROLE_ROUTES[role] as any);
      } else {
        // User is not logged in, redirect to login
        router.replace('/login');
      }
    }, 1500); // Show splash for 1.5 seconds

    return () => clearTimeout(timer);
  }, [user, role, isLoading]);

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.content,
          { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
        ]}
      >
        {/* Logo Icon */}
        <View style={styles.logoCircle}>
          <Ionicons name="restaurant" size={48} color={Colors.textWhite} />
        </View>

        {/* App Name */}
        <Text style={styles.appName}>Rumah Makan</Text>
        <Text style={styles.appSubtitle}>POS & Kitchen Management</Text>

        {/* Loading Indicator */}
        <View style={styles.loadingRow}>
          <ActivityIndicator size="small" color={Colors.primaryLight} />
          <Text style={styles.loadingText}>Memuat...</Text>
        </View>
      </Animated.View>

      {/* Footer */}
      <Text style={styles.footer}>v1.0.0</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  appName: {
    fontSize: Typography.fontSize.display,
    fontWeight: Typography.fontWeight.extraBold,
    color: Colors.textWhite,
    letterSpacing: 1,
  },
  appSubtitle: {
    fontSize: Typography.fontSize.md,
    color: 'rgba(255,255,255,0.8)',
    marginTop: Spacing.xs,
    letterSpacing: 0.5,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.xxxl,
  },
  loadingText: {
    fontSize: Typography.fontSize.sm,
    color: 'rgba(255,255,255,0.7)',
    marginLeft: Spacing.sm,
  },
  footer: {
    position: 'absolute',
    bottom: 40,
    fontSize: Typography.fontSize.sm,
    color: 'rgba(255,255,255,0.4)',
  },
});
