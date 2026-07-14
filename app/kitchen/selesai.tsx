// app/kitchen/selesai.tsx
// [Person E] Fulfilled Items History Archive
// ============================================================
// Menampilkan riwayat pesanan yang sudah selesai dimasak
// oleh dapur hari ini (status: ready, served, completed, paid).
// ============================================================

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
} from 'react-native';
import {
  collection,
  onSnapshot,
  query,
  where,
  Timestamp,
} from 'firebase/firestore';
import { Ionicons } from '@expo/vector-icons';
import { db } from '../../config/firebase';
import Header from '../../components/Header';
import { AppCard, LoadingSpinner, EmptyState, Badge, Divider } from '../../components/UI';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../constants/theme';
import { Pesanan, OrderStatus } from '../admin/pesanan';

export default function KitchenSelesaiScreen() {
  const [fulfilledOrders, setFulfilledOrders] = useState<Pesanan[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Ambil pesanan hari ini yang sudah melewati status 'cooking'
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const q = query(
      collection(db, 'pesanan'),
      where('status', 'in', ['ready', 'served', 'completed', 'paid']),
      where('createdAt', '>=', Timestamp.fromDate(today))
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Pesanan[];

      // Urutkan terbaru terlebih dahulu
      data.sort((a, b) => {
        const timeA = a.updatedAt && typeof a.updatedAt.toDate === 'function' ? a.updatedAt.toDate().getTime() : (a.createdAt && typeof a.createdAt.toDate === 'function' ? a.createdAt.toDate().getTime() : 0);
        const timeB = b.updatedAt && typeof b.updatedAt.toDate === 'function' ? b.updatedAt.toDate().getTime() : (b.createdAt && typeof b.createdAt.toDate === 'function' ? b.createdAt.toDate().getTime() : 0);
        return timeB - timeA;
      });

      setFulfilledOrders(data);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching fulfilled orders:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const formatTime = (timestamp: any) => {
    if (!timestamp) return '-';
    const date = typeof timestamp.toDate === 'function' ? timestamp.toDate() : new Date(timestamp);
    if (isNaN(date.getTime())) return '-';
    return new Intl.DateTimeFormat('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  const getStatusInfo = (status: OrderStatus) => {
    switch (status) {
      case 'ready':
        return { label: 'Siap Saji', variant: 'success' as const, icon: 'checkmark-circle' as const };
      case 'served':
        return { label: 'Disajikan', variant: 'default' as const, icon: 'restaurant' as const };
      case 'completed':
      case 'paid':
        return { label: 'Selesai & Lunas', variant: 'success' as const, icon: 'checkmark-done-circle' as const };
      default:
        return { label: status, variant: 'default' as const, icon: 'help-circle' as const };
    }
  };

  const renderItem = ({ item }: { item: Pesanan }) => {
    const statusInfo = getStatusInfo(item.status);

    return (
      <AppCard style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.headerLeft}>
            <Text style={styles.orderNumber}>{item.nomorPesanan}</Text>
            <Text style={styles.orderMeta}>
              {item.tipePesanan} {item.meja ? `· Meja ${item.meja}` : ''} · {formatTime(item.updatedAt || item.createdAt)}
            </Text>
          </View>
          <Badge label={statusInfo.label} variant={statusInfo.variant} />
        </View>

        <Divider style={{ marginVertical: Spacing.sm }} />

        <View style={styles.itemsList}>
          {item.items?.map((orderItem, index) => (
            <View key={index} style={styles.itemRow}>
              <Text style={styles.itemQty}>{orderItem.qty}x</Text>
              <Text style={styles.itemName}>{orderItem.nama}</Text>
            </View>
          ))}
        </View>

        <View style={styles.cardFooter}>
          <View style={styles.footerRow}>
            <Ionicons name={statusInfo.icon} size={16} color={Colors.success} />
            <Text style={styles.footerText}>Selesai dimasak</Text>
          </View>
          <Text style={styles.customerName}>{item.namaPelanggan || 'Umum'}</Text>
        </View>
      </AppCard>
    );
  };

  return (
    <View style={styles.container}>
      <Header title="Riwayat Selesai (Hari Ini)" />

      {/* Summary Bar */}
      <View style={styles.summaryBar}>
        <View style={styles.summaryIconBox}>
          <Ionicons name="checkmark-done" size={24} color={Colors.success} />
        </View>
        <View style={styles.summaryInfo}>
          <Text style={styles.summaryValue}>{fulfilledOrders.length}</Text>
          <Text style={styles.summaryLabel}>Pesanan Diselesaikan Hari Ini</Text>
        </View>
      </View>

      {isLoading ? (
        <LoadingSpinner />
      ) : fulfilledOrders.length === 0 ? (
        <EmptyState
          icon="time-outline"
          title="Belum ada riwayat"
          subtitle="Pesanan yang telah selesai dimasak akan muncul di sini."
        />
      ) : (
        <FlatList
          data={fulfilledOrders}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  summaryBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.successLight,
    padding: Spacing.base,
    marginHorizontal: Spacing.base,
    marginTop: Spacing.base,
    borderRadius: BorderRadius.base,
  },
  summaryIconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  summaryInfo: {
    flex: 1,
  },
  summaryValue: {
    fontSize: Typography.fontSize.xxl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.success,
  },
  summaryLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.success,
    fontWeight: Typography.fontWeight.medium,
  },
  listContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxxl,
  },
  card: {
    marginBottom: Spacing.sm,
    borderLeftWidth: 4,
    borderLeftColor: Colors.success,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerLeft: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  orderNumber: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  orderMeta: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  itemsList: {
    marginBottom: Spacing.sm,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  itemQty: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary,
    width: 30,
  },
  itemName: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textPrimary,
    fontWeight: Typography.fontWeight.medium,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerText: {
    marginLeft: Spacing.xs,
    fontSize: Typography.fontSize.xs,
    color: Colors.success,
    fontWeight: Typography.fontWeight.medium,
  },
  customerName: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
});
