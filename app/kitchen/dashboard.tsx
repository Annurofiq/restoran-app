// app/kitchen/dashboard.tsx
// [Person C] Kitchen Summary Overview
// ============================================================
// Ringkasan stasiun dapur dan beban kerja saat ini.
// ============================================================

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import {
  collection,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { db } from '../../config/firebase';
import Header from '../../components/Header';
import { AppCard, LoadingSpinner, AppButton } from '../../components/UI';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../constants/theme';
import { useAuth } from '../_layout';

export default function KitchenDashboardScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [metrics, setMetrics] = useState({
    pending: 0,
    cooking: 0,
    readyToday: 0,
  });

 useEffect(() => {
  // Memantau semua pesanan aktif untuk dashboard dapur
  const q = query(
    collection(db, 'pesanan'),
    where('status', 'in', ['pending', 'cooking', 'ready', 'served', 'completed', 'paid'])
  );

  const unsubscribe = onSnapshot(q, (snapshot) => {
    let pendingCount = 0;
    let cookingCount = 0;
    let readyCount = 0;

    // Filter hitungan untuk pesanan selesai hari ini
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    snapshot.forEach((doc) => {
      const data = doc.data();
      
      // Baik status 'pending' maupun 'paid' (baru bayar dari kasir) masuk ke Tiket Masuk
      if (data.status === 'pending' || data.status === 'paid') {
        pendingCount++;
      } 
      // Sedang dimasak
      else if (data.status === 'cooking') {
        cookingCount++;
      } 
      // Sudah selesai hari ini
      else if (['ready', 'served', 'completed'].includes(data.status)) {
        if (data.createdAt && typeof data.createdAt.toDate === 'function' && data.createdAt.toDate() >= today) {
          readyCount++;
        }
      }
    });

    // KUNCI PERBAIKAN: Di file dashboard harus pakai setMetrics, bukan setPendingOrders!
    setMetrics({
      pending: pendingCount,
      cooking: cookingCount,
      readyToday: readyCount,
    });
    setIsLoading(false);
  }, (error) => {
    console.error("Error fetching kitchen dashboard:", error);
    setIsLoading(false);
  });

  return () => unsubscribe();
}, []);

  if (isLoading) return <LoadingSpinner />;


  return (
    <View style={styles.container}>
      <Header title="Kitchen Dashboard" variant="gradient" />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <View style={styles.headerInfo}>
          <Text style={styles.welcomeText}>Halo, Kru Dapur!</Text>
          <Text style={styles.dateText}>
            {new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())}
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Beban Kerja Saat Ini</Text>

        <View style={styles.statusGrid}>
          <TouchableOpacity 
            style={styles.gridItem} 
            activeOpacity={0.8}
            onPress={() => router.push('/kitchen/daftar_pesanan')}
          >
            <AppCard style={{ ...styles.statusCard, borderColor: Colors.warningLight, borderWidth: 2 }}>
              <View style={styles.iconBoxRow}>
                <Ionicons name="notifications" size={32} color={Colors.warning} />
                {metrics.pending > 0 && <View style={styles.alertDot} />}
              </View>
              <Text style={[styles.statusCount, { color: Colors.warning }]}>{metrics.pending}</Text>
              <Text style={styles.statusLabel}>Tiket Masuk</Text>
              <Text style={styles.statusSub}>Perlu Dimasak</Text>
            </AppCard>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.gridItem} 
            activeOpacity={0.8}
            onPress={() => router.push('/kitchen/proses_pesanan')}
          >
            <AppCard style={{ ...styles.statusCard, borderColor: Colors.infoLight, borderWidth: 2 }}>
              <Ionicons name="flame" size={32} color={Colors.info} />
              <Text style={[styles.statusCount, { color: Colors.info }]}>{metrics.cooking}</Text>
              <Text style={styles.statusLabel}>Sedang Dimasak</Text>
              <Text style={styles.statusSub}>Dalam Proses</Text>
            </AppCard>
          </TouchableOpacity>
        </View>

        <AppCard style={styles.completedCard}>
          <View style={styles.completedContent}>
            <View>
              <Text style={styles.completedLabel}>Pesanan Selesai Hari Ini</Text>
              <Text style={styles.completedCount}>{metrics.readyToday} Tiket</Text>
            </View>
            <View style={styles.completedIconBox}>
              <Ionicons name="checkmark-done" size={32} color={Colors.success} />
            </View>
          </View>
        </AppCard>

        {/* Quick Settings / Logout for Kitchen */}
        <Text style={[styles.sectionTitle, { marginTop: Spacing.xl }]}>Pengaturan Stasiun</Text>
        <AppCard style={styles.settingsCard}>
          <View style={styles.accountRow}>
            <View style={styles.accountIcon}>
              <Ionicons name="person" size={24} color={Colors.primary} />
            </View>
            <View style={styles.accountInfo}>
              <Text style={styles.accountRole}>Akun Dapur (KDS)</Text>
              <Text style={styles.accountEmail}>{user?.email}</Text>
            </View>
          </View>
          <AppButton
            title="Keluar (Logout)"
            onPress={() => router.replace('/logout')}
            variant="outline"
            icon="log-out-outline"
            fullWidth
            style={{ marginTop: Spacing.md }}
          />
        </AppCard>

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
  headerInfo: {
    marginBottom: Spacing.xl,
    paddingHorizontal: Spacing.xs,
  },
  welcomeText: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  dateText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  statusGrid: {
    flexDirection: 'row',
    marginHorizontal: -Spacing.xs,
    marginBottom: Spacing.md,
  },
  gridItem: {
    flex: 1,
    paddingHorizontal: Spacing.xs,
  },
  statusCard: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    backgroundColor: Colors.surface,
  },
  iconBoxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  alertDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.error,
    position: 'absolute',
    top: -4,
    right: -8,
    borderWidth: 2,
    borderColor: Colors.surface,
  },
  statusCount: {
    fontSize: Typography.fontSize.display,
    fontWeight: Typography.fontWeight.bold,
    marginTop: Spacing.sm,
  },
  statusLabel: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginTop: 4,
  },
  statusSub: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  completedCard: {
    backgroundColor: Colors.successLight,
    borderWidth: 0,
    marginBottom: Spacing.md,
  },
  completedContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  completedLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.success,
    fontWeight: Typography.fontWeight.medium,
  },
  completedCount: {
    fontSize: Typography.fontSize.xxl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.success,
    marginTop: 4,
  },
  completedIconBox: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsCard: {
    padding: Spacing.md,
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  accountIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  accountInfo: {
    flex: 1,
  },
  accountRole: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  accountEmail: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
});
