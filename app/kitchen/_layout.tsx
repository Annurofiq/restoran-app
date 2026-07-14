// app/kitchen/_layout.tsx
// [Person C] Kitchen Layout
// ============================================================
// Layout wrapper untuk modul Dapur (KDS).
// ============================================================

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import BottomNav from '../../components/BottomNav';
import { Colors } from '../../constants/theme';

export default function KitchenLayout() {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Colors.background } }} />
      </View>
      <BottomNav role="kitchen" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
  },
});
