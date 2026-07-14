// app/admin/pelanggan.tsx
// [Person B] Customer Loyalty Profiles
// ============================================================
// CRUD untuk Data Pelanggan dan Poin Loyalitas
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
import { AppButton, AppInput, AppCard, ConfirmDialog, EmptyState, LoadingSpinner, SearchBar } from '../../components/UI';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../constants/theme';

export interface Pelanggan {
  id: string;
  nama: string;
  noHp: string;
  email: string;
  poin: number;
}

export default function PelangganScreen() {
  const [pelangganList, setPelangganList] = useState<Pelanggan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState('');
  
  // Form State
  const [nama, setNama] = useState('');
  const [noHp, setNoHp] = useState('');
  const [email, setEmail] = useState('');
  const [poin, setPoin] = useState('0');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete Confirm State
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<Pelanggan | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'pelanggan'), orderBy('nama', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Pelanggan[];
      setPelangganList(data);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching pelanggan:", error);
      setIsLoading(false);
      Alert.alert('Error', 'Gagal memuat data pelanggan.');
    });

    return () => unsubscribe();
  }, []);

  const filteredPelanggan = pelangganList.filter(item => 
    item.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.noHp.includes(searchQuery)
  );

  const openAddModal = () => {
    setIsEditing(false);
    setNama('');
    setNoHp('');
    setEmail('');
    setPoin('0');
    setModalVisible(true);
  };

  const openEditModal = (item: Pelanggan) => {
    setIsEditing(true);
    setCurrentId(item.id);
    setNama(item.nama);
    setNoHp(item.noHp || '');
    setEmail(item.email || '');
    setPoin(String(item.poin || 0));
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!nama.trim() || !noHp.trim()) {
      Alert.alert('Validasi', 'Nama dan Nomor HP wajib diisi.');
      return;
    }

    const poinNum = parseInt(poin, 10) || 0;

    setIsSubmitting(true);
    try {
      const data = {
        nama: nama.trim(),
        noHp: noHp.trim(),
        email: email.trim(),
        poin: poinNum,
        updatedAt: serverTimestamp(),
      };

      if (isEditing) {
        await updateDoc(doc(db, 'pelanggan', currentId), data);
      } else {
        await addDoc(collection(db, 'pelanggan'), {
          ...data,
          createdAt: serverTimestamp(),
        });
      }
      setModalVisible(false);
    } catch (error) {
      console.error("Error saving pelanggan:", error);
      Alert.alert('Error', 'Gagal menyimpan data pelanggan.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteClick = (item: Pelanggan) => {
    setItemToDelete(item);
    setConfirmVisible(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    
    setConfirmVisible(false);
    try {
      await deleteDoc(doc(db, 'pelanggan', itemToDelete.id));
    } catch (error) {
      console.error("Error deleting pelanggan:", error);
      Alert.alert('Error', 'Gagal menghapus data pelanggan.');
    } finally {
      setItemToDelete(null);
    }
  };

  const renderItem = ({ item }: { item: Pelanggan }) => (
    <AppCard style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.avatarBox}>
          <Text style={styles.avatarText}>{item.nama.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.nama}>{item.nama}</Text>
          <View style={styles.contactRow}>
            <Ionicons name="call-outline" size={14} color={Colors.textSecondary} />
            <Text style={styles.contactText}>{item.noHp}</Text>
          </View>
          {item.email ? (
            <View style={styles.contactRow}>
              <Ionicons name="mail-outline" size={14} color={Colors.textSecondary} />
              <Text style={styles.contactText}>{item.email}</Text>
            </View>
          ) : null}
        </View>
        <View style={styles.poinBox}>
          <Text style={styles.poinValue}>{item.poin}</Text>
          <Text style={styles.poinLabel}>Poin</Text>
        </View>
      </View>
      <View style={styles.cardActions}>
        <TouchableOpacity onPress={() => openEditModal(item)} style={styles.actionBtn}>
          <Ionicons name="create-outline" size={20} color={Colors.primary} />
          <Text style={styles.actionText}>Edit</Text>
        </TouchableOpacity>
        <View style={styles.divider} />
        <TouchableOpacity onPress={() => handleDeleteClick(item)} style={styles.actionBtn}>
          <Ionicons name="trash-outline" size={20} color={Colors.error} />
          <Text style={[styles.actionText, { color: Colors.error }]}>Hapus</Text>
        </TouchableOpacity>
      </View>
    </AppCard>
  );

  return (
    <View style={styles.container}>
      <Header 
        title="Data Pelanggan" 
        showBack 
        rightActions={[{ icon: 'person-add', onPress: openAddModal }]} 
      />

      <View style={styles.searchSection}>
        <SearchBar 
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Cari nama atau nomor HP..."
        />
      </View>

      {isLoading ? (
        <LoadingSpinner />
      ) : filteredPelanggan.length === 0 ? (
        <EmptyState 
          icon="people-outline" 
          title={pelangganList.length === 0 ? "Belum ada pelanggan" : "Pelanggan tidak ditemukan"} 
          subtitle={pelangganList.length === 0 ? "Tambahkan data pelanggan loyal Anda." : "Coba kata kunci lain."}
          actionLabel={pelangganList.length === 0 ? "Tambah Pelanggan" : undefined}
          onAction={openAddModal}
        />
      ) : (
        <FlatList
          data={filteredPelanggan}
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
              <Text style={styles.modalTitle}>{isEditing ? 'Edit Pelanggan' : 'Tambah Pelanggan'}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <AppInput
                label="Nama Lengkap *"
                placeholder="Contoh: Budi Santoso"
                value={nama}
                onChangeText={setNama}
                autoCapitalize="words"
              />
              
              <AppInput
                label="Nomor Handphone *"
                placeholder="Contoh: 08123456789"
                value={noHp}
                onChangeText={setNoHp}
                keyboardType="phone-pad"
              />

              <AppInput
                label="Email (Opsional)"
                placeholder="Contoh: budi@email.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <AppInput
                label="Poin Loyalitas"
                placeholder="0"
                value={poin}
                onChangeText={setPoin}
                keyboardType="number-pad"
              />
              
              <AppButton
                title="Simpan"
                onPress={handleSave}
                loading={isSubmitting}
                fullWidth
                style={{ marginTop: Spacing.xl, marginBottom: Spacing.xl }}
              />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        visible={confirmVisible}
        title="Hapus Pelanggan"
        message={`Apakah Anda yakin ingin menghapus data pelanggan "${itemToDelete?.nama}"?`}
        confirmLabel="Hapus"
        variant="danger"
        onConfirm={confirmDelete}
        onCancel={() => setConfirmVisible(false)}
      />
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
    paddingBottom: Spacing.xxxl,
  },
  card: {
    marginBottom: Spacing.sm,
    padding: 0, // Override default AppCard padding
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
  },
  avatarBox: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.base,
  },
  avatarText: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textWhite,
  },
  cardInfo: {
    flex: 1,
  },
  nama: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  contactText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginLeft: 6,
  },
  poinBox: {
    alignItems: 'center',
    backgroundColor: Colors.surfaceAlt,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.base,
  },
  poinValue: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.accent,
  },
  poinLabel: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
  },
  cardActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
  },
  actionText: {
    marginLeft: Spacing.xs,
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.primary,
  },
  divider: {
    width: 1,
    backgroundColor: Colors.borderLight,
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
    maxHeight: '85%',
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
});
