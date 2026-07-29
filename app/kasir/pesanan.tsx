// app/kasir/pesanan.tsx
// [Person C] Dynamic POS Item Catalog & Cart
// ============================================================
// Katalog menu kasir dengan keranjang belanja interaktif.
// ============================================================

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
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
  orderBy,
  addDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { db } from '../../config/firebase';
import Header from '../../components/Header';
import { AppCard, LoadingSpinner, EmptyState, Badge, SearchBar, AppButton, AppInput, Divider } from '../../components/UI';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../constants/theme';
import { useCart } from './_layout';
import { MenuItem } from '../admin/menu';
import { Kategori } from '../admin/kategori_menu';

export default function KasirPesananScreen() {
  const router = useRouter();
  const { cartItems, addToCart, removeFromCart, updateQty, totalAmount, clearCart } = useCart();
  
  const [menuList, setMenuList] = useState<MenuItem[]>([]);
  const [kategoriList, setKategoriList] = useState<Kategori[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeKategori, setActiveKategori] = useState<string>('all');

  // Item Modal State
  const [itemModalVisible, setItemModalVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [itemQty, setItemQty] = useState(1);
  const [itemNote, setItemNote] = useState('');

  // Cart Modal State
  const [cartModalVisible, setCartModalVisible] = useState(false);
  const [namaPelanggan, setNamaPelanggan] = useState('');
  const [tipePesanan, setTipePesanan] = useState<'Dine In' | 'Takeaway'>('Dine In');
  const [nomorMeja, setNomorMeja] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // Fetch Kategori
    const qKategori = query(collection(db, 'kategori_menu'), orderBy('urutan', 'asc'));
    const unsubKategori = onSnapshot(qKategori, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Kategori[];
      setKategoriList(data);
    });

    // Fetch Menu (Hanya yang tersedia)
    const qMenu = query(collection(db, 'menu'), orderBy('nama', 'asc'));
    const unsubMenu = onSnapshot(qMenu, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as MenuItem[];
      // We still show unavailable items but disabled
      setMenuList(data);
      setIsLoading(false);
    });

    return () => {
      unsubKategori();
      unsubMenu();
    };
  }, []);

  const filteredMenu = menuList.filter(item => {
    const matchesSearch = item.nama.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = activeKategori === 'all' || item.idKategori === activeKategori;
    return matchesSearch && matchesCat;
  });

  const formatRupiah = (angka: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(angka);
  };

  const openItemModal = (item: MenuItem) => {
    if (!item.tersedia) {
      Alert.alert('Habis', 'Menu ini sedang tidak tersedia.');
      return;
    }
    setSelectedItem(item);
    setItemQty(1);
    setItemNote('');
    setItemModalVisible(true);
  };

  const handleAddToCart = () => {
    if (selectedItem) {
      addToCart(selectedItem, itemQty, itemNote.trim());
      setItemModalVisible(false);
    }
  };

 // Tambahkan parameter isPaid (true jika langsung bayar, false jika belum bayar)
