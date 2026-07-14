// app/kasir/dashboard.tsx
// [Person C] Cashier Daily Session Overview
// ============================================================
// Ringkasan singkat shift kasir hari ini.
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
  Timestamp,
} from 'firebase/firestore';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { db } from '../../config/firebase';
import Header from '../../components/Header';
import { AppCard, LoadingSpinner } from '../../components/UI';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../constants/theme';
import { useAuth } from '../_layout';

export default function KasirDashboardScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [sessionData, setSessionData] = useState({
    transaksiSelesai: 0,
    penerimaanKas: 0,
    pesananAktif: 0,
  });

  useEffect(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const q = query(
      collection(db, 'pesanan'),
      where('createdAt', '>=', Timestamp.fromDate(today))
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      let selesai = 0;
      let kas = 0;
      let aktif = 0;

      snapshot.forEach((doc) => {
        const data = doc.data();
        
        // PERBAIKAN LOGIKA DI SINI:
        // Selama pesanan tidak dibatalkan (cancelled), artinya uang sudah diterima oleh Kasir!
        if (data.status !== 'cancelled') {
          
          // 1. Hitung Penerimaan Kas
          // Cek metode pembayaran cash. Jika data.paymentMethod kosong, kita beri aman (dianggap cash) 
          // supaya semua transaksi langsung terhitung masuk ke omzet kasir hari ini.
          if (!data.paymentMethod || data.paymentMethod.toLowerCase().includes('cash')) {
            kas += data.totalAmount || 0;
          }

          // 2. Hitung Status Pesanan untuk Kasir
          if (data.status === 'completed') {
            selesai++; // Pesanan yang sudah selesai disajikan oleh dapur
          } else {
            aktif++; // Pesanan yang statusnya 'pending', 'cooking', atau 'ready' (sedang aktif diproses)
          }
        }
      });

      setSessionData({
        transaksiSelesai: selesai,
        penerimaanKas: kas,
        pesananAktif: aktif,
      });
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching session data:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const formatRupiah = (angka: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(angka);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Selamat Pagi';
    if (hour < 15) return 'Selamat Siang';
    if (hour < 18) return 'Selamat Sore';
    return 'Selamat Malam';
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <View style={styles.container}>
      <View style={styles.headerArea}>
        <View style={styles.greetingBox}>
          <Text style={styles.greetingText}>{getGreeting()},</Text>
          <Text style={styles.nameText}>{user?.email ? user.email.split('@')[0] : 'Kasir'}</Text>
        </View>
        <View style={styles.dateBox}>
          <Text style={styles.dateText}>
            {new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'short' }).format(new Date())}
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <TouchableOpacity 
          style={styles.mainActionBtn}
          activeOpacity={0.8}
          onPress={() => router.push('/kasir/pesanan')}
        >
          <View style={styles.mainActionIcon}>
            <Ionicons name="add-circle" size={48} color={Colors.textWhite} />
          </View>
          <View style={styles.mainActionInfo}>
            <Text style={styles.mainActionTitle}>Pesanan Baru</Text>
            <Text style={styles.mainActionDesc}>Buka katalog menu & keranjang</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={Colors.textWhite} />
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>Ringkasan Shift Hari Ini</Text>

        <View style={styles.statsGrid}>
          <AppCard style={styles.statCard}>
            <View style={[styles.iconWrapper, { backgroundColor: Colors.infoLight }]}>
              <Ionicons name="receipt-outline" size={24} color={Colors.info} />
            </View>
            <Text style={styles.statValue}>{sessionData.transaksiSelesai}</Text>
            <Text style={styles.statLabel}>Transaksi Selesai</Text>
          </AppCard>

          <AppCard style={styles.statCard}>
            <View style={[styles.iconWrapper, { backgroundColor: Colors.warningLight }]}>
              <Ionicons name="time-outline" size={24} color={Colors.warning} />
            </View>
            <Text style={styles.statValue}>{sessionData.pesananAktif}</Text>
            <Text style={styles.statLabel}>Pesanan Aktif</Text>
          </AppCard>
        </View>

        <AppCard style={styles.cashCard}>
          <View style={styles.cashHeader}>
            <Ionicons name="wallet-outline" size={24} color={Colors.success} />
            <Text style={styles.cashTitle}>Penerimaan Tunai (Cash Laci)</Text>
          </View>
          <Text style={styles.cashAmount}>{formatRupiah(sessionData.penerimaanKas)}</Text>
        </AppCard>

        {/* Quick Links */}
        <Text style={[styles.sectionTitle, { marginTop: Spacing.xl }]}>Akses Cepat</Text>
        <View style={styles.quickLinksRow}>
          <TouchableOpacity style={styles.quickLinkItem} onPress={() => router.push('/kasir/pembayaran')}>
            <View style={styles.quickLinkIconBox}>
              <Ionicons name="card-outline" size={24} color={Colors.primary} />
            </View>
            <Text style={styles.quickLinkLabel}>Bayar</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.quickLinkItem} onPress={() => router.push('/kasir/cetak_struk')}>
            <View style={styles.quickLinkIconBox}>
              <Ionicons name="print-outline" size={24} color={Colors.primary} />
            </View>
            <Text style={styles.quickLinkLabel}>Struk</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.quickLinkItem} onPress={() => router.push('/kasir/profil')}>
            <View style={styles.quickLinkIconBox}>
              <Ionicons name="person-outline" size={24} color={Colors.primary} />
            </View>
            <Text style={styles.quickLinkLabel}>Profil</Text>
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
  headerArea: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xxxl,
    paddingBottom: Spacing.lg,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    ...Shadows.sm,
  },
  greetingBox: {
    flex: 1,
  },
  greetingText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  nameText: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    textTransform: 'capitalize',
  },
  dateBox: {
    backgroundColor: Colors.surfaceAlt,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  dateText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    fontWeight: Typography.fontWeight.medium,
  },
  scrollContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxxl,
  },
  mainActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.xl,
    ...Shadows.lg,
  },
  mainActionIcon: {
    marginRight: Spacing.md,
  },
  mainActionInfo: {
    flex: 1,
  },
  mainActionTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textWhite,
  },
  mainActionDesc: {
    fontSize: Typography.fontSize.sm,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    marginHorizontal: -Spacing.xs,
    marginBottom: Spacing.md,
  },
  statCard: {
    flex: 1,
    marginHorizontal: Spacing.xs,
    alignItems: 'center',
    paddingVertical: Spacing.lg,
  },
  iconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  statValue: {
    fontSize: Typography.fontSize.xxl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  statLabel: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  cashCard: {
    backgroundColor: Colors.surface,
    borderColor: Colors.successLight,
    borderWidth: 1,
  },
  cashHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  cashTitle: {
    fontSize: Typography.fontSize.md,
    color: Colors.textSecondary,
    marginLeft: Spacing.sm,
    fontWeight: Typography.fontWeight.medium,
  },
  cashAmount: {
    fontSize: Typography.fontSize.xxxl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.success,
  },
  quickLinksRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickLinkItem: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingVertical: Spacing.lg,
    marginHorizontal: Spacing.xs,
    borderRadius: BorderRadius.base,
    ...Shadows.sm,
  },
  quickLinkIconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  quickLinkLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
  },
});
