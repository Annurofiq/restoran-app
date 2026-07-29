// app/kasir/pembayaran.tsx
// [Person C] Multi-mode Checkout / Gateway Execution
// ============================================================
// Layar kasir untuk menyelesaikan pembayaran transaksi.
// Menampilkan pesanan yang belum lunas (aktif).
// ============================================================

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import {
  collection,
  onSnapshot,
  query,
  where,
  orderBy,
  updateDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore';
import { Ionicons } from '@expo/vector-icons';
import { db } from '../../config/firebase';
import Header from '../../components/Header';
import { AppCard, Badge, LoadingSpinner, EmptyState, SearchBar, Divider, AppButton, AppInput } from '../../components/UI';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../constants/theme';
import { Pesanan } from '../admin/pesanan';

export default function KasirPembayaranScreen() {
  const [activeOrders, setActiveOrders] = useState<Pesanan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Checkout Modal State
  const [checkoutModalVisible, setCheckoutModalVisible] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Pesanan | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Transfer' | 'QRIS'>('Cash');
  const [cashAmountStr, setCashAmountStr] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    // Ambil pesanan yang belum dibayar (kecuali completed & cancelled)
    const q = query(
      collection(db, 'pesanan'),
      where('status', 'not-in', ['completed', 'paid', 'cancelled'])
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Pesanan[];
      // Sorting manually because firestore requires inequality filter to be the first sort field
      data.sort((a, b) => {
        const timeA = a.createdAt && typeof a.createdAt.toDate === 'function' ? a.createdAt.toDate().getTime() : 0;
        const timeB = b.createdAt && typeof b.createdAt.toDate === 'function' ? b.createdAt.toDate().getTime() : 0;
        return timeB - timeA;
      });
      
      setActiveOrders(data);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching unpaid orders:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredOrders = activeOrders.filter(order => 
    (order.nomorPesanan || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (order.namaPelanggan || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (order.meja || '').includes(searchQuery)
  );

  const formatRupiah = (angka: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(angka);
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'pending': return <Badge label="Menunggu Dapur" variant="warning" />;
      case 'cooking': return <Badge label="Dimasak" variant="info" />;
      case 'ready': return <Badge label="Siap Disajikan" variant="success" />;
      case 'served': return <Badge label="Sudah Disajikan" variant="default" />;
      default: return <Badge label={status} variant="default" />;
    }
  };

  const openCheckout = (order: Pesanan) => {
    setSelectedOrder(order);
    setPaymentMethod('Cash');
    setCashAmountStr('');
    setCheckoutModalVisible(true);
  };

  const calculateChange = () => {
    if (!selectedOrder) return 0;
    const cashNum = parseInt(cashAmountStr.replace(/[^0-9]/g, ''), 10);
    if (isNaN(cashNum)) return 0;
    return cashNum - selectedOrder.totalAmount;
  };

  const handleProcessPayment = async () => {
    if (!selectedOrder) return;

    if (paymentMethod === 'Cash') {
      const cashNum = parseInt(cashAmountStr.replace(/[^0-9]/g, ''), 10);
      if (isNaN(cashNum) || cashNum < selectedOrder.totalAmount) {
        Alert.alert('Validasi', 'Uang tunai tidak cukup untuk membayar tagihan ini.');
        return;
      }
    }

    setIsProcessing(true);
    try {
      await updateDoc(doc(db, 'pesanan', selectedOrder.id), {
        status: 'paid', // Update status to paid
        paymentMethod,
        cashTendered: paymentMethod === 'Cash' ? parseInt(cashAmountStr.replace(/[^0-9]/g, ''), 10) : selectedOrder.totalAmount,
        completedAt: serverTimestamp(), // Record completion time for reporting
        updatedAt: serverTimestamp(),
      });

      if (Platform.OS === 'web') {
        alert('Pembayaran berhasil dikonfirmasi!');
      } else {
        Alert.alert('Sukses', 'Pembayaran berhasil dikonfirmasi!');
      }
      setCheckoutModalVisible(false);
      
      // Di dunia nyata, ini akan men-trigger print struk otomatis
    } catch (error) {
      console.error("Error processing payment:", error);
      Alert.alert('Error', 'Gagal memproses pembayaran.');
    } finally {
      setIsProcessing(false);
    }
  };

  const renderItem = ({ item }: { item: Pesanan }) => (
    <AppCard style={styles.orderCard}>
      <View style={styles.cardHeader}>
        <View style={styles.headerLeft}>
          <Text style={styles.orderNumber}>{item.nomorPesanan}</Text>
          <Text style={styles.orderType}>{item.tipePesanan} {item.meja ? `- Meja ${item.meja}` : ''}</Text>
        </View>
        <View style={styles.headerRight}>
          {getStatusBadge(item.status)}
        </View>
      </View>
      
      <View style={styles.cardMid}>
        <Text style={styles.customerName}>{item.namaPelanggan || 'Pelanggan Umum'}</Text>
        <Text style={styles.itemCount}>{item.items?.length || 0} Item</Text>
      </View>
      
      <Divider style={{ marginVertical: Spacing.sm }} />
      
      <View style={styles.cardFooter}>
        <View>
          <Text style={styles.totalLabel}>Total Tagihan</Text>
          <Text style={styles.totalValue}>{formatRupiah(item.totalAmount)}</Text>
        </View>
        <AppButton 
          title="Bayar" 
          onPress={() => openCheckout(item)} 
          style={styles.payBtn}
          size="sm"
        />
      </View>
    </AppCard>
  );

  return (
    <View style={styles.container}>
      <Header title="Pembayaran" />

      <View style={styles.searchSection}>
        <SearchBar 
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Cari no. pesanan atau nama..."
        />
      </View>

      {isLoading ? (
        <LoadingSpinner />
      ) : filteredOrders.length === 0 ? (
        <EmptyState 
          icon="checkmark-done-circle-outline" 
          title="Tidak ada tagihan aktif" 
          subtitle="Semua pesanan telah lunas dibayar." 
        />
      ) : (
        <FlatList
          data={filteredOrders}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
        />
      )}

      {/* Checkout Modal */}
      <Modal visible={checkoutModalVisible} animationType="slide">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.fullModalContainer}>
          <Header 
            title="Proses Pembayaran" 
            showBack
            onBackPress={() => setCheckoutModalVisible(false)}
          />

          <ScrollView contentContainerStyle={styles.checkoutScroll}>
            {selectedOrder && (
              <>
                <AppCard style={styles.billCard}>
                  <Text style={styles.billOrderNo}>{selectedOrder.nomorPesanan}</Text>
                  <Text style={styles.billCustomer}>{selectedOrder.namaPelanggan}</Text>
                  <Divider style={{ marginVertical: Spacing.md }} />
                  <Text style={styles.billLabel}>Total Tagihan</Text>
                  <Text style={styles.billTotal}>{formatRupiah(selectedOrder.totalAmount)}</Text>
                </AppCard>

                <Text style={styles.sectionTitle}>Metode Pembayaran</Text>
                <View style={styles.methodGrid}>
                  <TouchableOpacity
                    style={[styles.methodBtn, paymentMethod === 'Cash' && styles.methodBtnActive]}
                    onPress={() => setPaymentMethod('Cash')}
                  >
                    <Ionicons name="cash-outline" size={28} color={paymentMethod === 'Cash' ? Colors.primary : Colors.textSecondary} />
                    <Text style={[styles.methodText, paymentMethod === 'Cash' && styles.methodTextActive]}>Tunai</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.methodBtn, paymentMethod === 'Transfer' && styles.methodBtnActive]}
                    onPress={() => setPaymentMethod('Transfer')}
                  >
                    <Ionicons name="card-outline" size={28} color={paymentMethod === 'Transfer' ? Colors.primary : Colors.textSecondary} />
                    <Text style={[styles.methodText, paymentMethod === 'Transfer' && styles.methodTextActive]}>Transfer</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.methodBtn, paymentMethod === 'QRIS' && styles.methodBtnActive]}
                    onPress={() => setPaymentMethod('QRIS')}
                  >
                    <Ionicons name="qr-code-outline" size={28} color={paymentMethod === 'QRIS' ? Colors.primary : Colors.textSecondary} />
                    <Text style={[styles.methodText, paymentMethod === 'QRIS' && styles.methodTextActive]}>QRIS</Text>
                  </TouchableOpacity>
                </View>

                {paymentMethod === 'Cash' && (
                  <View style={styles.cashInputSection}>
                    <AppInput
                      label="Jumlah Tunai (Rp)"
                      placeholder="Contoh: 100000"
                      value={cashAmountStr}
                      onChangeText={setCashAmountStr}
                      keyboardType="number-pad"
                      style={{ fontSize: Typography.fontSize.xl, fontWeight: 'bold' }}
                    />
                    
                    {calculateChange() >= 0 && cashAmountStr !== '' && (
                      <View style={styles.changeBox}>
                        <Text style={styles.changeLabel}>Kembalian</Text>
                        <Text style={styles.changeValue}>{formatRupiah(calculateChange())}</Text>
                      </View>
                    )}
                  </View>
                )}

                <AppButton
                  title="Konfirmasi & Selesaikan"
                  onPress={handleProcessPayment}
                  loading={isProcessing}
                  icon="checkmark-circle-outline"
                  fullWidth
                  style={{ marginTop: Spacing.xxl }}
                />
              </>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  searchSection: {
    padding: Spacing.base,
    backgroundColor: Colors.surface,
    zIndex: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  listContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxxl,
  },
  orderCard: {
    marginBottom: Spacing.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  headerLeft: {
    flex: 1,
  },
  orderNumber: {
    fontSize: Typography.fontSize.md,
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
  cardMid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  customerName: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
  },
  itemCount: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
  },
  totalValue: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary,
  },
  payBtn: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
  },
  fullModalContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  checkoutScroll: {
    padding: Spacing.xl,
    paddingBottom: Spacing.xxxl,
  },
  billCard: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    marginBottom: Spacing.xl,
    backgroundColor: Colors.surface,
  },
  billOrderNo: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  billCustomer: {
    fontSize: Typography.fontSize.md,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  billLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  billTotal: {
    fontSize: Typography.fontSize.display,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  methodGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.xl,
  },
  methodBtn: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingVertical: Spacing.lg,
    marginHorizontal: Spacing.xs,
    borderRadius: BorderRadius.base,
    borderWidth: 2,
    borderColor: Colors.borderLight,
  },
  methodBtnActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primarySurface,
  },
  methodText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
  },
  methodTextActive: {
    color: Colors.primary,
    fontWeight: Typography.fontWeight.bold,
  },
  cashInputSection: {
    marginTop: Spacing.sm,
  },
  changeBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.successLight,
    padding: Spacing.md,
    borderRadius: BorderRadius.base,
    marginTop: Spacing.sm,
  },
  changeLabel: {
    fontSize: Typography.fontSize.md,
    color: Colors.success,
    fontWeight: Typography.fontWeight.medium,
  },
  changeValue: {
    fontSize: Typography.fontSize.xl,
    color: Colors.success,
    fontWeight: Typography.fontWeight.bold,
  },
});
