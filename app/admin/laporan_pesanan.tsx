// app/admin/laporan_pesanan.tsx
// [Person C] Operational Throughput Metrics
// ============================================================
// Laporan terkait kecepatan layanan dan volume pesanan.
// ============================================================

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import {
  collection,
  getDocs,
  query,
  where,
  Timestamp,
} from 'firebase/firestore';
import { Ionicons } from '@expo/vector-icons';
import { db } from '../../config/firebase';
import Header from '../../components/Header';
import { AppCard, LoadingSpinner } from '../../components/UI';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../constants/theme';
import { Pesanan } from './pesanan';

export default function LaporanPesananScreen() {
  const [isLoading, setIsLoading] = useState(true);
  const [metrics, setMetrics] = useState({
    avgPrepTime: 0,
    totalDineIn: 0,
    totalTakeaway: 0,
    peakHour: '-',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const now = new Date();
      const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      
      const q = query(
        collection(db, 'pesanan'),
        where('createdAt', '>=', Timestamp.fromDate(firstDayOfMonth)),
        where('status', 'in', ['completed', 'paid'])
      );

      const snapshot = await getDocs(q);
      
      let dineIn = 0;
      let takeaway = 0;
      let totalPrepTimeMinutes = 0;
      let validPrepTimeOrders = 0;
      
      const hourCounts: Record<number, number> = {};

      snapshot.forEach(doc => {
        const data = doc.data() as Pesanan & { completedAt?: any };
        
        // Count Types
        if (data.tipePesanan === 'Dine In') dineIn++;
        if (data.tipePesanan === 'Takeaway') takeaway++;

        // Calculate Prep Time if completedAt exists
        if (data.createdAt && data.completedAt && typeof data.createdAt.toDate === 'function' && typeof data.completedAt.toDate === 'function') {
          const start = data.createdAt.toDate().getTime();
          const end = data.completedAt.toDate().getTime();
          const diffMinutes = (end - start) / 60000;
          if (diffMinutes > 0 && diffMinutes < 300) { // filter out weird data > 5 hours
            totalPrepTimeMinutes += diffMinutes;
            validPrepTimeOrders++;
          }
        }

        // Peak Hours
        if (data.createdAt && typeof data.createdAt.toDate === 'function') {
          const hour = data.createdAt.toDate().getHours();
          hourCounts[hour] = (hourCounts[hour] || 0) + 1;
        }
      });

      // Find peak hour
      let peakHourStr = '-';
      let maxCount = 0;
      for (const [hour, count] of Object.entries(hourCounts)) {
        if (count > maxCount) {
          maxCount = count;
          peakHourStr = `${hour.padStart(2, '0')}:00 - ${(parseInt(hour)+1).toString().padStart(2, '0')}:00`;
        }
      }

      const avgTime = validPrepTimeOrders > 0 ? Math.round(totalPrepTimeMinutes / validPrepTimeOrders) : 0;

      setMetrics({
        avgPrepTime: avgTime,
        totalDineIn: dineIn,
        totalTakeaway: takeaway,
        peakHour: peakHourStr,
      });

    } catch (error) {
      console.error("Error fetching order metrics:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <View style={styles.container}>
      <Header title="Laporan Pesanan" showBack />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <Text style={styles.sectionTitle}>Performa Layanan (Bulan Ini)</Text>

        <AppCard style={styles.perfCard}>
          <View style={styles.perfHeader}>
            <View style={styles.perfIconBox}>
              <Ionicons name="time-outline" size={32} color={Colors.primary} />
            </View>
            <View style={styles.perfInfo}>
              <Text style={styles.perfLabel}>Rata-rata Waktu Penyajian</Text>
              <Text style={styles.perfValue}>{metrics.avgPrepTime} <Text style={styles.perfUnit}>Menit</Text></Text>
            </View>
          </View>
          <Text style={styles.perfDesc}>Waktu yang dihitung dari pesanan dibuat hingga status "Disajikan".</Text>
        </AppCard>

        <View style={styles.grid}>
          <View style={styles.col}>
            <AppCard style={styles.gridCard}>
              <Ionicons name="restaurant-outline" size={24} color={Colors.info} />
              <Text style={styles.gridValue}>{metrics.totalDineIn}</Text>
              <Text style={styles.gridLabel}>Dine In</Text>
            </AppCard>
          </View>
          <View style={styles.col}>
            <AppCard style={styles.gridCard}>
              <Ionicons name="bag-handle-outline" size={24} color={Colors.warning} />
              <Text style={styles.gridValue}>{metrics.totalTakeaway}</Text>
              <Text style={styles.gridLabel}>Takeaway</Text>
            </AppCard>
          </View>
        </View>

        <AppCard style={styles.peakCard}>
          <View style={styles.peakIconBox}>
            <Ionicons name="flash" size={24} color={Colors.warning} />
          </View>
          <View style={styles.peakInfo}>
            <Text style={styles.peakLabel}>Jam Tersibuk (Peak Hour)</Text>
            <Text style={styles.peakValue}>{metrics.peakHour}</Text>
          </View>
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
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  perfCard: {
    marginBottom: Spacing.lg,
  },
  perfHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  perfIconBox: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  perfInfo: {
    flex: 1,
  },
  perfLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  perfValue: {
    fontSize: Typography.fontSize.display,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  perfUnit: {
    fontSize: Typography.fontSize.md,
    color: Colors.textSecondary,
    fontWeight: Typography.fontWeight.regular,
  },
  perfDesc: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    fontStyle: 'italic',
    backgroundColor: Colors.surfaceAlt,
    padding: Spacing.sm,
    borderRadius: BorderRadius.sm,
  },
  grid: {
    flexDirection: 'row',
    marginHorizontal: -Spacing.xs,
    marginBottom: Spacing.lg,
  },
  col: {
    flex: 1,
    paddingHorizontal: Spacing.xs,
  },
  gridCard: {
    alignItems: 'center',
    padding: Spacing.lg,
  },
  gridValue: {
    fontSize: Typography.fontSize.xxl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginTop: Spacing.sm,
    marginBottom: 2,
  },
  gridLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  peakCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  peakIconBox: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.base,
    backgroundColor: Colors.warningLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  peakInfo: {
    flex: 1,
  },
  peakLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  peakValue: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
});