const handleSubmitOrder = async (isPaid: boolean) => {
  if (cartItems.length === 0) return;
  if (tipePesanan === 'Dine In' && !nomorMeja.trim()) {
    Alert.alert('Validasi', 'Mohon isi nomor meja untuk pesanan Dine In.');
    return;
  }

  setIsSubmitting(true);
  try {
    const subtotal = totalAmount;
    const pajak = subtotal * 0.11; 
    const serviceCharge = subtotal * 0.05;
    const finalTotal = subtotal + pajak + serviceCharge;

    const dateStr = new Date().toISOString().slice(0,10).replace(/-/g, '');
    const randomStr = Math.floor(1000 + Math.random() * 9000);
    const nomorPesanan = `ORD-${dateStr}-${randomStr}`;

    const orderData = {
      nomorPesanan,
      namaPelanggan: namaPelanggan.trim() || 'Umum',
      tipePesanan,
      meja: tipePesanan === 'Dine In' ? nomorMeja.trim() : null,
      
      // LOGIKA BARU DI SINI:
      // Jika sudah bayar, statusnya 'pending' (masuk antrean dapur)
      // Jika belum bayar, statusnya 'unpaid' (dapur gak akan lihat)
      status: isPaid ? 'pending' : 'unpaid', 
      
    
      items: cartItems,
      subtotal,
      pajak,
      serviceCharge,
      totalAmount: finalTotal,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await addDoc(collection(db, 'pesanan'), orderData);
    
    const pesanSukses = isPaid 
      ? `Pesanan ${nomorPesanan} berhasil dibayar & dikirim ke dapur!` 
      : `Pesanan ${nomorPesanan} berhasil disimpan (Belum Bayar).`;

    Alert.alert('Sukses', pesanSukses);
    clearCart();
    setCartModalVisible(false);
    setNamaPelanggan('');
    setNomorMeja('');
  } catch (error) {
    console.error("Error submitting order:", error);
    Alert.alert('Error', 'Gagal memproses pesanan.');
  } finally {
    setIsSubmitting(false);
  }
};

  const renderCategoryChips = () => (
    <View style={styles.categoryContainer}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroll}>
        <TouchableOpacity
          style={[styles.catChip, activeKategori === 'all' && styles.catChipActive]}
          onPress={() => setActiveKategori('all')}
        >
          <Text style={[styles.catChipText, activeKategori === 'all' && styles.catChipTextActive]}>Semua</Text>
        </TouchableOpacity>
        
        {kategoriList.map(cat => (
          <TouchableOpacity
            key={cat.id}
            style={[styles.catChip, activeKategori === cat.id && styles.catChipActive]}
            onPress={() => setActiveKategori(cat.id)}
          >
            <Text style={[styles.catChipText, activeKategori === cat.id && styles.catChipTextActive]}>{cat.nama}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderMenuCard = ({ item }: { item: MenuItem }) => (
    <TouchableOpacity 
      style={[styles.menuCard, !item.tersedia && styles.menuCardDisabled]} 
      onPress={() => openItemModal(item)}
      activeOpacity={item.tersedia ? 0.7 : 1}
    >
      {item.imageUrl ? (
        <Image source={{ uri: item.imageUrl }} style={styles.menuImage} />
      ) : (
        <View style={styles.imagePlaceholder}>
          <Ionicons name="fast-food-outline" size={32} color={Colors.textLight} />
        </View>
      )}
      <View style={styles.menuInfo}>
        <Text style={styles.menuName} numberOfLines={2}>{item.nama}</Text>
        <Text style={styles.menuPrice}>{formatRupiah(item.harga)}</Text>
      </View>
      {!item.tersedia && (
        <View style={styles.soldOutOverlay}>
          <Text style={styles.soldOutText}>HABIS</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Header title="Katalog POS" />

      <View style={styles.searchSection}>
        <SearchBar 
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Cari menu..."
        />
      </View>

      {renderCategoryChips()}

      {isLoading ? (
        <LoadingSpinner />
      ) : filteredMenu.length === 0 ? (
        <EmptyState 
          icon="restaurant-outline" 
          title="Menu tidak ditemukan" 
          subtitle="Coba kata kunci atau kategori lain." 
        />
      ) : (
        <FlatList
          data={filteredMenu}
          keyExtractor={(item) => item.id}
          renderItem={renderMenuCard}
          numColumns={2}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.row}
        />
      )}

      {/* Floating Cart Button */}
      {cartItems.length > 0 && (
        <View style={styles.floatingCartContainer}>
          <TouchableOpacity style={styles.floatingCartBtn} onPress={() => setCartModalVisible(true)}>
            <View style={styles.cartIconBadge}>
              <Ionicons name="cart" size={24} color={Colors.textWhite} />
              <View style={styles.badgeCircle}>
                <Text style={styles.badgeText}>{cartItems.reduce((acc, cur) => acc + cur.qty, 0)}</Text>
              </View>
            </View>
            <View style={styles.cartSummaryText}>
              <Text style={styles.cartTotalLabel}>Total Pesanan</Text>
              <Text style={styles.cartTotalValue}>{formatRupiah(totalAmount)}</Text>
            </View>
            <Ionicons name="chevron-up" size={24} color={Colors.textWhite} />
          </TouchableOpacity>
        </View>
      )}

      {/* Add to Cart Modal */}
      <Modal visible={itemModalVisible} transparent animationType="slide">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedItem && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Tambah ke Pesanan</Text>
                  <TouchableOpacity onPress={() => setItemModalVisible(false)}>
                    <Ionicons name="close" size={24} color={Colors.textSecondary} />
                  </TouchableOpacity>
                </View>

                <View style={styles.selectedItemInfo}>
                  <Text style={styles.selectedItemName}>{selectedItem.nama}</Text>
                  <Text style={styles.selectedItemPrice}>{formatRupiah(selectedItem.harga)}</Text>
                </View>

                <View style={styles.qtySelector}>
                  <Text style={styles.qtyLabel}>Kuantitas</Text>
                  <View style={styles.qtyControls}>
                    <TouchableOpacity 
                      style={styles.qtyBtn} 
                      onPress={() => setItemQty(Math.max(1, itemQty - 1))}
                    >
                      <Ionicons name="remove" size={24} color={Colors.textPrimary} />
                    </TouchableOpacity>
                    <Text style={styles.qtyValue}>{itemQty}</Text>
                    <TouchableOpacity 
                      style={styles.qtyBtn} 
                      onPress={() => setItemQty(itemQty + 1)}
                    >
                      <Ionicons name="add" size={24} color={Colors.textPrimary} />
                    </TouchableOpacity>
                  </View>
                </View>

                <AppInput
                  label="Catatan Khusus (Opsional)"
                  placeholder="Contoh: Tidak pedas, extra saus..."
                  value={itemNote}
                  onChangeText={setItemNote}
                  multiline
                  style={{ height: 60 }}
                />

                <AppButton
                  title={`Tambah - ${formatRupiah(selectedItem.harga * itemQty)}`}
                  onPress={handleAddToCart}
                  fullWidth
                  style={{ marginTop: Spacing.xl, marginBottom: Spacing.lg }}
                />
              </>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Cart Review Modal */}
      <Modal visible={cartModalVisible} animationType="slide">
        <View style={styles.fullModalContainer}>
          <Header 
            title="Keranjang Pesanan" 
            showBack
            onBackPress={() => setCartModalVisible(false)}
          />
          
          <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.cartScroll}>
            <View style={styles.cartTypeSection}>
              <Text style={styles.inputLabel}>Tipe Pesanan</Text>
              <View style={styles.typeSelectorRow}>
                <TouchableOpacity
                  style={[styles.typeBtn, tipePesanan === 'Dine In' && styles.typeBtnActive]}
                  onPress={() => setTipePesanan('Dine In')}
                >
                  <Ionicons name="restaurant-outline" size={20} color={tipePesanan === 'Dine In' ? Colors.primary : Colors.textSecondary} />
                  <Text style={[styles.typeText, tipePesanan === 'Dine In' && styles.typeTextActive]}>Dine In</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.typeBtn, tipePesanan === 'Takeaway' && styles.typeBtnActive]}
                  onPress={() => setTipePesanan('Takeaway')}
                >
                  <Ionicons name="bag-handle-outline" size={20} color={tipePesanan === 'Takeaway' ? Colors.primary : Colors.textSecondary} />
                  <Text style={[styles.typeText, tipePesanan === 'Takeaway' && styles.typeTextActive]}>Takeaway</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.customerForm}>
              <AppInput
                label="Nama Pelanggan"
                placeholder="Umum"
                value={namaPelanggan}
                onChangeText={setNamaPelanggan}
              />
              {tipePesanan === 'Dine In' && (
                <AppInput
                  label="Nomor Meja *"
                  placeholder="Contoh: 12"
                  value={nomorMeja}
                  onChangeText={setNomorMeja}
                  keyboardType="number-pad"
                />
              )}
            </View>

            <Text style={[styles.sectionTitle, { marginHorizontal: Spacing.base, marginTop: Spacing.md }]}>Daftar Item</Text>
            
            <View style={styles.cartItemsList}>
              {cartItems.map((item, index) => (
                <View key={index}>
                  <View style={styles.cartItemRow}>
                    <View style={styles.cartItemInfo}>
                      <Text style={styles.cartItemName}>{item.nama}</Text>
                      <Text style={styles.cartItemPrice}>{formatRupiah(item.harga)}</Text>
                      {item.catatan ? <Text style={styles.cartItemNote}>Note: {item.catatan}</Text> : null}
                    </View>
                    
                    <View style={styles.cartItemActions}>
                      <TouchableOpacity 
                        style={styles.cartQtyBtn} 
                        onPress={() => updateQty(index, item.qty - 1)}
                      >
                        <Ionicons name="remove" size={16} color={Colors.textPrimary} />
                      </TouchableOpacity>
                      <Text style={styles.cartQtyValue}>{item.qty}</Text>
                      <TouchableOpacity 
                        style={styles.cartQtyBtn} 
                        onPress={() => updateQty(index, item.qty + 1)}
                      >
                        <Ionicons name="add" size={16} color={Colors.textPrimary} />
                      </TouchableOpacity>
                    </View>
                  </View>
                  <Divider />
                </View>
              ))}
            </View>
            
            {/* Break down calc summary will be shown here if needed, but for submit to kitchen usually we just show subtotal */}
          </ScrollView>

          <View style={styles.cartFooter}>
            <View style={styles.cartSummaryRow}>
              <Text style={styles.cartSummaryLabel}>Subtotal</Text>
              <Text style={styles.cartSummaryValue}>{formatRupiah(totalAmount)}</Text>
            </View>
            <AppButton
              title="Bayar & Kirim ke Dapur"
              onPress={() => handleSubmitOrder(true)}
              loading={isSubmitting}
              fullWidth
              style={{ marginTop: Spacing.md }}
            />
             <AppButton
            title="Simpan ke Daftar Tunggu (Belum Bayar)"
            icon="timer-outline"
            variant="outline" 
            fullWidth
            loading={isSubmitting} // <-- Tambahkan ini agar ikut terkunci saat loading
            style={{ marginTop: Spacing.sm, borderColor: Colors.textLight }}
            onPress={() => handleSubmitOrder(false)}
          />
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
  categoryContainer: {
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    paddingBottom: Spacing.sm,
  },
  categoryScroll: {
    paddingHorizontal: Spacing.base,
    gap: Spacing.sm,
  },
  catChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    backgroundColor: Colors.surface,
  },
  catChipActive: {
    backgroundColor: Colors.primarySurface,
    borderColor: Colors.primary,
  },
  catChipText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    fontWeight: Typography.fontWeight.medium,
  },
  catChipTextActive: {
    color: Colors.primary,
    fontWeight: Typography.fontWeight.bold,
  },
  listContent: {
    padding: Spacing.base,
    paddingBottom: 100, // Make room for floating cart
  },
  row: {
    justifyContent: 'space-between',
  },
  menuCard: {
    width: '48%',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.base,
    marginBottom: Spacing.md,
    overflow: 'hidden',
    ...Shadows.sm,
  },
  menuCardDisabled: {
    opacity: 0.6,
  },
  menuImage: {
    width: '100%',
    height: 120,
    resizeMode: 'cover',
  },
  imagePlaceholder: {
    width: '100%',
    height: 120,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuInfo: {
    padding: Spacing.sm,
  },
  menuName: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: 4,
    height: 38, // Fix height for 2 lines
  },
  menuPrice: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary,
  },
  soldOutOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  soldOutText: {
    backgroundColor: Colors.error,
    color: Colors.textWhite,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.xs,
    fontWeight: Typography.fontWeight.bold,
    fontSize: Typography.fontSize.xs,
  },
  floatingCartContainer: {
    position: 'absolute',
    bottom: Spacing.md,
    left: Spacing.base,
    right: Spacing.base,
  },
  floatingCartBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    ...Shadows.lg,
  },
  cartIconBadge: {
    position: 'relative',
    marginRight: Spacing.md,
  },
  badgeCircle: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: Colors.accent,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  badgeText: {
    color: Colors.textWhite,
    fontSize: 10,
    fontWeight: Typography.fontWeight.bold,
  },
  cartSummaryText: {
    flex: 1,
  },
  cartTotalLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: Typography.fontSize.xs,
  },
  cartTotalValue: {
    color: Colors.textWhite,
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.xl,
    ...Shadows.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  modalTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  selectedItemInfo: {
    marginBottom: Spacing.lg,
  },
  selectedItemName: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  selectedItemPrice: {
    fontSize: Typography.fontSize.md,
    color: Colors.primary,
    marginTop: 4,
  },
  qtySelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.borderLight,
  },
  qtyLabel: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
  },
  qtyControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  qtyBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyValue: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    width: 50,
    textAlign: 'center',
  },
  fullModalContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  cartScroll: {
    paddingBottom: Spacing.xxxl,
  },
  cartTypeSection: {
    backgroundColor: Colors.surface,
    padding: Spacing.base,
    marginBottom: Spacing.sm,
  },
  inputLabel: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  typeSelectorRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  typeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.base,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    backgroundColor: Colors.surface,
  },
  typeBtnActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primarySurface,
  },
  typeText: {
    marginLeft: Spacing.xs,
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textSecondary,
  },
  typeTextActive: {
    color: Colors.primary,
    fontWeight: Typography.fontWeight.bold,
  },
  customerForm: {
    backgroundColor: Colors.surface,
    padding: Spacing.base,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textSecondary,
  },
  cartItemsList: {
    backgroundColor: Colors.surface,
    marginTop: Spacing.sm,
  },
  cartItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: Spacing.base,
  },
  cartItemInfo: {
    flex: 1,
    paddingRight: Spacing.sm,
  },
  cartItemName: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  cartItemPrice: {
    fontSize: Typography.fontSize.sm,
    color: Colors.primary,
    marginTop: 2,
  },
  cartItemNote: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    fontStyle: 'italic',
    marginTop: 4,
  },
  cartItemActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cartQtyBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartQtyValue: {
    width: 30,
    textAlign: 'center',
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.bold,
  },
  cartFooter: {
    backgroundColor: Colors.surface,
    padding: Spacing.xl,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    ...Shadows.lg,
  },
  cartSummaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cartSummaryLabel: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
  },
  cartSummaryValue: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary,
  },
});
