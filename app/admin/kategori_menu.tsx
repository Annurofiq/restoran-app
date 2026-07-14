// app/admin/kategori_menu.tsx
// [Person B] Menu Categories Management
// ============================================================
// CRUD untuk Kategori Menu (Makanan, Minuman, Dessert, dll)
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
import { db } from '../../config/firebase';
import Header from '../../components/Header';
import { AppButton, AppInput, AppCard, ConfirmDialog, EmptyState, LoadingSpinner } from '../../components/UI';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../constants/theme';

export interface Kategori {
  id: string;
  nama: string;
  urutan: number;
}

export default function KategoriMenuScreen() {
  const [kategoriList, setKategoriList] = useState<Kategori[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState('');
  
  // Form State
  const [nama, setNama] = useState('');
  const [urutan, setUrutan] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete Confirm State
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<Kategori | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'kategori_menu'), orderBy('urutan', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Kategori[];
      setKategoriList(data);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching kategori:", error);
      setIsLoading(false);
      Alert.alert('Error', 'Gagal memuat data kategori.');
    });

    return () => unsubscribe();
  }, []);

  const openAddModal = () => {
    setIsEditing(false);
    setNama('');
    // Default urutan is next multiple of 10 for easy insertion
    setUrutan(kategoriList.length > 0 ? String((kategoriList.length + 1) * 10) : '10');
    setModalVisible(true);
  };

  const openEditModal = (item: Kategori) => {
    setIsEditing(true);
    setCurrentId(item.id);
    setNama(item.nama);
    setUrutan(String(item.urutan));
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!nama.trim() || !urutan.trim()) {
      Alert.alert('Validasi', 'Nama dan urutan wajib diisi.');
      return;
    }

    const urutanNum = parseInt(urutan, 10);
    if (isNaN(urutanNum)) {
      Alert.alert('Validasi', 'Urutan harus berupa angka yang valid.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEditing) {
        await updateDoc(doc(db, 'kategori_menu', currentId), {
          nama: nama.trim(),
          urutan: urutanNum,
          updatedAt: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, 'kategori_menu'), {
          nama: nama.trim(),
          urutan: urutanNum,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      setModalVisible(false);
    } catch (error) {
      console.error("Error saving kategori:", error);
      Alert.alert('Error', 'Gagal menyimpan kategori.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteClick = (item: Kategori) => {
    setItemToDelete(item);
    setConfirmVisible(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    
    setConfirmVisible(false);
    try {
      await deleteDoc(doc(db, 'kategori_menu', itemToDelete.id));
    } catch (error) {
      console.error("Error deleting kategori:", error);
      Alert.alert('Error', 'Gagal menghapus kategori.');
    } finally {
      setItemToDelete(null);
    }
  };

  const renderItem = ({ item }: { item: Kategori }) => (
    <AppCard style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardInfo}>
          <Text style={styles.kategoriName}>{item.nama}</Text>
          <Text style={styles.kategoriOrder}>Urutan: {item.urutan}</Text>
        </View>
        <View style={styles.cardActions}>
          <TouchableOpacity onPress={() => openEditModal(item)} style={styles.actionBtn}>
            <Ionicons name="create-outline" size={20} color={Colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => handleDeleteClick(item)} style={styles.actionBtn}>
            <Ionicons name="trash-outline" size={20} color={Colors.error} />
          </TouchableOpacity>
        </View>
      </View>
    </AppCard>
  );

  return (
    <View style={styles.container}>
      <Header 
        title="Kategori Menu" 
        showBack 
        rightActions={[{ icon: 'add', onPress: openAddModal }]} 
      />

      {isLoading ? (
        <LoadingSpinner />
      ) : kategoriList.length === 0 ? (
        <EmptyState 
          icon="layers-outline" 
          title="Belum ada kategori" 
          subtitle="Tambahkan kategori menu pertama Anda." 
          actionLabel="Tambah Kategori"
          onAction={openAddModal}
        />
      ) : (
        <FlatList
          data={kategoriList}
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
              <Text style={styles.modalTitle}>{isEditing ? 'Edit Kategori' : 'Tambah Kategori'}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>
            
            <AppInput
              label="Nama Kategori"
              placeholder="Contoh: Makanan Utama"
              value={nama}
              onChangeText={setNama}
            />
            
            <AppInput
              label="Urutan (Order)"
              placeholder="Contoh: 10"
              value={urutan}
              onChangeText={setUrutan}
              keyboardType="number-pad"
            />
            
            <AppButton
              title="Simpan"
              onPress={handleSave}
              loading={isSubmitting}
              fullWidth
              style={{ marginTop: Spacing.md }}
            />
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        visible={confirmVisible}
        title="Hapus Kategori"
        message={`Apakah Anda yakin ingin menghapus kategori "${itemToDelete?.nama}"?`}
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
  listContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxxl,
  },
  card: {
    marginBottom: Spacing.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardInfo: {
    flex: 1,
  },
  kategoriName: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  kategoriOrder: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  cardActions: {
    flexDirection: 'row',
  },
  actionBtn: {
    padding: Spacing.sm,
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
