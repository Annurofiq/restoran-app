// app/kitchen/daftar_pesanan.tsx
// [Person C] Live Order Queue Interface (Antrean)
// ============================================================
// Menampilkan tiket pesanan yang baru masuk (pending).
// Dapur dapat menerima pesanan untuk mulai dimasak.
// ============================================================

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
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

export default function KitchenAntreanScreen() {
  const [pendingOrders, setPendingOrders] = useState<Pesanan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    // Memantau pesanan yang berstatus 'pending' (masuk antrean)
    const q = query(
      collection(db, 'pesanan'),
      where('status', '==', 'pending')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Pesanan[];
      
      // PERBAIKAN: cast ke (a: any, b: any) agar terhindar dari error TypeScript ts(2339)
      data.sort((a: any, b: any) => {
        const timeA = a.createdAt && typeof a.createdAt.toDate === 'function' ? a.createdAt.toDate().getTime() : 0;
        const timeB = b.createdAt && typeof b.createdAt.toDate === 'function' ? b.createdAt.toDate().getTime() : 0;
        return timeA - timeB;
      });
      
      setPendingOrders(data);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching pending orders:", error);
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

  const handleAcceptOrder = async (orderId: string) => {
    setProcessingId(orderId);
    try {
      await updateDoc(doc(db, 'pesanan', orderId), {
        status: 'cooking',
        updatedAt: serverTimestamp(),
      });
      // Tiket akan hilang dari layar ini karena status berubah menjadi 'cooking'
    } catch (error) {
      console.error("Error accepting order:", error);
      Alert.alert('Error', 'Gagal memproses pesanan.');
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
          <View style={styles.timeBadge}>
            <Ionicons name="time-outline" size={14} color={Colors.warning} />
            <Text style={styles.timeText}>{formatTimeDifference(item.createdAt)}</Text>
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
          title="Mulai Masak"
          onPress={() => handleAcceptOrder(item.id)}
          loading={processingId === item.id}
          icon="flame-outline"
          fullWidth
        />
      </View>
    </AppCard>
  );

  return (
    <View style={styles.container}>
      <Header title="Antrean Pesanan" />

      {isLoading ? (
        <LoadingSpinner />
      ) : pendingOrders.length === 0 ? (
        <EmptyState 
          icon="cafe-outline" 
          title="Tidak ada antrean" 
          subtitle="Belum ada tiket pesanan baru yang masuk." 
        />
      ) : (
        <FlatList
          data={pendingOrders}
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
    borderLeftColor: Colors.warning,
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
  timeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.warningLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  timeText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.warning,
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