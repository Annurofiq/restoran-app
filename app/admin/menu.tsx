// app/admin/menu.tsx
// [Person B] Menu Items Management
// ============================================================
// CRUD untuk Menu (Item/Dishes)
// ============================================================

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Modal,
  KeyboardAvoidingView,
  Platform,
  Alert,
  TouchableOpacity,
  ScrollView,
  Switch,
  Image,
} from 'react-native';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { db } from '../../config/firebase';
import Header from '../../components/Header';
import { AppButton, AppInput, AppCard, ConfirmDialog, EmptyState, LoadingSpinner, Badge, SearchBar } from '../../components/UI';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../constants/theme';
import { Kategori } from './kategori_menu';

export interface MenuItem {
  id: string;
  nama: string;
  idKategori: string;
  namaKategori?: string;
  harga: number;
  deskripsi: string;
  tersedia: boolean;
  imageUrl: string;
}

export default function MenuScreen() {
  const router = useRouter();
  const [menuList, setMenuList] = useState<MenuItem[]>([]);
  const [kategoriList, setKategoriList] = useState<Kategori[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState('');
  
  // Form State
  const [nama, setNama] = useState('');
  const [idKategori, setIdKategori] = useState('');
  const [harga, setHarga] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [tersedia, setTersedia] = useState(true);
  const [imageUrl, setImageUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete Confirm State
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<MenuItem | null>(null);

  useEffect(() => {
    // Fetch Kategori
    const qKategori = query(collection(db, 'kategori_menu'), orderBy('urutan', 'asc'));
    const unsubKategori = onSnapshot(qKategori, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Kategori[];
      setKategoriList(data);
    });

    // Fetch Menu
    const qMenu = query(collection(db, 'menu'), orderBy('nama', 'asc'));
    const unsubMenu = onSnapshot(qMenu, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as MenuItem[];
      setMenuList(data);
      setIsLoading(false);
    });

    return () => {
      unsubKategori();
      unsubMenu();
    };
  }, []);

  const getNamaKategori = (id: string) => {
    const cat = kategoriList.find(k => k.id === id);
    return cat ? cat.nama : 'Unknown';
  };

  const filteredMenu = menuList.filter(item => 
    item.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
    getNamaKategori(item.idKategori).toLowerCase().includes(searchQuery.toLowerCase())
  );

  const openAddModal = () => {
    setIsEditing(false);
    setNama('');
    setIdKategori(kategoriList.length > 0 ? kategoriList[0].id : '');
    setHarga('');
    setDeskripsi('');
    setTersedia(true);
    setImageUrl('');
    setModalVisible(true);
  };

  const openEditModal = (item: MenuItem) => {
    setIsEditing(true);
    setCurrentId(item.id);
    setNama(item.nama);
    setIdKategori(item.idKategori);
    setHarga(String(item.harga));
    setDeskripsi(item.deskripsi || '');
    setTersedia(item.tersedia);
    setImageUrl(item.imageUrl || '');
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!nama.trim() || !idKategori || !harga.trim()) {
      Alert.alert('Validasi', 'Nama, Kategori, dan Harga wajib diisi.');
      return;
    }

    const hargaNum = parseInt(harga.replace(/[^0-9]/g, ''), 10);
    if (isNaN(hargaNum)) {
      Alert.alert('Validasi', 'Harga harus berupa angka yang valid.');
      return;
    }

    setIsSubmitting(true);
    try {
      const menuData = {
        nama: nama.trim(),
        idKategori,
        harga: hargaNum,
        deskripsi: deskripsi.trim(),
        tersedia,
        imageUrl: imageUrl.trim(),
        updatedAt: serverTimestamp(),
      };

      if (isEditing) {
        await updateDoc(doc(db, 'menu', currentId), menuData);
      } else {
        await addDoc(collection(db, 'menu'), {
          ...menuData,
          createdAt: serverTimestamp(),
        });
      }
      setModalVisible(false);
    } catch (error) {
      console.error("Error saving menu:", error);
      Alert.alert('Error', 'Gagal menyimpan menu.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleAvailability = async (item: MenuItem) => {
    try {
      await updateDoc(doc(db, 'menu', item.id), {
        tersedia: !item.tersedia,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Error updating availability:", error);
      Alert.alert('Error', 'Gagal mengupdate ketersediaan.');
    }
  };

  const handleDeleteClick = (item: MenuItem) => {
    setItemToDelete(item);
    setConfirmVisible(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    
    setConfirmVisible(false);
    try {
      await deleteDoc(doc(db, 'menu', itemToDelete.id));
    } catch (error) {
      console.error("Error deleting menu:", error);
      Alert.alert('Error', 'Gagal menghapus menu.');
    } finally {
      setItemToDelete(null);
    }
  };

  const formatRupiah = (angka: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(angka);
  };

  const renderItem = ({ item }: { item: MenuItem }) => (
    <AppCard style={styles.card} noPadding>
      <View style={styles.cardContent}>
        {item.imageUrl ? (
          <Image source={{ uri: item.imageUrl }} style={styles.menuImage} />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Ionicons name="fast-food-outline" size={32} color={Colors.textLight} />
          </View>
        )}
        
        <View style={styles.menuInfo}>
          <View style={styles.menuHeader}>
            <Text style={styles.menuName} numberOfLines={1}>{item.nama}</Text>
            {item.tersedia ? (
              <Badge label="Tersedia" variant="success" style={styles.badge} />
            ) : (
              <Badge label="Habis" variant="error" style={styles.badge} />
            )}
          </View>
          
          <Text style={styles.menuCategory}>{getNamaKategori(item.idKategori)}</Text>
          <Text style={styles.menuPrice}>{formatRupiah(item.harga)}</Text>
          
          <View style={styles.actionRow}>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Stok:</Text>
              <Switch
                value={item.tersedia}
                onValueChange={() => toggleAvailability(item)}
                trackColor={{ false: Colors.borderLight, true: Colors.successLight }}
                thumbColor={item.tersedia ? Colors.success : Colors.textLight}
                style={{ transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }] }}
              />
            </View>
            <View style={{ flexDirection: 'row' }}>
              <TouchableOpacity onPress={() => openEditModal(item)} style={styles.actionBtn}>
                <Ionicons name="create-outline" size={20} color={Colors.primary} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleDeleteClick(item)} style={styles.actionBtn}>
                <Ionicons name="trash-outline" size={20} color={Colors.error} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </AppCard>
  );

  return (
    <View style={styles.container}>
      <Header 
        title="Daftar Menu" 
        showBack 
        rightActions={[{ icon: 'add', onPress: openAddModal }]} 
      />

      <View style={styles.searchSection}>
        <SearchBar 
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Cari menu atau kategori..."
        />
      </View>

      {isLoading ? (
        <LoadingSpinner />
      ) : filteredMenu.length === 0 ? (
        <EmptyState 
          icon="restaurant-outline" 
          title={menuList.length === 0 ? "Belum ada menu" : "Menu tidak ditemukan"} 
          subtitle={menuList.length === 0 ? "Tambahkan menu pertama Anda." : "Coba kata kunci lain."}
          actionLabel={menuList.length === 0 ? "Tambah Menu" : undefined}
          onAction={openAddModal}
        />
      ) : (
        <FlatList
          data={filteredMenu}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
        />
      )}

      {/* Add/Edit Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{isEditing ? 'Edit Menu' : 'Tambah Menu'}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <AppInput
                label="Nama Menu *"
                placeholder="Contoh: Nasi Goreng Spesial"
                value={nama}
                onChangeText={setNama}
              />

              <Text style={styles.inputLabel}>Kategori *</Text>
              <View style={styles.categoryPickerContainer}>
                {kategoriList.length === 0 ? (
                  <View style={styles.emptyCategoryContainer}>
                    <Text style={styles.emptyCategoryText}>Belum ada kategori menu.</Text>
                    <TouchableOpacity 
                      style={styles.addCategoryBtn}
                      onPress={() => {
                        setModalVisible(false);
                        router.push('/admin/kategori_menu');
                      }}
                    >
                      <Text style={styles.addCategoryBtnText}>Buat Kategori</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {kategoriList.map(cat => (
                      <TouchableOpacity
                        key={cat.id}
                        style={[
                          styles.categoryChip,
                          idKategori === cat.id && styles.categoryChipActive
                        ]}
                        onPress={() => setIdKategori(cat.id)}
                      >
                        <Text style={[
                          styles.categoryChipText,
                          idKategori === cat.id && styles.categoryChipTextActive
                        ]}>
                          {cat.nama}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}
              </View>
              
              <AppInput
                label="Harga (Rp) *"
                placeholder="Contoh: 25000"
                value={harga}
                onChangeText={setHarga}
                keyboardType="number-pad"
              />

              <AppInput
                label="Deskripsi"
                placeholder="Penjelasan singkat menu..."
                value={deskripsi}
                onChangeText={setDeskripsi}
                multiline
                numberOfLines={3}
                style={{ height: 80, textAlignVertical: 'top', paddingTop: Spacing.sm }}
              />

              <AppInput
                label="URL Gambar"
                placeholder="https://..."
                value={imageUrl}
                onChangeText={setImageUrl}
              />

              <View style={styles.availabilityRow}>
                <Text style={styles.availabilityLabel}>Tersedia (In Stock)</Text>
                <Switch
                  value={tersedia}
                  onValueChange={setTersedia}
                  trackColor={{ false: Colors.borderLight, true: Colors.successLight }}
                  thumbColor={tersedia ? Colors.success : Colors.textLight}
                />
              </View>
              
              <AppButton
                title="Simpan"
                onPress={handleSave}
                loading={isSubmitting}
                fullWidth
                style={{ marginTop: Spacing.lg, marginBottom: Spacing.xxl }}
              />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        visible={confirmVisible}
        title="Hapus Menu"
        message={`Apakah Anda yakin ingin menghapus "${itemToDelete?.nama}"?`}
        confirmLabel="Hapus"
        variant="danger"
        onConfirm={confirmDelete}
        onCancel={() => setConfirmVisible(false)}
      />

      {/* Floating Action Button */}
      <TouchableOpacity 
        style={styles.fab} 
        onPress={openAddModal}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={28} color={Colors.textWhite} />
      </TouchableOpacity>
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
    ...Shadows.sm,
    zIndex: 10,
  },
  listContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.screen,
  },
  card: {
    marginBottom: Spacing.base,
    overflow: 'hidden',
  },
  cardContent: {
    flexDirection: 'row',
  },
  menuImage: {
    width: 100,
    height: '100%',
    resizeMode: 'cover',
  },
  imagePlaceholder: {
    width: 100,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuInfo: {
    flex: 1,
    padding: Spacing.base,
  },
  menuHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  menuName: {
    flex: 1,
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginRight: Spacing.sm,
  },
  badge: {
    height: 20,
    paddingHorizontal: 6,
  },
  menuCategory: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  menuPrice: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semiBold,
    color: Colors.primary,
    marginTop: Spacing.xs,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    paddingTop: Spacing.sm,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  switchLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginRight: 4,
  },
  actionBtn: {
    padding: Spacing.xs,
    marginLeft: Spacing.xs,
    backgroundColor: Colors.surfaceAlt,
    borderRadius: BorderRadius.sm,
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
    maxHeight: '90%',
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
  inputLabel: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  categoryPickerContainer: {
    marginBottom: Spacing.base,
  },
  categoryChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceAlt,
    marginRight: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  categoryChipActive: {
    backgroundColor: Colors.primarySurface,
    borderColor: Colors.primary,
  },
  categoryChipText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  categoryChipTextActive: {
    color: Colors.primary,
    fontWeight: Typography.fontWeight.semiBold,
  },
  availabilityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.surfaceAlt,
    padding: Spacing.md,
    borderRadius: BorderRadius.base,
    marginTop: Spacing.sm,
  },
  availabilityLabel: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
  },
  emptyCategoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.sm,
    backgroundColor: Colors.surfaceAlt,
    borderRadius: BorderRadius.base,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  emptyCategoryText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  addCategoryBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  addCategoryBtnText: {
    color: Colors.textWhite,
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
  },
  fab: {
    position: 'absolute',
    right: Spacing.lg,
    bottom: Spacing.lg,
    backgroundColor: Colors.primary,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.lg,
  },
});
