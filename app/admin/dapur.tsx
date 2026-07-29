// [Person C] Real-time Dashboard Listener for Kitchen
// ============================================================
// Monitor antrean dapur secara real-time (Read Only)
// Menampilkan pesanan dengan status 'pending' atau 'cooking'.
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
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import Header from '../../components/Header';
import { AppCard, Badge, LoadingSpinner, EmptyState, Divider } from '../../components/UI';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../constants/theme';
import { Pesanan } from './pesanan';

export default function AdminDapurMonitorScreen() {
  const [activeOrders, setActiveOrders] = useState<Pesanan[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Memantau pesanan yang belum selesai tanpa orderBy di server untuk menghindari index error
    const q = query(
      collection(db, 'pesanan'),
      where('status', 'in', ['pending', 'cooking'])
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Pesanan[];

      // Lakukan sorting FIFO di sisi client secara aman
      const sortedData = data.sort((a, b) => {
        const timeA = a.createdAt?.toDate ? a.createdAt.toDate().getTime() : 0;
        const timeB = b.createdAt?.toDate ? b.createdAt.toDate().getTime() : 0;
        return timeA - timeB; // Ascending (FIFO)
      });

      setActiveOrders(sortedData);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching dapur monitor:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const formatTimeDifference = (createdAt: any) => {
    if (!createdAt || typeof createdAt.toDate !== 'function') return 'Baru';
    
    const now = new Date().getTime();
    const orderTime = createdAt.toDate().getTime();
    const diffMins = Math.floor((now - orderTime) / 60000);

    if (diffMins < 1) return '< 1 mnt';
    if (diffMins > 60) {
      const hours = Math.floor(diffMins / 60);
      const mins = diffMins % 60;
      return `${hours}j ${mins}m`;
    }
    return `${diffMins} mnt`;
  };

  const getSlaColor = (createdAt: any) => {
    if (!createdAt || typeof createdAt.toDate !== 'function') return Colors.success;
    
    const now = new Date().getTime();
    const orderTime = createdAt.toDate().getTime();
    const diffMins = Math.floor((now - orderTime) / 60000);

    if (diffMins > 30) return Colors.error;   // Melewati batas SLA
    if (diffMins > 15) return Colors.warning; // Peringatan SLA
    return Colors.success;                    // Aman
  };

  const renderItem = ({ item }: { item: Pesanan }) => (
    <AppCard style={styles.orderCard}>
      <View style={styles.cardHeader}>
        <View style={styles.headerLeft}>
          <Text style={styles.orderNumber}>{item.nomorPesanan || item.id.substring(0,8).toUpperCase()}</Text>
          <Text style={styles.orderType}>{item.tipePesanan} {item.meja ? `- Meja ${item.meja}` : ''}</Text>
        </View>
        <View style={styles.headerRight}>
          <View style={[styles.timerBadge, { backgroundColor: getSlaColor(item.createdAt) }]}>
            <Text style={styles.timerText}>{formatTimeDifference(item.createdAt)}</Text>
          </View>
        </View>
      </View>
      
      <Divider style={{ marginVertical: Spacing.sm }} />
      
      <View style={styles.itemsList}>
        {item.items?.map((orderItem, index) => (
          <View key={index} style={styles.itemRow}>
            <Text style={styles.itemQty}>{orderItem.qty}x</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemName}>{orderItem.nama}</Text>
              {orderItem.catatan ? (
                <Text style={styles.itemNote}>Note: {orderItem.catatan}</Text>
              ) : null}
            </View>
          </View>
        ))}
      </View>

      <View style={styles.cardFooter}>
        <Badge 
          label={item.status === 'cooking' ? 'Sedang Dimasak' : 'Menunggu'} 
          variant={item.status === 'cooking' ? 'info' : 'warning'} 
        />
        <Text style={styles.customerName}>{item.namaPelanggan || 'Pelanggan Umum'}</Text>
      </View>
    </AppCard>
  );

  return (
    <View style={styles.container}>
      <Header title="Live Monitor Dapur" showBack />

      <View style={styles.summaryBar}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>{activeOrders.length}</Text>
          <Text style={styles.summaryLabel}>Total Antrean</Text>
        </View>
        <View style={styles.dividerVertical} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, { color: Colors.warning }]}>
            {activeOrders.filter(o => o.status === 'pending').length}
          </Text>
          <Text style={styles.summaryLabel}>Menunggu</Text>
        </View>
        <View style={styles.dividerVertical} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, { color: Colors.info }]}>
            {activeOrders.filter(o => o.status === 'cooking').length}
          </Text>
          <Text style={styles.summaryLabel}>Dimasak</Text>
        </View>
      </View>

      {isLoading ? (
        <LoadingSpinner />
      ) : activeOrders.length === 0 ? (
        <EmptyState 
          icon="checkmark-done-circle-outline" 
          title="Dapur Kosong" 
          subtitle="Semua pesanan telah diselesaikan." 
        />
      ) : (
        <FlatList
          data={activeOrders}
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
    backgroundColor: Colors.surface,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    ...Shadows.sm,
    zIndex: 10,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryValue: {
    fontSize: Typography.fontSize.xxl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary,
  },
  summaryLabel: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  dividerVertical: {
    width: 1,
    backgroundColor: Colors.borderLight,
  },
  listContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxxl,
  },
  orderCard: {
    marginBottom: Spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerLeft: {
    flex: 1,
  },
  orderNumber: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  orderType: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  headerRight: {
    alignItems: 'flex-end',
  },
  timerBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  timerText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textWhite,
  },
  itemsList: {
    marginBottom: Spacing.sm,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing.xs,
  },
  itemQty: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary,
    marginRight: Spacing.md,
    width: 30,
  },
  itemName: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
  },
  itemNote: {
    fontSize: Typography.fontSize.xs,
    color: Colors.error,
    fontStyle: 'italic',
    marginTop: 2,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  customerName: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    fontWeight: Typography.fontWeight.medium,
  },
});