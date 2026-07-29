// app/kasir/cetak_struk.tsx
// [Person C] Receipt Printing Preview
// ============================================================
// Mensimulasikan pencetakan struk kasir melalui Print Preview.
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
  Platform,
} from 'react-native';
import {
  collection,
  onSnapshot,
  query,
  where,
  orderBy,
  limit,
} from 'firebase/firestore';
import { Ionicons } from '@expo/vector-icons';
import { db } from '../../config/firebase';
import Header from '../../components/Header';
import { AppCard, LoadingSpinner, EmptyState, SearchBar, Divider, AppButton } from '../../components/UI';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../constants/theme';
import { Pesanan } from '../admin/pesanan';

export default function CetakStrukScreen() {
  const [completedOrders, setCompletedOrders] = useState<Pesanan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Print Preview Modal State
  const [previewVisible, setPreviewVisible] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Pesanan | null>(null);

  useEffect(() => {
    // Ambil pesanan yang sudah dibayar
    const q = query(
      collection(db, 'pesanan'),
      where('status', 'in', ['paid', 'completed']),
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Pesanan[];
      
      // Sort by completedAt descending
      data.sort((a, b) => {
        const timeA = a.updatedAt && typeof a.updatedAt.toDate === 'function' ? a.updatedAt.toDate().getTime() : 0;
        const timeB = b.updatedAt && typeof b.updatedAt.toDate === 'function' ? b.updatedAt.toDate().getTime() : 0;
        return timeB - timeA;
      });
      
      // Keep only recent 50 for performance
      setCompletedOrders(data.slice(0, 50));
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching paid orders:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredOrders = completedOrders.filter(order => 
    (order.nomorPesanan || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (order.namaPelanggan || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatRupiah = (angka: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(angka);
  };

  const formatDateStr = (timestamp: any) => {
    if (!timestamp) return '-';
    const date = typeof timestamp.toDate === 'function' ? timestamp.toDate() : new Date(timestamp);
    if (isNaN(date.getTime())) return '-';
    return new Intl.DateTimeFormat('id-ID', { 
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    }).format(date);
  };

  const openPreview = (order: Pesanan) => {
    setSelectedOrder(order);
    setPreviewVisible(true);
  };

  const renderItem = ({ item }: { item: Pesanan }) => (
    <AppCard style={styles.orderCard} onPress={() => openPreview(item)}>
      <View style={styles.cardLeft}>
        <View style={styles.iconBox}>
          <Ionicons name="receipt" size={24} color={Colors.primary} />
        </View>
        <View>
          <Text style={styles.orderNumber}>{item.nomorPesanan}</Text>
          <Text style={styles.customerName}>{item.namaPelanggan}</Text>
          <Text style={styles.orderDate}>{formatDateStr(item.updatedAt || item.createdAt)}</Text>
        </View>
      </View>
      <View style={styles.cardRight}>
        <Text style={styles.orderTotal}>{formatRupiah(item.totalAmount)}</Text>
        <Ionicons name="print-outline" size={20} color={Colors.textSecondary} style={{ marginTop: 8 }} />
      </View>
    </AppCard>
  );

  return (
    <View style={styles.container}>
      <Header title="Cetak Struk" />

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
          icon="document-text-outline" 
          title="Tidak ada riwayat" 
          subtitle="Belum ada pesanan yang lunas untuk dicetak." 
        />
      ) : (
        <FlatList
          data={filteredOrders}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
        />
      )}

      {/* Print Preview Modal */}
      <Modal visible={previewVisible} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.previewContainer}>
            <View style={styles.previewHeader}>
              <Text style={styles.previewTitle}>Print Preview</Text>
              <TouchableOpacity onPress={() => setPreviewVisible(false)}>
                <Ionicons name="close" size={24} color={Colors.textWhite} />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.receiptScroll}>
              {selectedOrder && (
                <View style={styles.receiptPaper}>
                  {/* Tampilan Struk Monospace */}
                  <Text style={styles.receiptHeader}>RUMAH MAKAN NUSANTARA</Text>
                  <Text style={styles.receiptSub}>Jl. Contoh Alamat No. 123</Text>
                  <Text style={styles.receiptSub}>Telp: 08123456789</Text>
                  <Text style={styles.receiptDivider}>--------------------------------</Text>
                  
                  <View style={styles.receiptRow}>
                    <Text style={styles.receiptText}>No: {selectedOrder.nomorPesanan}</Text>
                    <Text style={styles.receiptText}>{formatDateStr(selectedOrder.updatedAt || selectedOrder.createdAt)}</Text>
                  </View>
                  <View style={styles.receiptRow}>
                    <Text style={styles.receiptText}>Kasir: Admin</Text>
                    <Text style={styles.receiptText}>Pelanggan: {selectedOrder.namaPelanggan}</Text>
                  </View>
                  <Text style={styles.receiptDivider}>--------------------------------</Text>

                  {selectedOrder.items?.map((item, index) => (
                    <View key={index} style={styles.receiptItem}>
                      <Text style={styles.receiptText}>{item.nama}</Text>
                      <View style={styles.receiptRow}>
                        <Text style={styles.receiptText}>  {item.qty} x {item.harga}</Text>
                        <Text style={styles.receiptText}>{item.qty * item.harga}</Text>
                      </View>
                    </View>
                  ))}

                  <Text style={styles.receiptDivider}>--------------------------------</Text>
                  
                  <View style={styles.receiptRow}>
                    <Text style={styles.receiptText}>Subtotal</Text>
                    <Text style={styles.receiptText}>{selectedOrder.subtotal}</Text>
                  </View>
                  <View style={styles.receiptRow}>
                    <Text style={styles.receiptText}>Pajak & Layanan</Text>
                    <Text style={styles.receiptText}>{(selectedOrder.pajak || 0) + (selectedOrder.serviceCharge || 0)}</Text>
                  </View>
                  <View style={styles.receiptRow}>
                    <Text style={styles.receiptBold}>TOTAL</Text>
                    <Text style={styles.receiptBold}>{selectedOrder.totalAmount}</Text>
                  </View>
                  
                  <Text style={styles.receiptDivider}>--------------------------------</Text>
                  <View style={styles.receiptRow}>
                    <Text style={styles.receiptText}>Metode: {selectedOrder.paymentMethod || 'Cash'}</Text>
                    <Text style={styles.receiptText}>LUNAS</Text>
                  </View>
                  
                  <Text style={styles.receiptDivider}>================================</Text>
                  <Text style={styles.receiptFooter}>Terima kasih atas kunjungannya!</Text>
                </View>
              )}
            </ScrollView>

            <View style={styles.previewActions}>
              <AppButton
                title="Simulasi Cetak Thermal"
                onPress={() => {
                  setPreviewVisible(false);
                  // Not supported in Expo Go
                }}
                icon="print"
                fullWidth
              />
            </View>
          </View>
        </View>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.base,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  orderNumber: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  customerName: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  orderDate: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textLight,
    marginTop: 2,
  },
  cardRight: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  orderTotal: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewContainer: {
    width: '90%',
    height: '85%',
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.textPrimary,
    padding: Spacing.md,
  },
  previewTitle: {
    color: Colors.textWhite,
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
  },
  receiptScroll: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  receiptPaper: {
    backgroundColor: '#FFFEF2', // Light yellowish paper color
    padding: Spacing.xl,
    width: 300, // Fixed width to simulate 58mm/80mm thermal paper
    minHeight: 400,
    ...Shadows.md,
  },
  receiptHeader: {
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#000',
    marginBottom: 4,
  },
  receiptSub: {
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontSize: 12,
    textAlign: 'center',
    color: '#000',
  },
  receiptDivider: {
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontSize: 12,
    textAlign: 'center',
    color: '#000',
    marginVertical: 8,
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  receiptText: {
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontSize: 12,
    color: '#000',
  },
  receiptBold: {
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000',
  },
  receiptItem: {
    marginBottom: 4,
  },
  receiptFooter: {
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontSize: 12,
    textAlign: 'center',
    color: '#000',
    marginTop: 8,
  },
  previewActions: {
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
});
