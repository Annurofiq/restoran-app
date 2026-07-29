// app/kasir/_layout.tsx
// [Person C] Cashier Layout & Cart Context
// ============================================================
// Layout wrapper untuk Kasir beserta Global State untuk Cart.
// ============================================================

import React, { createContext, useState, useContext } from 'react';
import { View, StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import BottomNav from '../../components/BottomNav';
import { Colors } from '../../constants/theme';
import { OrderItem } from '../admin/pesanan';

// --- Cart Context Definition ---
interface CartContextData {
  cartItems: OrderItem[];
  addToCart: (item: any, qty: number, note?: string) => void;
  removeFromCart: (index: number) => void;
  clearCart: () => void;
  updateQty: (index: number, newQty: number) => void;
  totalAmount: number;
}

const CartContext = createContext<CartContextData>({
  cartItems: [],
  addToCart: () => {},
  removeFromCart: () => {},
  clearCart: () => {},
  updateQty: () => {},
  totalAmount: 0,
});

export const useCart = () => useContext(CartContext);

export default function KasirLayout() {
  const [cartItems, setCartItems] = useState<OrderItem[]>([]);

  const addToCart = (item: any, qty: number, note?: string) => {
    // Cek apakah item yang sama (tanpa notes beda) sudah ada
    const existingIndex = cartItems.findIndex(ci => ci.id === item.id && ci.catatan === note);
    if (existingIndex >= 0) {
      const newItems = [...cartItems];
      newItems[existingIndex].qty += qty;
      setCartItems(newItems);
    } else {
      setCartItems([...cartItems, {
        id: item.id,
        nama: item.nama,
        harga: item.harga,
        qty: qty,
        catatan: note
      }]);
    }
  };

  const removeFromCart = (index: number) => {
    const newItems = [...cartItems];
    newItems.splice(index, 1);
    setCartItems(newItems);
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const updateQty = (index: number, newQty: number) => {
    if (newQty <= 0) {
      removeFromCart(index);
      return;
    }
    const newItems = [...cartItems];
    newItems[index].qty = newQty;
    setCartItems(newItems);
  };

  const totalAmount = cartItems.reduce((sum, item) => sum + (item.harga * item.qty), 0);

  return (
    <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, clearCart, updateQty, totalAmount }}>
      <View style={styles.container}>
        <View style={styles.content}>
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Colors.background } }} />
        </View>
        <BottomNav role="kasir" />
      </View>
    </CartContext.Provider>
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
