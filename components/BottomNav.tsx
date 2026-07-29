// components/BottomNav.tsx
// [Person A] Bottom Application Tab Bar
// ============================================================
// Dynamic bottom navigation based on user role.
// Renders different tabs for admin, kasir, and kitchen roles.
// ============================================================

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, usePathname } from 'expo-router';
import { Colors, Typography, Spacing, Shadows, ComponentTokens, BorderRadius } from '../constants/theme';
import { UserRole } from '../config/firebase';

// ── Tab Configuration per Role ─────────────────────────
interface TabItem {
  name: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconActive: keyof typeof Ionicons.glyphMap;
  route: string;
}

const ADMIN_TABS: TabItem[] = [
  { name: 'dashboard', label: 'Dashboard', icon: 'grid-outline', iconActive: 'grid', route: '/admin/dashboard' },
  { name: 'pesanan', label: 'Pesanan', icon: 'receipt-outline', iconActive: 'receipt', route: '/admin/pesanan' },
  { name: 'menu', label: 'Menu', icon: 'restaurant-outline', iconActive: 'restaurant', route: '/admin/menu' },
  { name: 'dapur', label: 'Dapur', icon: 'flame-outline', iconActive: 'flame', route: '/admin/dapur' },
  { name: 'profil', label: 'Profil', icon: 'person-outline', iconActive: 'person', route: '/admin/profil' },
];

const KASIR_TABS: TabItem[] = [
  { name: 'dashboard', label: 'Dashboard', icon: 'grid-outline', iconActive: 'grid', route: '/kasir/dashboard' },
  { name: 'pesanan', label: 'Pesanan', icon: 'cart-outline', iconActive: 'cart', route: '/kasir/pesanan' },
  { name: 'pembayaran', label: 'Bayar', icon: 'wallet-outline', iconActive: 'wallet', route: '/kasir/pembayaran' },
  { name: 'cetak', label: 'Struk', icon: 'print-outline', iconActive: 'print', route: '/kasir/cetak_struk' },
  { name: 'profil', label: 'Profil', icon: 'person-outline', iconActive: 'person', route: '/kasir/profil' },
];

const KITCHEN_TABS: TabItem[] = [
  { name: 'dashboard', label: 'Dashboard', icon: 'grid-outline', iconActive: 'grid', route: '/kitchen/dashboard' },
  { name: 'daftar', label: 'Antrian', icon: 'list-outline', iconActive: 'list', route: '/kitchen/daftar_pesanan' },
  { name: 'proses', label: 'Masak', icon: 'flame-outline', iconActive: 'flame', route: '/kitchen/proses_pesanan' },
  { name: 'selesai', label: 'Selesai', icon: 'checkmark-circle-outline', iconActive: 'checkmark-circle', route: '/kitchen/selesai' },
];

function getTabsForRole(role: UserRole): TabItem[] {
  switch (role) {
    case 'admin': return ADMIN_TABS;
    case 'kasir': return KASIR_TABS;
    case 'kitchen': return KITCHEN_TABS;
    default: return [];
  }
}

interface BottomNavProps {
  role: UserRole;
}

const BottomNav: React.FC<BottomNavProps> = ({ role }) => {
  const router = useRouter();
  const pathname = usePathname();
  const tabs = getTabsForRole(role);

  const isActive = (route: string) => {
    return pathname === route || pathname.startsWith(route + '/');
  };

  return (
    <View style={styles.container}>
      <View style={styles.tabBar}>
        {tabs.map((tab) => {
          const active = isActive(tab.route);

          return (
            <TouchableOpacity
              key={tab.name}
              style={styles.tab}
              onPress={() => router.push(tab.route as any)}
              activeOpacity={0.7}
            >
              {active && <View style={styles.activeIndicator} />}
              <View style={[styles.iconContainer, active && styles.iconContainerActive]}>
                <Ionicons
                  name={active ? tab.iconActive : tab.icon}
                  size={22}
                  color={active ? Colors.primary : Colors.textLight}
                />
              </View>
              <Text
                style={[
                  styles.label,
                  active ? styles.labelActive : styles.labelInactive,
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      {/* Safe area bottom padding */}
      <View style={styles.safeArea} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    ...Shadows.lg,
  },
  tabBar: {
    flexDirection: 'row',
    height: ComponentTokens.bottomNav.height,
    alignItems: 'center',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
    position: 'relative',
  },
  activeIndicator: {
    position: 'absolute',
    top: 0,
    width: 20,
    height: 3,
    borderRadius: 2,
    backgroundColor: Colors.primary,
  },
  iconContainer: {
    width: 36,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BorderRadius.sm,
  },
  iconContainerActive: {
    backgroundColor: Colors.primarySurface,
  },
  label: {
    fontSize: Typography.fontSize.xs,
    marginTop: 2,
  },
  labelActive: {
    color: Colors.primary,
    fontWeight: Typography.fontWeight.semiBold,
  },
  labelInactive: {
    color: Colors.textLight,
    fontWeight: Typography.fontWeight.regular,
  },
  safeArea: {
    height: Platform.OS === 'ios' ? 20 : 0,
    backgroundColor: Colors.surface,
  },
});

export default BottomNav;
