// app/admin/pembayaran.tsx
// [Person C] Financial Settlements
// ============================================================
// Rekapitulasi pembayaran masuk berdasarkan metode pembayaran.
// ============================================================

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import {
  collection,
  onSnapshot,
  query,
  where,
  Timestamp,
} from 'firebase/firestore';
import { Ionicons } from '@expo/vector-icons';
import { db } from '../../config/firebase';
import Header from '../../components/Header';
import { AppCard, LoadingSpinner, Divider } from '../../components/UI';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../constants/theme';
import { Pesanan } from './pesanan';

export default function AdminPembayaranScreen() {
  const [isLoading, setIsLoading] = useState(true);
  const [settlements, setSettlements] = useState({
    total: 0,
    cash: 0,
    transfer: 0,
    ewallet: 0,
    pajakTerkumpul: 0,
    serviceChargeTerkumpul: 0,
    jumlahTransaksi: 0,
  });

  useEffect(() => {
    // Ambil pesanan hari ini yang statusnya completed/paid
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const q = query(
      collection(db, 'pesanan'),
      where('createdAt', '>=', Timestamp.fromDate(today)),
      where('status', 'in', ['completed', 'paid'])
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      let total = 0;
      let cash = 0;
      let transfer = 0;
      let ewallet = 0;
      let pajak = 0;
      let sc = 0;
      let count = 0;

      snapshot.forEach((doc) => {
        const data = doc.data() as Pesanan;
        total += data.totalAmount || 0;
        pajak += data.pajak || 0;
        sc += data.serviceCharge || 0;
        count += 1;

        const method = (data.paymentMethod || '').toLowerCase();
        if (method.includes('cash') || method.includes('tunai')) {
          cash += data.totalAmount || 0;
        } else if (method.includes('transfer') || method.includes('bank')) {
          transfer += data.totalAmount || 0;
        } else {
          // Asumsikan sisa adalah e-wallet (qris, gopay, dll)
          ewallet += data.totalAmount || 0;
        }
      });

      setSettlements({
        total,
        cash,
        transfer,
        ewallet,
        pajakTerkumpul: pajak,
        serviceChargeTerkumpul: sc,
        jumlahTransaksi: count,
      });
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching settlements:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const formatRupiah = (angka: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(angka);
  };

  const PaymentMethodCard = ({ title, amount, icon, color }: any) => (
    <AppCard style={styles.methodCard}>
      <View style={[styles.methodIconBox, { backgroundColor: color + '20' }]}>
        <Ionicons name={icon} size={28} color={color} />
      </View>
      <View style={styles.methodInfo}>
        <Text style={styles.methodTitle}>{title}</Text>
        <Text style={styles.methodAmount}>{formatRupiah(amount)}</Text>
      </View>
    </AppCard>
  );

  return (
    <View style={styles.container}>
      <Header title="Rekap Pembayaran (Hari Ini)" showBack />

      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          <AppCard style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Total Penerimaan Kotor</Text>
            <Text style={styles.summaryTotal}>{formatRupiah(settlements.total)}</Text>
            <Text style={styles.summaryCount}>Dari {settlements.jumlahTransaksi} Transaksi Lunas</Text>
          </AppCard>

          <Text style={styles.sectionTitle}>Berdasarkan Metode</Text>
          
          <PaymentMethodCard 
            title="Tunai (Cash)" 
            amount={settlements.cash} 
            icon="cash-outline" 
            color={Colors.success} 
          />
          <PaymentMethodCard 
            title="Transfer Bank" 
            amount={settlements.transfer} 
            icon="card-outline" 
            color={Colors.info} 
          />
          <PaymentMethodCard 
            title="E-Wallet / QRIS" 
            amount={settlements.ewallet} 
            icon="qr-code-outline" 
            color={Colors.warning} 
          />

          <Text style={[styles.sectionTitle, { marginTop: Spacing.xl }]}>Kewajiban & Pajak</Text>
          <AppCard style={styles.taxCard}>
            <View style={styles.taxRow}>
              <Text style={styles.taxLabel}>Pajak Restoran (PB1)</Text>
              <Text style={styles.taxValue}>{formatRupiah(settlements.pajakTerkumpul)}</Text>
            </View>
            <Divider style={{ marginVertical: Spacing.sm }} />
            <View style={styles.taxRow}>
              <Text style={styles.taxLabel}>Service Charge</Text>
              <Text style={styles.taxValue}>{formatRupiah(settlements.serviceChargeTerkumpul)}</Text>
            </View>
            <View style={styles.taxAlert}>
              <Ionicons name="information-circle-outline" size={16} color={Colors.info} />
              <Text style={styles.taxAlertText}>
                Dana ini telah termasuk dalam Total Penerimaan Kotor di atas.
              </Text>
            </View>
          </AppCard>

        </ScrollView>
      )}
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
  summaryCard: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    marginBottom: Spacing.xl,
    backgroundColor: Colors.primarySurface,
    borderColor: Colors.primaryLight,
    borderWidth: 1,
  },
  summaryLabel: {
    fontSize: Typography.fontSize.md,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  summaryTotal: {
    fontSize: Typography.fontSize.xxxl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary,
  },
  summaryCount: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  methodIconBox: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.base,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  methodInfo: {
    flex: 1,
  },
  methodTitle: {
    fontSize: Typography.fontSize.md,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  methodAmount: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  taxCard: {
    padding: Spacing.lg,
  },
  taxRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  taxLabel: {
    fontSize: Typography.fontSize.md,
    color: Colors.textPrimary,
  },
  taxValue: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.error, // Red to indicate it's an obligation
  },
  taxAlert: {
    flexDirection: 'row',
    backgroundColor: Colors.infoLight,
    padding: Spacing.sm,
    borderRadius: BorderRadius.sm,
    marginTop: Spacing.md,
    alignItems: 'flex-start',
  },
  taxAlertText: {
    flex: 1,
    fontSize: Typography.fontSize.xs,
    color: Colors.info,
    marginLeft: Spacing.xs,
    lineHeight: 18,
  },
});
