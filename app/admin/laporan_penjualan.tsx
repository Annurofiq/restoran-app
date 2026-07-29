// app/admin/laporan_penjualan.tsx
// [Person C] Sales Reports & Revenue Analytics
// ============================================================
// Laporan penjualan bulanan dan harian dengan visualisasi
// sederhana (bar chart bawaan UI).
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
import { AppCard, LoadingSpinner, EmptyState, Divider } from '../../components/UI';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../constants/theme';
import { Pesanan } from './pesanan';

export default function LaporanPenjualanScreen() {
  const [isLoading, setIsLoading] = useState(true);
  const [monthlyTotal, setMonthlyTotal] = useState(0);
  const [dailyData, setDailyData] = useState<{ day: string; amount: number; percentage?: number }[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const now = new Date();
      const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      
      const sevenDaysAgo = new Date(now);
      sevenDaysAgo.setDate(now.getDate() - 6);
      sevenDaysAgo.setHours(0, 0, 0, 0);

      const queryStartDate = new Date(Math.min(firstDayOfMonth.getTime(), sevenDaysAgo.getTime()));
      
      const q = query(
        collection(db, 'pesanan'),
        where('createdAt', '>=', Timestamp.fromDate(queryStartDate)),
        where('status', 'in', ['completed', 'paid'])
      );

      const snapshot = await getDocs(q);
      
      let total = 0;
      const dailyMap: Record<string, number> = {};

      snapshot.forEach(doc => {
        const data = doc.data() as Pesanan;

        if (data.createdAt && typeof data.createdAt.toDate === 'function') {
          const date = data.createdAt.toDate();
          
          if (date.getTime() >= firstDayOfMonth.getTime()) {
            total += data.totalAmount || 0;
          }

          const dateKey = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;
          dailyMap[dateKey] = (dailyMap[dateKey] || 0) + (data.totalAmount || 0);
        }
      });

      // Prepare data for last 7 days
      const last7Days = [];
      let maxAmount = 1; // prevent divide by zero
      
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        const dateKey = `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getDate().toString().padStart(2, '0')}`;
        const dayLabel = new Intl.DateTimeFormat('id-ID', { weekday: 'short' }).format(d);
        
        const amount = dailyMap[dateKey] || 0;
        if (amount > maxAmount) maxAmount = amount;
        
        last7Days.push({
          day: dayLabel,
          amount,
        });
      }

      setMonthlyTotal(total);
      
      // Calculate percentage for UI bar chart
      const chartData = last7Days.map(item => ({
        ...item,
        percentage: (item.amount / maxAmount) * 100,
      }));

      setDailyData(chartData);
    } catch (error) {
      console.error("Error fetching sales data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatRupiah = (angka: number) => {
    if (angka === 0) return 'Rp 0';
    if (angka >= 1000000) return `Rp ${(angka / 1000000).toFixed(1)}M`;
    if (angka >= 1000) return `Rp ${(angka / 1000).toFixed(0)}K`;
    return `Rp ${angka}`;
  };

  const getFullRupiah = (angka: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(angka);
  };

  if (isLoading) return <LoadingSpinner />;

  const currentMonthName = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(new Date());

  return (
    <View style={styles.container}>
      <Header title="Laporan Penjualan" showBack />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Monthly Summary */}
        <AppCard style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <Ionicons name="calendar-outline" size={20} color={Colors.textWhite} />
            <Text style={styles.summaryMonth}>{currentMonthName}</Text>
          </View>
          <Text style={styles.summaryLabel}>Total Pendapatan Bulan Ini</Text>
          <Text style={styles.summaryTotal}>{getFullRupiah(monthlyTotal)}</Text>
        </AppCard>

        {/* 7 Days Trend Chart */}
        <Text style={styles.sectionTitle}>Tren 7 Hari Terakhir</Text>
        <AppCard style={styles.chartCard}>
          <View style={styles.chartContainer}>
            {dailyData.map((item, index) => (
              <View key={index} style={styles.barCol}>
                <Text style={styles.barValue}>{formatRupiah(item.amount)}</Text>
                <View style={styles.barTrack}>
                  <View 
                    style={[
                      styles.barFill, 
                      { height: `${item.percentage || 2}%` },
                      item.amount === 0 && { backgroundColor: Colors.borderLight }
                    ]} 
                  />
                </View>
                <Text style={styles.barLabel}>{item.day}</Text>
              </View>
            ))}
          </View>
        </AppCard>

        {/* List of 7 Days */}
        <Text style={styles.sectionTitle}>Rincian Harian</Text>
        <AppCard noPadding style={{ marginBottom: Spacing.xl }}>
          {dailyData.map((item, index) => (
            <View key={index}>
              <View style={styles.detailRow}>
                <Text style={styles.detailDay}>{item.day}</Text>
                <Text style={styles.detailAmount}>{getFullRupiah(item.amount)}</Text>
              </View>
              {index < dailyData.length - 1 && <Divider style={{ marginVertical: 0 }} />}
            </View>
          )).reverse()}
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
  summaryCard: {
    backgroundColor: Colors.primary,
    padding: Spacing.xl,
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.md,
  },
  summaryMonth: {
    color: Colors.textWhite,
    fontWeight: Typography.fontWeight.bold,
    marginLeft: Spacing.xs,
  },
  summaryLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: Typography.fontSize.sm,
    marginBottom: Spacing.xs,
  },
  summaryTotal: {
    color: Colors.textWhite,
    fontSize: Typography.fontSize.xxxl,
    fontWeight: Typography.fontWeight.bold,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  chartCard: {
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
    height: 250,
  },
  chartContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingTop: Spacing.xl,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
  },
  barTrack: {
    flex: 1,
    width: 24,
    backgroundColor: Colors.surfaceAlt,
    borderRadius: BorderRadius.sm,
    justifyContent: 'flex-end',
    marginVertical: Spacing.xs,
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.sm,
  },
  barValue: {
    fontSize: 9,
    color: Colors.textSecondary,
    fontWeight: Typography.fontWeight.bold,
  },
  barLabel: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.base,
  },
  detailDay: {
    fontSize: Typography.fontSize.md,
    color: Colors.textPrimary,
    fontWeight: Typography.fontWeight.medium,
  },
  detailAmount: {
    fontSize: Typography.fontSize.md,
    color: Colors.primary,
    fontWeight: Typography.fontWeight.bold,
  },
});
