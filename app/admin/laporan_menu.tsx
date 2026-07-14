// [Person C] Item Performance Reports
// ============================================================
// Laporan Menu terlaris dan analisis item.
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
import { db } from '../../config/firebase';
import Header from '../../components/Header';
import { AppCard, LoadingSpinner, Divider } from '../../components/UI';
import { Colors, Typography, Spacing, Shadows, BorderRadius } from '../../constants/theme';
import { Pesanan, OrderItem } from './pesanan';

interface MenuStats {
  id: string;
  nama: string;
  qtyTerjual: number;
  pendapatan: number;
}

export default function LaporanMenuScreen() {
  const [isLoading, setIsLoading] = useState(true);
  const [topItems, setTopItems] = useState<MenuStats[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const now = new Date();
      // Mengatur waktu ke awal bulan (1 Juli 2026, 00:00:00)
      const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      
      // Query hanya berdasar waktu untuk menghindari masalah Composite Index.
      // Kita akan filter statusnya nanti secara manual.
      const q = query(
        collection(db, 'pesanan'),
        where('createdAt', '>=', Timestamp.fromDate(firstDayOfMonth))
      );

      const snapshot = await getDocs(q);
      
      const itemStats: Record<string, MenuStats> = {};
      const validStatuses = ['completed', 'paid'];

      snapshot.forEach(doc => {
        const data = doc.data() as Pesanan;
        
        // Filter status secara lokal
        if (!validStatuses.includes(data.status)) return;

        if (data.items) {
          data.items.forEach((item: OrderItem) => {
            // Gunakan id atau fallback ke nama dengan lowercase untuk menghindari duplikasi
            const safeNama = item.nama || 'unknown';
            const itemIdKey = item.id || safeNama.toLowerCase(); 
            
            if (!itemStats[itemIdKey]) {
              itemStats[itemIdKey] = {
                id: item.id || safeNama,
                nama: safeNama,
                qtyTerjual: 0,
                pendapatan: 0,
              };
            }
            itemStats[itemIdKey].qtyTerjual += item.qty;
            itemStats[itemIdKey].pendapatan += (item.harga * item.qty);
          });
        }
      });

      // Sort by qty sold
      const sorted = Object.values(itemStats).sort((a, b) => b.qtyTerjual - a.qtyTerjual);
      setTopItems(sorted);
    } catch (error) {
      console.error("Error fetching menu stats:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatRupiah = (angka: number) => {
    return new Intl.NumberFormat('id-ID', { 
      style: 'currency', 
      currency: 'IDR', 
      minimumFractionDigits: 0 
    }).format(angka);
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <View style={styles.container}>
      <Header title="Laporan Menu" showBack />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>Menu Terlaris Bulan Ini</Text>
        
        <AppCard noPadding style={styles.listCard}>
          {topItems.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>Belum ada data penjualan menu bulan ini.</Text>
            </View>
          ) : (
            topItems.map((item, index) => (
              <View key={item.id}>
                <View style={styles.itemRow}>
                  <View style={styles.rankBox}>
                    <Text style={styles.rankText}>#{index + 1}</Text>
                  </View>
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemName}>{item.nama}</Text>
                    <Text style={styles.itemRevenue}>{formatRupiah(item.pendapatan)}</Text>
                  </View>
                  <View style={styles.qtyBox}>
                    <Text style={styles.qtyText}>{item.qtyTerjual}x</Text>
                  </View>
                </View>
                {index < topItems.length - 1 && <Divider style={{ marginVertical: 0 }} />}
              </View>
            ))
          )}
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
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  listCard: {
    marginBottom: Spacing.xl,
  },
  emptyBox: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: Typography.fontSize.md,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
  },
  rankBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  rankText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textSecondary,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  itemRevenue: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  qtyBox: {
    backgroundColor: Colors.primarySurface,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  qtyText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary,
  },
});