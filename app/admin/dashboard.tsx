// app/admin/dashboard.tsx
// [Person C] Management Analytics Summary Counters
// ============================================================
// Menampilkan ringkasan data penting harian dan navigasi ke
// laporan yang lebih detail.
// ============================================================

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import {
  collection,
  onSnapshot,
  query,
  where,
  Timestamp,
} from 'firebase/firestore';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { db } from '../../config/firebase';
import Header from '../../components/Header';
import { AppCard } from '../../components/UI';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../constants/theme';

export default function AdminDashboardScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [metrics, setMetrics] = useState({
    pendapatanHariIni: 0,
    totalPesanan: 0,
    pesananSelesai: 0,
    pesananAktif: 0,
  });

  useEffect(() => {
    // Menghitung batas awal hari ini
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const q = query(
      collection(db, 'pesanan'),
      where('createdAt', '>=', Timestamp.fromDate(today))
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      let pendapatan = 0;
      let total = 0;
      let selesai = 0;
      let aktif = 0;

      snapshot.forEach((doc) => {
        const data = doc.data();
        total += 1;
        
        if (data.status === 'completed' || data.status === 'paid') {
          selesai += 1;
          pendapatan += data.totalAmount || 0;
        } else if (data.status !== 'cancelled') {
          aktif += 1;
        }
      });

      setMetrics({
        pendapatanHariIni: pendapatan,
        totalPesanan: total,
        pesananSelesai: selesai,
        pesananAktif: aktif,
      });
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching dashboard data:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const formatRupiah = (angka: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(angka);
  };

  const MetricCard = ({ title, value, icon, color, onPress }: any) => (
    <AppCard style={styles.metricCard} onPress={onPress}>
      <View style={[styles.iconBox, { backgroundColor: color + '20' }]}>
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <View style={styles.metricInfo}>
        <Text style={styles.metricValue}>{value}</Text>
        <Text style={styles.metricTitle}>{title}</Text>
      </View>
    </AppCard>
  );

  return (
    <View style={styles.container}>
      <Header title="Dashboard Analytics" variant="gradient" />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>Ringkasan Hari Ini</Text>
        
        {isLoading ? (
          <View style={styles.loadingWrapper}>
            <ActivityIndicator size="large" color={Colors.primary} />
          </View>
        ) : (
          <>
            {/* Main Revenue Card */}
            <AppCard style={styles.revenueCard}>
              <View style={styles.revenueContent}>
                <View>
                  <Text style={styles.revenueLabel}>Pendapatan Hari Ini</Text>
                  <Text style={styles.revenueValue}>{formatRupiah(metrics.pendapatanHariIni)}</Text>
                </View>
                <View style={styles.revenueIconBox}>
                  <Ionicons name="wallet" size={32} color={Colors.textWhite} />
                </View>
              </View>
            </AppCard>

            {/* Grid Metrics */}
            <View style={styles.metricsGrid}>
              <View style={styles.gridColumn}>
                <MetricCard 
                  title="Total Pesanan" 
                  value={metrics.totalPesanan} 
                  icon="receipt-outline" 
                  color={Colors.info}
                  onPress={() => router.push('/admin/pesanan')}
                />
              </View>
              <View style={styles.gridColumn}>
                <MetricCard 
                  title="Pesanan Aktif" 
                  value={metrics.pesananAktif} 
                  icon="flame-outline" 
                  color={Colors.warning}
                  onPress={() => router.push('/admin/dapur')}
                />
              </View>
            </View>
          </>
        )}

        <Text style={[styles.sectionTitle, { marginTop: Spacing.xl }]}>Pusat Laporan</Text>
        
        <View style={styles.reportMenu}>
          <TouchableOpacity 
            style={styles.reportMenuItem}
            onPress={() => router.push('/admin/laporan_penjualan')}
          >
            <View style={[styles.reportIconBox, { backgroundColor: Colors.successLight }]}>
              <Ionicons name="trending-up-outline" size={24} color={Colors.success} />
            </View>
            <View style={styles.reportMenuInfo}>
              <Text style={styles.reportMenuTitle}>Laporan Penjualan</Text>
              <Text style={styles.reportMenuDesc}>Analisis pendapatan & tren penjualan</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={Colors.textLight} />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.reportMenuItem}
            onPress={() => router.push('/admin/laporan_menu')}
          >
            <View style={[styles.reportIconBox, { backgroundColor: Colors.warningLight }]}>
              <Ionicons name="restaurant-outline" size={24} color={Colors.warning} />
            </View>
            <View style={styles.reportMenuInfo}>
              <Text style={styles.reportMenuTitle}>Laporan Menu</Text>
              <Text style={styles.reportMenuDesc}>Performa menu & item terlaris</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={Colors.textLight} />
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.reportMenuItem, { borderBottomWidth: 0 }]}
            onPress={() => router.push('/admin/laporan_pesanan')}
          >
            <View style={[styles.reportIconBox, { backgroundColor: Colors.infoLight }]}>
              <Ionicons name="stats-chart-outline" size={24} color={Colors.info} />
            </View>
            <View style={styles.reportMenuInfo}>
              <Text style={styles.reportMenuTitle}>Laporan Pesanan</Text>
              <Text style={styles.reportMenuDesc}>Kecepatan layanan & volume order</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={Colors.textLight} />
          </TouchableOpacity>
        </View>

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
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  loadingWrapper: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  revenueCard: {
    backgroundColor: Colors.primary,
    marginBottom: Spacing.md,
    ...Shadows.lg,
  },
  revenueContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  revenueLabel: {
    fontSize: Typography.fontSize.sm,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 4,
  },
  revenueValue: {
    fontSize: Typography.fontSize.xxxl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textWhite,
  },
  revenueIconBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricsGrid: {
    flexDirection: 'row',
    marginHorizontal: -Spacing.xs,
  },
  gridColumn: {
    flex: 1,
    paddingHorizontal: Spacing.xs,
  },
  metricCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.sm,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  metricInfo: {
    flex: 1,
  },
  metricValue: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  metricTitle: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  reportMenu: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    ...Shadows.sm,
    overflow: 'hidden',
  },
  reportMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  reportIconBox: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  reportMenuInfo: {
    flex: 1,
  },
  reportMenuTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semiBold,
    color: Colors.textPrimary,
  },
  reportMenuDesc: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    marginTop: 2,
  },
});
