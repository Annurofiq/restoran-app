// app/admin/meja.tsx
// [Person B] Table Mapping Management
// ============================================================
// CRUD untuk Meja Dine-in & Skema QR Code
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
import { AppButton, AppInput, AppCard, ConfirmDialog, EmptyState, LoadingSpinner, Badge } from '../../components/UI';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../constants/theme';

export type TableStatus = 'available' | 'occupied' | 'reserved';

export interface Meja {
  id: string;
  nomor: string;
  kapasitas: number;
  status: TableStatus;
  qrUrl: string;
}

export default function MejaScreen() {
  const [mejaList, setMejaList] = useState<Meja[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState('');
  
  // Form State
  const [nomor, setNomor] = useState('');
  const [kapasitas, setKapasitas] = useState('4');
  const [status, setStatus] = useState<TableStatus>('available');
  const [qrUrl, setQrUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete Confirm State
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<Meja | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'meja'), orderBy('nomor', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Meja[];
      setMejaList(data);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching meja:", error);
      setIsLoading(false);
      Alert.alert('Error', 'Gagal memuat data meja.');
    });

    return () => unsubscribe();
  }, []);

  const openAddModal = () => {
    setIsEditing(false);
    setNomor('');
    setKapasitas('4');
    setStatus('available');
    setQrUrl('');
    setModalVisible(true);
  };

  const openEditModal = (item: Meja) => {
    setIsEditing(true);
    setCurrentId(item.id);
    setNomor(item.nomor);
    setKapasitas(String(item.kapasitas));
    setStatus(item.status || 'available');
    setQrUrl(item.qrUrl || '');
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!nomor.trim() || !kapasitas.trim()) {
      Alert.alert('Validasi', 'Nomor meja dan kapasitas wajib diisi.');
      return;
    }

    const kapNum = parseInt(kapasitas, 10);
    if (isNaN(kapNum) || kapNum <= 0) {
      Alert.alert('Validasi', 'Kapasitas harus berupa angka positif.');
      return;
    }

    setIsSubmitting(true);
    try {
      const data = {
        nomor: nomor.trim(),
        kapasitas: kapNum,
        status,
        qrUrl: qrUrl.trim(),
        updatedAt: serverTimestamp(),
      };

      if (isEditing) {
        await updateDoc(doc(db, 'meja', currentId), data);
      } else {
        await addDoc(collection(db, 'meja'), {
          ...data,
          createdAt: serverTimestamp(),
        });
      }
      setModalVisible(false);
    } catch (error) {
      console.error("Error saving meja:", error);
      Alert.alert('Error', 'Gagal menyimpan data meja.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteClick = (item: Meja) => {
    setItemToDelete(item);
    setConfirmVisible(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    
    setConfirmVisible(false);
    try {
      await deleteDoc(doc(db, 'meja', itemToDelete.id));
    } catch (error) {
      console.error("Error deleting meja:", error);
      Alert.alert('Error', 'Gagal menghapus meja.');
    } finally {
      setItemToDelete(null);
    }
  };

  const getStatusBadge = (tableStatus: TableStatus) => {
    switch (tableStatus) {
      case 'available': return <Badge label="Tersedia" variant="success" />;
      case 'occupied': return <Badge label="Terisi" variant="error" />;
      case 'reserved': return <Badge label="Dipesan" variant="warning" />;
      default: return <Badge label="Tersedia" variant="success" />;
    }
  };

  const renderItem = ({ item }: { item: Meja }) => (
    <AppCard style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.tableNumberBox}>
          <Text style={styles.tableNumber}>{item.nomor}</Text>
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.tableCapacity}>Kapasitas: {item.kapasitas} Orang</Text>
          <View style={{ marginTop: 4 }}>
            {getStatusBadge(item.status)}
          </View>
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
      {item.qrUrl ? (
        <View style={styles.qrRow}>
          <Ionicons name="qr-code" size={16} color={Colors.textSecondary} />
          <Text style={styles.qrText} numberOfLines={1}>{item.qrUrl}</Text>
        </View>
      ) : null}
    </AppCard>
  );

  return (
    <View style={styles.container}>
      <Header 
        title="Manajemen Meja" 
        showBack 
        rightActions={[{ icon: 'add', onPress: openAddModal }]} 
      />

      {isLoading ? (
        <LoadingSpinner />
      ) : mejaList.length === 0 ? (
        <EmptyState 
          icon="cafe-outline" 
          title="Belum ada data meja" 
          subtitle="Tambahkan meja pertama Anda." 
          actionLabel="Tambah Meja"
          onAction={openAddModal}
        />
      ) : (
        <FlatList
          data={mejaList}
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
              <Text style={styles.modalTitle}>{isEditing ? 'Edit Meja' : 'Tambah Meja'}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>
            
            <AppInput
              label="Nomor / Nama Meja"
              placeholder="Contoh: A1, VIP 2"
              value={nomor}
              onChangeText={setNomor}
            />
            
            <AppInput
              label="Kapasitas (Orang)"
              placeholder="Contoh: 4"
              value={kapasitas}
              onChangeText={setKapasitas}
              keyboardType="number-pad"
            />

            <AppInput
              label="Data QR Code / URL (Opsional)"
              placeholder="https://..."
              value={qrUrl}
              onChangeText={setQrUrl}
            />

            <Text style={styles.inputLabel}>Status Saat Ini</Text>
            <View style={styles.statusGroup}>
              <TouchableOpacity
                style={[styles.statusOption, status === 'available' && styles.statusOptionActive]}
                onPress={() => setStatus('available')}
              >
                <Text style={[styles.statusText, status === 'available' && styles.statusTextActive]}>Tersedia</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.statusOption, status === 'occupied' && styles.statusOptionActive]}
                onPress={() => setStatus('occupied')}
              >
                <Text style={[styles.statusText, status === 'occupied' && styles.statusTextActive]}>Terisi</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.statusOption, status === 'reserved' && styles.statusOptionActive]}
                onPress={() => setStatus('reserved')}
              >
                <Text style={[styles.statusText, status === 'reserved' && styles.statusTextActive]}>Dipesan</Text>
              </TouchableOpacity>
            </View>
            
            <AppButton
              title="Simpan"
              onPress={handleSave}
              loading={isSubmitting}
              fullWidth
              style={{ marginTop: Spacing.xl, marginBottom: Spacing.xl }}
            />
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        visible={confirmVisible}
        title="Hapus Meja"
        message={`Apakah Anda yakin ingin menghapus meja "${itemToDelete?.nomor}"?`}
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
  tableNumberBox: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.primaryLight,
  },
  tableNumber: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primaryDark,
  },
  cardInfo: {
    flex: 1,
  },
  tableCapacity: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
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
  qrRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  qrText: {
    marginLeft: Spacing.xs,
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    flex: 1,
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
  inputLabel: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  statusGroup: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  statusOption: {
    flex: 1,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    borderRadius: BorderRadius.base,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    backgroundColor: Colors.surfaceAlt,
  },
  statusOptionActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primarySurface,
  },
  statusText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    fontWeight: Typography.fontWeight.medium,
  },
  statusTextActive: {
    color: Colors.primary,
    fontWeight: Typography.fontWeight.bold,
  },
});
