// [Person B] Global Operational Parameter Settings
// ============================================================
// Form untuk mengatur parameter operasional toko, pajak,
// dan meta-data struk.
// ============================================================

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Keyboard,
} from 'react-native';
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { Ionicons } from '@expo/vector-icons';
import { db } from '../../config/firebase';
import Header from '../../components/Header';
import { AppButton, AppInput, AppCard, LoadingSpinner } from '../../components/UI';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/theme';

export interface Pengaturan {
  namaToko: string;
  alamatToko: string;
  jamOperasional: string;
  pajak: number;
  serviceCharge: number;
  pesanStruk: string;
}

const GLOBAL_SETTINGS_ID = 'global_settings';

export default function PengaturanScreen() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Form State
  const [namaToko, setNamaToko] = useState('');
  const [alamatToko, setAlamatToko] = useState('');
  const [jamOperasional, setJamOperasional] = useState('');
  const [pajak, setPajak] = useState('11');
  const [serviceCharge, setServiceCharge] = useState('5');
  const [pesanStruk, setPesanStruk] = useState('Terima kasih atas kunjungannya!');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const docRef = doc(db, 'pengaturan', GLOBAL_SETTINGS_ID);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data() as Pengaturan;
        setNamaToko(data.namaToko || '');
        setAlamatToko(data.alamatToko || '');
        setJamOperasional(data.jamOperasional || '');
        setPajak(String(data.pajak || 0));
        setServiceCharge(String(data.serviceCharge || 0));
        setPesanStruk(data.pesanStruk || '');
      }
    } catch (error) {
      console.error("Error fetching pengaturan:", error);
      Alert.alert('Error', 'Gagal memuat pengaturan toko.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    Keyboard.dismiss(); // Menutup keyboard saat tombol simpan ditekan

    if (!namaToko.trim() || !alamatToko.trim()) {
      Alert.alert('Validasi', 'Nama dan Alamat Toko wajib diisi.');
      return;
    }

    // Mengganti koma menjadi titik agar parseFloat bisa membaca desimal dengan benar
    const safePajak = pajak.replace(',', '.');
    const safeSC = serviceCharge.replace(',', '.');

    const pajakNum = parseFloat(safePajak);
    const scNum = parseFloat(safeSC);

    if (isNaN(pajakNum) || isNaN(scNum) || pajakNum < 0 || scNum < 0) {
      Alert.alert('Validasi', 'Pajak dan Service Charge harus berupa angka positif yang valid.');
      return;
    }

    setIsSaving(true);
    try {
      const docRef = doc(db, 'pengaturan', GLOBAL_SETTINGS_ID);
      await setDoc(docRef, {
        namaToko: namaToko.trim(),
        alamatToko: alamatToko.trim(),
        jamOperasional: jamOperasional.trim(),
        pajak: pajakNum,
        serviceCharge: scNum,
        pesanStruk: pesanStruk.trim(),
        updatedAt: serverTimestamp(),
      }, { merge: true });

      Alert.alert('Sukses', 'Pengaturan berhasil disimpan.');
    } catch (error) {
      console.error("Error saving pengaturan:", error);
      Alert.alert('Error', 'Gagal menyimpan pengaturan.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <View style={styles.container}>
      <Header title="Pengaturan Toko" showBack />

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* Bagian Profil Toko */}
          <AppCard style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Ionicons name="storefront-outline" size={24} color={Colors.primary} />
              <Text style={styles.sectionTitle}>Profil Toko</Text>
            </View>
            
            <AppInput
              label="Nama Toko *"
              placeholder="Contoh: Rumah Makan Nusantara"
              value={namaToko}
              onChangeText={setNamaToko}
            />
            
            <AppInput
              label="Alamat Lengkap *"
              placeholder="Jalan, Kota, Provinsi..."
              value={alamatToko}
              onChangeText={setAlamatToko}
              multiline
              numberOfLines={2}
              style={{ height: 60, textAlignVertical: 'top', paddingTop: Spacing.sm }}
            />
            
            <AppInput
              label="Jam Operasional"
              placeholder="Contoh: 08:00 - 22:00"
              value={jamOperasional}
              onChangeText={setJamOperasional}
            />
          </AppCard>

          {/* Bagian Pajak & Biaya */}
          <AppCard style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Ionicons name="calculator-outline" size={24} color={Colors.primary} />
              <Text style={styles.sectionTitle}>Pajak & Biaya Layanan</Text>
            </View>
            
            <View style={styles.rowInputs}>
              <View style={styles.halfInput}>
                <AppInput
                  label="Pajak (%)"
                  placeholder="Contoh: 11"
                  value={pajak}
                  onChangeText={setPajak}
                  keyboardType="decimal-pad" // Menggunakan decimal-pad agar koma/titik muncul
                />
              </View>
              <View style={styles.halfInput}>
                <AppInput
                  label="Service Charge (%)"
                  placeholder="Contoh: 5"
                  value={serviceCharge}
                  onChangeText={setServiceCharge}
                  keyboardType="decimal-pad" // Menggunakan decimal-pad agar koma/titik muncul
                />
              </View>
            </View>
            <Text style={styles.helperText}>* Persentase ini akan diterapkan secara otomatis pada saat checkout pembayaran.</Text>
          </AppCard>

          {/* Bagian Pengaturan Struk */}
          <AppCard style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Ionicons name="receipt-outline" size={24} color={Colors.primary} />
              <Text style={styles.sectionTitle}>Pengaturan Struk (Receipt)</Text>
            </View>
            
            <AppInput
              label="Pesan Footer Struk"
              placeholder="Ucapan terima kasih atau info lainnya..."
              value={pesanStruk}
              onChangeText={setPesanStruk}
              multiline
              numberOfLines={3}
              style={{ height: 80, textAlignVertical: 'top', paddingTop: Spacing.sm }}
            />
          </AppCard>

          <AppButton
            title="Simpan Pengaturan"
            onPress={handleSave}
            loading={isSaving}
            icon="save-outline"
            fullWidth
            style={styles.saveButton}
          />
          
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxxl,
  },
  sectionCard: {
    marginBottom: Spacing.base,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    paddingBottom: Spacing.sm,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginLeft: Spacing.sm,
  },
  rowInputs: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInput: {
    flex: 0.48,
  },
  helperText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    fontStyle: 'italic',
    marginTop: -Spacing.xs,
    marginBottom: Spacing.sm,
  },
  saveButton: {
    marginTop: Spacing.sm,
    marginBottom: Spacing.xl,
  },
});