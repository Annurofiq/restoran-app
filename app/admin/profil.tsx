// app/admin/profil.tsx
// [Person C] Admin Profile & Credentials
// ============================================================
// Halaman profil pengguna untuk melihat informasi akun,
// pengaturan kredensial, dan logout.
// ============================================================

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../app/_layout';
import Header from '../../components/Header';
import { AppCard, Divider, AppButton } from '../../components/UI';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../constants/theme';

export default function AdminProfileScreen() {
  const { user } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    router.replace('/logout');
  };

  return (
    <View style={styles.container}>
      <Header title="Profil Admin" />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarBox}>
            <Text style={styles.avatarText}>
              {user?.email ? user.email.charAt(0).toUpperCase() : 'A'}
            </Text>
            <View style={styles.roleBadge}>
              <Text style={styles.roleText}>Admin</Text>
            </View>
          </View>
          <Text style={styles.emailText}>{user?.email || 'admin@example.com'}</Text>
          <Text style={styles.uidText}>ID: {user?.uid || 'Unknown'}</Text>
        </View>

        <Text style={styles.sectionTitle}>Akun & Keamanan</Text>
        
        <AppCard noPadding style={styles.menuCard}>
          <TouchableOpacity style={styles.menuItem}>
            <View style={[styles.menuIconBox, { backgroundColor: Colors.primaryLight }]}>
              <Ionicons name="person-outline" size={20} color={Colors.primary} />
            </View>
            <Text style={styles.menuItemText}>Ubah Informasi Pribadi</Text>
            <Ionicons name="chevron-forward" size={20} color={Colors.textLight} />
          </TouchableOpacity>
          
          <Divider style={{ marginVertical: 0 }} />
          
          <TouchableOpacity style={styles.menuItem}>
            <View style={[styles.menuIconBox, { backgroundColor: Colors.warningLight }]}>
              <Ionicons name="lock-closed-outline" size={20} color={Colors.warning} />
            </View>
            <Text style={styles.menuItemText}>Ubah Kata Sandi</Text>
            <Ionicons name="chevron-forward" size={20} color={Colors.textLight} />
          </TouchableOpacity>
        </AppCard>

        <Text style={styles.sectionTitle}>Pengaturan Aplikasi</Text>
        
        <AppCard noPadding style={styles.menuCard}>
          <TouchableOpacity style={styles.menuItem}>
            <View style={[styles.menuIconBox, { backgroundColor: Colors.infoLight }]}>
              <Ionicons name="notifications-outline" size={20} color={Colors.info} />
            </View>
            <Text style={styles.menuItemText}>Notifikasi Dapur</Text>
            <Ionicons name="chevron-forward" size={20} color={Colors.textLight} />
          </TouchableOpacity>
          
          <Divider style={{ marginVertical: 0 }} />
          
          <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/admin/pengaturan')}>
            <View style={[styles.menuIconBox, { backgroundColor: Colors.successLight }]}>
              <Ionicons name="settings-outline" size={20} color={Colors.success} />
            </View>
            <Text style={styles.menuItemText}>Parameter Toko Global</Text>
            <Ionicons name="chevron-forward" size={20} color={Colors.textLight} />
          </TouchableOpacity>
        </AppCard>

        <AppButton
          title="Keluar (Logout)"
          onPress={handleLogout}
          variant="danger"
          icon="log-out-outline"
          fullWidth
          style={styles.logoutButton}
        />

        <Text style={styles.versionText}>Rumah Makan POS v1.0.0</Text>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxxl,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: Spacing.xxl,
    marginTop: Spacing.md,
  },
  avatarBox: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
    ...Shadows.md,
    position: 'relative',
  },
  avatarText: {
    fontSize: 40,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textWhite,
  },
  roleBadge: {
    position: 'absolute',
    bottom: -10,
    backgroundColor: Colors.accent,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
    borderWidth: 2,
    borderColor: Colors.background,
  },
  roleText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textWhite,
  },
  emailText: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  uidText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
    marginLeft: Spacing.xs,
  },
  menuCard: {
    marginBottom: Spacing.xl,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
  },
  menuIconBox: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  menuItemText: {
    flex: 1,
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
  },
  logoutButton: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  versionText: {
    textAlign: 'center',
    fontSize: Typography.fontSize.xs,
    color: Colors.textLight,
  },
});
