// app/register.tsx
// [Person A] Registration Screen
// ============================================================
// Registration form: nama, email, password, role selection.
// Creates Firebase Auth user and Firestore profile.
// ============================================================

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Ionicons } from '@expo/vector-icons';
import { auth, db, UserRole, ROLE_ROUTES, ROLE_LABELS } from '../config/firebase';
import { AppButton, AppInput } from '../components/UI';
import Header from '../components/Header';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../constants/theme';

const ROLES: { value: UserRole; label: string; icon: keyof typeof Ionicons.glyphMap; description: string }[] = [
  { value: 'admin', label: 'Administrator', icon: 'shield-checkmark', description: 'Kelola data master & laporan' },
  { value: 'kasir', label: 'Kasir', icon: 'card', description: 'Proses transaksi & pembayaran' },
  { value: 'kitchen', label: 'Dapur', icon: 'flame', description: 'Kelola antrian & proses pesanan' },
];

export default function RegisterScreen() {
  const router = useRouter();
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!nama.trim()) newErrors.nama = 'Nama wajib diisi';
    if (!email.trim()) {
      newErrors.email = 'Email wajib diisi';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Format email tidak valid';
    }
    if (!password) {
      newErrors.password = 'Password wajib diisi';
    } else if (password.length < 6) {
      newErrors.password = 'Password minimal 6 karakter';
    }
    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Password tidak cocok';
    }
    if (!selectedRole) {
      newErrors.role = 'Pilih role terlebih dahulu';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;

    setIsLoading(true);
    try {
      // Create Firebase Auth user
      const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const uid = userCredential.user.uid;

      // Update display name
      await updateProfile(userCredential.user, { displayName: nama.trim() });

      // Save user profile to Firestore
      await setDoc(doc(db, 'users', uid), {
        uid,
        email: email.trim(),
        nama: nama.trim(),
        role: selectedRole,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      Alert.alert(
        'Registrasi Berhasil! 🎉',
        `Akun ${ROLE_LABELS[selectedRole!]} telah berhasil dibuat.`,
        [
          {
            text: 'Lanjutkan',
            onPress: () => router.replace(ROLE_ROUTES[selectedRole!] as any),
          },
        ]
      );
    } catch (error: any) {
      let message = 'Terjadi kesalahan. Silakan coba lagi.';
      switch (error.code) {
        case 'auth/email-already-in-use':
          message = 'Email sudah terdaftar. Gunakan email lain.';
          break;
        case 'auth/invalid-email':
          message = 'Format email tidak valid.';
          break;
        case 'auth/weak-password':
          message = 'Password terlalu lemah. Gunakan minimal 6 karakter.';
          break;
      }
      Alert.alert('Registrasi Gagal', message);
    } finally {
      setIsLoading(false);
    }
  };

  const clearError = (field: string) => {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined as any }));
  };

  return (
    <View style={styles.container}>
      <Header title="Buat Akun" showBack variant="solid" />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>Registrasi</Text>
          <Text style={styles.subtitle}>Lengkapi data berikut untuk membuat akun baru</Text>

          {/* Form Fields */}
          <AppInput
            label="Nama Lengkap"
            icon="person-outline"
            placeholder="Masukkan nama lengkap"
            value={nama}
            onChangeText={(text) => { setNama(text); clearError('nama'); }}
            error={errors.nama}
            autoCapitalize="words"
          />

          <AppInput
            label="Email"
            icon="mail-outline"
            placeholder="contoh@email.com"
            value={email}
            onChangeText={(text) => { setEmail(text); clearError('email'); }}
            error={errors.email}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <AppInput
            label="Password"
            icon="lock-closed-outline"
            placeholder="Minimal 6 karakter"
            value={password}
            onChangeText={(text) => { setPassword(text); clearError('password'); }}
            error={errors.password}
            secureTextEntry={!showPassword}
            rightIcon={showPassword ? 'eye-off-outline' : 'eye-outline'}
            onRightIconPress={() => setShowPassword(!showPassword)}
          />

          <AppInput
            label="Konfirmasi Password"
            icon="lock-closed-outline"
            placeholder="Ulangi password"
            value={confirmPassword}
            onChangeText={(text) => { setConfirmPassword(text); clearError('confirmPassword'); }}
            error={errors.confirmPassword}
            secureTextEntry={!showPassword}
          />

          {/* Role Selection */}
          <Text style={styles.roleLabel}>Pilih Role</Text>
          {errors.role && (
            <View style={styles.errorRow}>
              <Ionicons name="alert-circle" size={14} color={Colors.error} />
              <Text style={styles.errorText}>{errors.role}</Text>
            </View>
          )}
          <View style={styles.roleGrid}>
            {ROLES.map((role) => (
              <TouchableOpacity
                key={role.value}
                style={[
                  styles.roleCard,
                  selectedRole === role.value && styles.roleCardSelected,
                ]}
                onPress={() => { setSelectedRole(role.value); clearError('role'); }}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.roleIconCircle,
                    selectedRole === role.value && styles.roleIconCircleSelected,
                  ]}
                >
                  <Ionicons
                    name={role.icon}
                    size={24}
                    color={selectedRole === role.value ? Colors.textWhite : Colors.primary}
                  />
                </View>
                <Text
                  style={[
                    styles.roleTitle,
                    selectedRole === role.value && styles.roleTitleSelected,
                  ]}
                >
                  {role.label}
                </Text>
                <Text style={styles.roleDesc}>{role.description}</Text>
                {selectedRole === role.value && (
                  <View style={styles.checkmark}>
                    <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>

          {/* Register Button */}
          <AppButton
            title="Daftar"
            onPress={handleRegister}
            loading={isLoading}
            fullWidth
            icon="person-add-outline"
            style={{ marginTop: Spacing.lg }}
          />

          {/* Login Link */}
          <View style={styles.loginRow}>
            <Text style={styles.loginText}>Sudah punya akun? </Text>
            <TouchableOpacity onPress={() => router.back()}>
              <Text style={styles.loginLink}>Masuk</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: Spacing.xl,
    paddingBottom: Spacing.section,
  },
  title: {
    fontSize: Typography.fontSize.xxl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: Typography.fontSize.md,
    color: Colors.textSecondary,
    marginBottom: Spacing.xl,
  },
  roleLabel: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  errorText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.error,
    marginLeft: Spacing.xs,
  },
  roleGrid: {
    gap: Spacing.md,
    marginBottom: Spacing.base,
  },
  roleCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.base,
    padding: Spacing.base,
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
    ...Shadows.sm,
  },
  roleCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primarySurface,
  },
  roleIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  roleIconCircleSelected: {
    backgroundColor: Colors.primary,
  },
  roleTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semiBold,
    color: Colors.textPrimary,
  },
  roleTitleSelected: {
    color: Colors.primary,
  },
  roleDesc: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    position: 'absolute',
    bottom: Spacing.md,
    left: 76,
  },
  checkmark: {
    position: 'absolute',
    top: Spacing.md,
    right: Spacing.md,
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: Spacing.xl,
  },
  loginText: {
    fontSize: Typography.fontSize.md,
    color: Colors.textSecondary,
  },
  loginLink: {
    fontSize: Typography.fontSize.md,
    color: Colors.primary,
    fontWeight: Typography.fontWeight.bold,
  },
});
