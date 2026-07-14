// app/logout.tsx
// [Person A] Session Termination Handler
// ============================================================
// Confirmation dialog before signing out.
// Clears local state and redirects to login.
// ============================================================

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { signOut } from 'firebase/auth';
import { Ionicons } from '@expo/vector-icons';
import { auth } from '../config/firebase';
import { AppButton } from '../components/UI';
import Header from '../components/Header';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../constants/theme';

export default function LogoutScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleLogout = async () => {
    setIsLoading(true);
    try {
      await signOut(auth);
      router.replace('/login');
    } catch (error) {
      Alert.alert('Error', 'Gagal logout. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Header title="Keluar" showBack variant="solid" />

      <View style={styles.content}>
        {/* Warning Icon */}
        <View style={styles.iconCircle}>
          <Ionicons name="log-out-outline" size={48} color={Colors.warning} />
        </View>

        <Text style={styles.title}>Keluar dari Aplikasi?</Text>
        <Text style={styles.subtitle}>
          Anda akan keluar dari sesi saat ini.{'\n'}
          Anda perlu login kembali untuk mengakses aplikasi.
        </Text>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <AppButton
            title="Ya, Keluar"
            onPress={handleLogout}
            loading={isLoading}
            variant="danger"
            fullWidth
            icon="log-out-outline"
          />

          <AppButton
            title="Batal"
            onPress={() => router.back()}
            variant="outline"
            fullWidth
            style={{ marginTop: Spacing.md }}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
    padding: Spacing.xl,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.warningLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  title: {
    fontSize: Typography.fontSize.xxl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: Typography.fontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: Typography.fontSize.md * Typography.lineHeight.normal,
    marginBottom: Spacing.xxxl,
  },
  actions: {
    width: '100%',
    maxWidth: 320,
  },
});
