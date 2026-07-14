// config/firebase.ts
// [Person A] Firebase Initialization & Auth Config
// ============================================================
// Firebase Core App SDK Initialize & Firebase Auth integration
// with Roles: Admin, Cashier, Kitchen
// ============================================================

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';

// ⚠️ PENTING: Ganti dengan Firebase config dari project kamu
// Buka Firebase Console → Project Settings → Your Apps → Config
const firebaseConfig = {
  apiKey: "AIzaSyAyDNrFIDeJahZTdxR6uLMitvLcovBTO6Q",
  authDomain: "rumah-makan-pos.firebaseapp.com",
  projectId: "rumah-makan-pos",
  storageBucket: "rumah-makan-pos.firebasestorage.app",
  messagingSenderId: "1067763577343",
  appId: "1:1067763577343:web:26a851770d8593cf72f7ca",
  measurementId: "G-WLG45QT7L3"
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Firebase Auth
export const auth = getAuth(app);

// Initialize Firestore
export const db = getFirestore(app);

// Role Types for the application
export type UserRole = 'admin' | 'kasir' | 'kitchen';

// User profile interface stored in Firestore 'users' collection
export interface UserProfile {
  uid: string;
  email: string;
  nama: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

// Role-based route mapping
export const ROLE_ROUTES: Record<UserRole, string> = {
  admin: '/admin/dashboard',
  kasir: '/kasir/dashboard',
  kitchen: '/kitchen/dashboard',
};

// Role display labels (Bahasa Indonesia)
export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Administrator',
  kasir: 'Kasir',
  kitchen: 'Dapur',
};

export default app;
