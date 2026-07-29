// app/kitchen/proses_pesanan.tsx
// [Person C] Active Cooking Process Execution
// ============================================================
// Menampilkan tiket pesanan yang sedang dimasak (cooking).
// Dapur dapat menekan tombol selesai jika masakan sudah siap.
// ============================================================

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Platform,
  Alert,
} from 'react-native';
import {
  collection,
  onSnapshot,
  query,
  where,
  updateDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore';
import { Ionicons } from '@expo/vector-icons';
import { db } from '../../config/firebase';
import Header from '../../components/Header';
import { AppCard, LoadingSpinner, EmptyState, Divider, AppButton } from '../../components/UI';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/theme';
import { Pesanan } from '../admin/pesanan';

export default function KitchenProsesScreen() {
  const [cookingOrders, setCookingOrders] = useState<Pesanan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
  // Memantau pesanan yang berstatus 'cooking'
  const q = query(
    collection(db, 'pesanan'),
    where('status', '==', 'cooking')
  );

  const unsubscribe = onSnapshot(q, (snapshot) => {
    const data = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Pesanan[];
    
    // PERBAIKAN: Ditambah `: any` pada (a: any, b: any) supaya TypeScript nggak protes
    data.sort((a: any, b: any) => {
      const timeA = a.updatedAt && typeof a.updatedAt.toDate === 'function' ? a.updatedAt.toDate().getTime() : 0;
      const timeB = b.updatedAt && typeof b.updatedAt.toDate === 'function' ? b.updatedAt.toDate().getTime() : 0;
      return timeA - timeB;
    });
    
    setCookingOrders(data);
    setIsLoading(false);
  }, (error) => {
    console.error("Error fetching cooking orders:", error);
    setIsLoading(false);
  });

  return () => unsubscribe();
}, []);

  const handleFinishCooking = async (orderId: string) => {
    setProcessingId(orderId);
    try {
      await updateDoc(doc(db, 'pesanan', orderId), {
        status: 'ready', // Pesanan siap disajikan
        updatedAt: serverTimestamp(),
      });
      // Tiket akan hilang dari layar ini karena status berubah ke ready
    } catch (error) {
      console.error("Error finishing order:", error);
      Alert.alert('Error', 'Gagal menyelesaikan pesanan.');
    } finally {
      setProcessingId(null);
    }
  };

  const renderTicket = ({ item }: { item: Pesanan }) => (
    <AppCard style={styles.ticketCard}>
      {/* Header Tiket */}
      <View style={styles.ticketHeader}>
        <View style={styles.ticketTitleRow}>
          <Text style={styles.orderNumber}>{item.nomorPesanan}</Text>
          <View style={styles.statusBadge}>
            <Ionicons name="flame" size={14} color={Colors.textWhite} />
            <Text style={styles.statusText}>Sedang Dimasak</Text>
          </View>
        </View>
        <Text style={styles.orderType}>
          {item.tipePesanan} {item.meja ? `(Meja: ${item.meja})` : ''}
        </Text>
      </View>
      
      <Divider style={{ backgroundColor: Colors.borderLight, marginVertical: 0 }} />
      
      {/* Isi Tiket (Item Menu) */}
      <View style={styles.ticketBody}>
        {item.items?.map((orderItem, index) => (
          <View key={index} style={styles.itemRow}>
            <View style={styles.qtyBox}>
              <Text style={styles.qtyText}>{orderItem.qty}</Text>
            </View>
            <View style={styles.itemInfo}>
              <Text style={styles.itemName}>{orderItem.nama}</Text>
              {orderItem.catatan ? (
                <Text style={styles.itemNote}>Note: {orderItem.catatan}</Text>
              ) : null}
            </View>
          </View>
        ))}
      </View>

      <Divider style={{ backgroundColor: Colors.borderLight, marginVertical: 0 }} />

      {/* Footer Tiket (Aksi) */}
      <View style={styles.ticketFooter}>
        <AppButton
          title="Selesai (Siap Disajikan)"
          onPress={() => handleFinishCooking(item.id)}
          loading={processingId === item.id}
          icon="checkmark-circle-outline"
          variant="success"
          fullWidth
        />
      </View>
    </AppCard>
  );

  return (
    <View style={styles.container}>
      <Header title="Sedang Dimasak" />

      {isLoading ? (
        <LoadingSpinner />
      ) : cookingOrders.length === 0 ? (
        <EmptyState 
          icon="restaurant-outline" 
          title="Tidak ada proses masak" 
          subtitle="Semua masakan sudah selesai. Silakan cek antrean." 
        />
      ) : (
        <FlatList
          data={cookingOrders}
          keyExtractor={(item) => item.id}
          renderItem={renderTicket}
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
  listContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxxl,
  },
  ticketCard: {
    marginBottom: Spacing.lg,
    padding: 0,
    borderLeftWidth: 6,
    borderLeftColor: Colors.info,
    overflow: 'hidden',
  },
  ticketHeader: {
    padding: Spacing.base,
    backgroundColor: Colors.surface,
  },
  ticketTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  orderNumber: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.info,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  statusText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textWhite,
    marginLeft: 4,
  },
  orderType: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    fontWeight: Typography.fontWeight.medium,
  },
  ticketBody: {
    padding: Spacing.base,
    backgroundColor: '#FAFAFA',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  qtyBox: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginRight: Spacing.md,
  },
  qtyText: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  itemInfo: {
    flex: 1,
    paddingTop: 4,
  },
  itemName: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  itemNote: {
    fontSize: Typography.fontSize.sm,
    color: Colors.error,
    fontStyle: 'italic',
    marginTop: 4,
    backgroundColor: Colors.errorLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  ticketFooter: {
    padding: Spacing.base,
    backgroundColor: Colors.surface,
  },
});
