// app/lupa_password.tsx
// [Person A] Password Recovery Layout
// ============================================================
// Email input for password reset using Firebase Auth.
// ============================================================

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { sendPasswordResetEmail } from 'firebase/auth';
import { Ionicons } from '@expo/vector-icons';
import { auth } from '../config/firebase';
import { AppButton, AppInput } from '../components/UI';
import Header from '../components/Header';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../constants/theme';

export default function LupaPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [error, setError] = useState('');

  const validate = (): boolean => {
    if (!email.trim()) {
      setError('Email wajib diisi');
      return false;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError('Format email tidak valid');
      return false;
    }
    setError('');
    return true;
  };

  const handleResetPassword = async () => {
    if (!validate()) return;

    setIsLoading(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setIsSent(true);
    } catch (error: any) {
      let message = 'Terjadi kesalahan. Silakan coba lagi.';
      switch (error.code) {
        case 'auth/user-not-found':
          message = 'Email tidak terdaftar.';
          break;
        case 'auth/invalid-email':
          message = 'Format email tidak valid.';
          break;
        case 'auth/too-many-requests':
          message = 'Terlalu banyak percobaan. Coba lagi nanti.';
          break;
      }
      Alert.alert('Gagal', message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Header title="Lupa Password" showBack variant="solid" />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <View style={styles.content}>
          {!isSent ? (
            // ── Email Input Form ────────────────────────
            <>
              <View style={styles.iconCircle}>
                <Ionicons name="key-outline" size={40} color={Colors.primary} />
              </View>

              <Text style={styles.title}>Reset Password</Text>
              <Text style={styles.subtitle}>
                Masukkan email yang terdaftar. Kami akan mengirimkan link untuk mengatur ulang password Anda.
              </Text>

              <AppInput
                label="Email"
                icon="mail-outline"
                placeholder="contoh@email.com"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (error) setError('');
                }}
                error={error}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />

              <AppButton
                title="Kirim Link Reset"
                onPress={handleResetPassword}
                loading={isLoading}
                fullWidth
                icon="send-outline"
                style={{ marginTop: Spacing.md }}
              />

              <AppButton
                title="Kembali ke Login"
                onPress={() => router.back()}
                variant="ghost"
                fullWidth
                style={{ marginTop: Spacing.sm }}
              />
            </>
          ) : (
            // ── Success State ────────────────────────────
            <>
              <View style={styles.successCircle}>
                <Ionicons name="checkmark-circle" size={56} color={Colors.success} />
              </View>

              <Text style={styles.title}>Email Terkirim! ✉️</Text>
              <Text style={styles.subtitle}>
                Link reset password telah dikirim ke{'\n'}
                <Text style={styles.emailHighlight}>{email}</Text>
                {'\n\n'}Periksa kotak masuk email Anda dan ikuti instruksi untuk mengatur ulang password.
              </Text>

              <AppButton
                title="Kembali ke Login"
                onPress={() => router.replace('/login')}
                fullWidth
                icon="log-in-outline"
                style={{ marginTop: Spacing.xl }}
              />

              <AppButton
                title="Kirim Ulang"
                onPress={() => {
                  setIsSent(false);
                }}
                variant="ghost"
                fullWidth
                style={{ marginTop: Spacing.sm }}
              />
            </>
          )}
        </View>
      </KeyboardAvoidingView>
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
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: Spacing.xl,
  },
  successCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.successLight,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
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
    marginBottom: Spacing.xl,
  },
  emailHighlight: {
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary,
  },
});
