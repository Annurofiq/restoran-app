// app/admin/pesanan.tsx
// [Person C] Master Invoice Ledger & Query Engine
// ============================================================
// Menampilkan seluruh riwayat transaksi pesanan dengan filter
// berdasarkan status dan pencarian.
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
} from 'react-native';
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  limit,
} from 'firebase/firestore';
import { Ionicons } from '@expo/vector-icons';
import { db } from '../../config/firebase';
import Header from '../../components/Header';
import { AppCard, Badge, LoadingSpinner, EmptyState, SearchBar, Divider, AppButton } from '../../components/UI';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../constants/theme';

export type OrderStatus = 'pending' | 'cooking' | 'ready' | 'served' | 'completed' | 'cancelled' | 'paid';

export interface OrderItem {
  id: string;
  nama: string;
  harga: number;
  qty: number;
  catatan?: string;
}

export interface Pesanan {
  id: string;
  nomorPesanan: string;
  namaPelanggan: string;
  tipePesanan: 'Dine In' | 'Takeaway';
  meja?: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  pajak: number;
  serviceCharge: number;
  totalAmount: number;
  paymentMethod?: string;
  createdAt: any; // Firestore timestamp
  updatedAt?: any; // Firestore timestamp
}

export default function MasterPesananScreen() {
  const [pesananList, setPesananList] = useState<Pesanan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<OrderStatus | 'all'>('all');

  const [selectedOrder, setSelectedOrder] = useState<Pesanan | null>(null);
  const [detailVisible, setDetailVisible] = useState(false);

  useEffect(() => {
    // Ambil 100 pesanan terbaru
    const q = query(
      collection(db, 'pesanan'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Pesanan[];
      setPesananList(data);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching pesanan:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredPesanan = pesananList.filter(order => {
    const matchesSearch = 
      (order.nomorPesanan || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (order.namaPelanggan || '').toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesFilter = activeFilter === 'all' || order.status === activeFilter;

    return matchesSearch && matchesFilter;
  });

  const formatRupiah = (angka: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(angka);
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return '-';
    const date = typeof timestamp.toDate === 'function' ? timestamp.toDate() : new Date(timestamp);
    if (isNaN(date.getTime())) return '-';
    return new Intl.DateTimeFormat('id-ID', { 
      day: 'numeric', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    }).format(date);
  };

  const getStatusBadgeVariant = (status: OrderStatus) => {
    switch(status) {
      case 'pending': return 'warning';
      case 'cooking': return 'info';
      case 'ready': return 'success';
      case 'served': return 'default';
      case 'completed': return 'success';
      case 'cancelled': return 'error';
      default: return 'default';
    }
  };

  const getStatusLabel = (status: OrderStatus) => {
    switch(status) {
      case 'pending': return 'Menunggu';
      case 'cooking': return 'Dimasak';
      case 'ready': return 'Siap';
      case 'served': return 'Disajikan';
      case 'completed': return 'Selesai';
      case 'cancelled': return 'Batal';
      default: return status;
    }
  };

  const openDetail = (order: Pesanan) => {
    setSelectedOrder(order);
    setDetailVisible(true);
  };

  const renderFilterChips = () => {
    const filters: { value: OrderStatus | 'all', label: string }[] = [
      { value: 'all', label: 'Semua' },
      { value: 'pending', label: 'Menunggu' },
      { value: 'cooking', label: 'Dimasak' },
      { value: 'ready', label: 'Siap' },
      { value: 'completed', label: 'Selesai' },
    ];

    return (
      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {filters.map(f => (
            <TouchableOpacity
              key={f.value}
              style={[
                styles.filterChip,
                activeFilter === f.value && styles.filterChipActive
              ]}
              onPress={() => setActiveFilter(f.value)}
            >
              <Text style={[
                styles.filterChipText,
                activeFilter === f.value && styles.filterChipTextActive
              ]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    );
  };

  const renderItem = ({ item }: { item: Pesanan }) => (
    <AppCard style={styles.orderCard} onPress={() => openDetail(item)}>
      <View style={styles.orderHeader}>
        <Text style={styles.orderNumber}>{item.nomorPesanan || item.id.substring(0,8).toUpperCase()}</Text>
        <Badge label={getStatusLabel(item.status)} variant={getStatusBadgeVariant(item.status)} />
      </View>
      
      <View style={styles.orderMeta}>
        <Text style={styles.orderDate}>{formatDate(item.createdAt)}</Text>
        <View style={styles.dot} />
        <Text style={styles.orderType}>{item.tipePesanan} {item.meja ? `- Meja ${item.meja}` : ''}</Text>
      </View>
      
      <Divider style={{ marginVertical: Spacing.sm }} />
      
      <View style={styles.orderFooter}>
        <Text style={styles.customerName}>{item.namaPelanggan || 'Pelanggan Umum'}</Text>
        <Text style={styles.orderTotal}>{formatRupiah(item.totalAmount)}</Text>
      </View>
    </AppCard>
  );

  return (
    <View style={styles.container}>
      <Header title="Riwayat Pesanan" showBack />

      <View style={styles.searchSection}>
        <SearchBar 
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Cari no. pesanan atau nama..."
        />
      </View>

      {renderFilterChips()}

      {isLoading ? (
        <LoadingSpinner />
      ) : filteredPesanan.length === 0 ? (
        <EmptyState 
          icon="receipt-outline" 
          title="Pesanan tidak ditemukan" 
          subtitle="Belum ada transaksi yang sesuai dengan filter." 
        />
      ) : (
        <FlatList
          data={filteredPesanan}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
        />
      )}

      {/* Detail Modal */}
      <Modal visible={detailVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedOrder && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Detail Pesanan</Text>
                  <TouchableOpacity onPress={() => setDetailVisible(false)}>
                    <Ionicons name="close" size={24} color={Colors.textSecondary} />
                  </TouchableOpacity>
                </View>

                <ScrollView showsVerticalScrollIndicator={false}>
                  <View style={styles.detailHeaderBox}>
                    <Text style={styles.detailOrderNumber}>{selectedOrder.nomorPesanan || selectedOrder.id.substring(0,8).toUpperCase()}</Text>
                    <Badge label={getStatusLabel(selectedOrder.status)} variant={getStatusBadgeVariant(selectedOrder.status)} />
                  </View>

                  <View style={styles.infoGrid}>
                    <View style={styles.infoCol}>
                      <Text style={styles.infoLabel}>Tanggal</Text>
                      <Text style={styles.infoValue}>{formatDate(selectedOrder.createdAt)}</Text>
                    </View>
                    <View style={styles.infoCol}>
                      <Text style={styles.infoLabel}>Tipe</Text>
                      <Text style={styles.infoValue}>{selectedOrder.tipePesanan} {selectedOrder.meja ? `(${selectedOrder.meja})` : ''}</Text>
                    </View>
                    <View style={styles.infoCol}>
                      <Text style={styles.infoLabel}>Pelanggan</Text>
                      <Text style={styles.infoValue}>{selectedOrder.namaPelanggan || 'Umum'}</Text>
                    </View>
                  </View>

                  <Text style={styles.sectionHeading}>Daftar Item</Text>
                  <View style={styles.itemsContainer}>
                    {selectedOrder.items?.map((item, index) => (
                      <View key={index} style={styles.itemRow}>
                        <View style={styles.itemQtyBox}>
                          <Text style={styles.itemQty}>{item.qty}x</Text>
                        </View>
                        <View style={styles.itemInfo}>
                          <Text style={styles.itemName}>{item.nama}</Text>
                          {item.catatan ? <Text style={styles.itemNote}>Note: {item.catatan}</Text> : null}
                        </View>
                        <Text style={styles.itemPrice}>{formatRupiah(item.harga * item.qty)}</Text>
                      </View>
                    ))}
                  </View>

                  <View style={styles.summaryBox}>
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>Subtotal</Text>
                      <Text style={styles.summaryValue}>{formatRupiah(selectedOrder.subtotal || 0)}</Text>
                    </View>
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>Pajak & Layanan</Text>
                      <Text style={styles.summaryValue}>
                        {formatRupiah((selectedOrder.pajak || 0) + (selectedOrder.serviceCharge || 0))}
                      </Text>
                    </View>
                    <Divider style={{ marginVertical: Spacing.sm }} />
                    <View style={styles.summaryRow}>
                      <Text style={styles.totalLabel}>Total Akhir</Text>
                      <Text style={styles.totalValue}>{formatRupiah(selectedOrder.totalAmount || 0)}</Text>
                    </View>
                  </View>

                  {selectedOrder.paymentMethod && (
                    <View style={styles.paymentBox}>
                      <Ionicons name="card-outline" size={20} color={Colors.textSecondary} />
                      <Text style={styles.paymentText}>Dibayar dengan: {selectedOrder.paymentMethod}</Text>
                    </View>
                  )}

                  <AppButton
                    title="Tutup"
                    onPress={() => setDetailVisible(false)}
                    variant="outline"
                    fullWidth
                    style={{ marginTop: Spacing.xl, marginBottom: Spacing.xl }}
                  />
                </ScrollView>
              </>
            )}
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
  },
  filterContainer: {
    backgroundColor: Colors.surface,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  filterScroll: {
    paddingHorizontal: Spacing.base,
    gap: Spacing.sm,
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    backgroundColor: Colors.surface,
  },
  filterChipActive: {
    backgroundColor: Colors.primarySurface,
    borderColor: Colors.primary,
  },
  filterChipText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    fontWeight: Typography.fontWeight.medium,
  },
  filterChipTextActive: {
    color: Colors.primary,
    fontWeight: Typography.fontWeight.bold,
  },
  listContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxxl,
  },
  orderCard: {
    marginBottom: Spacing.sm,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  orderNumber: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  orderMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  orderDate: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.textLight,
    marginHorizontal: Spacing.sm,
  },
  orderType: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    fontWeight: Typography.fontWeight.medium,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  customerName: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textPrimary,
    fontWeight: Typography.fontWeight.medium,
  },
  orderTotal: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.background,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.xl,
    height: '90%',
    ...Shadows.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  modalTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  detailHeaderBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    padding: Spacing.base,
    borderRadius: BorderRadius.base,
    marginBottom: Spacing.md,
    ...Shadows.sm,
  },
  detailOrderNumber: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: Spacing.lg,
    marginHorizontal: -Spacing.xs,
  },
  infoCol: {
    width: '50%',
    padding: Spacing.xs,
  },
  infoLabel: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
  },
  sectionHeading: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  itemsContainer: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.base,
    padding: Spacing.base,
    marginBottom: Spacing.md,
    ...Shadows.sm,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  itemQtyBox: {
    backgroundColor: Colors.primarySurface,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BorderRadius.xs,
    marginRight: Spacing.sm,
  },
  itemQty: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
  },
  itemNote: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    fontStyle: 'italic',
    marginTop: 2,
  },
  itemPrice: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    marginLeft: Spacing.sm,
  },
  summaryBox: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.base,
    padding: Spacing.base,
    marginBottom: Spacing.md,
    ...Shadows.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  summaryLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  summaryValue: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textPrimary,
  },
  totalLabel: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  totalValue: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary,
  },
  paymentBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceAlt,
    padding: Spacing.base,
    borderRadius: BorderRadius.base,
  },
  paymentText: {
    marginLeft: Spacing.sm,
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    fontWeight: Typography.fontWeight.medium,
  },
});
