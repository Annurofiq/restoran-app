// app/_layout.tsx
// [Person A] Root Layout, Theme Provider & Role Guard
// ============================================================
// Main root navigator using Expo Router.
// Handles auth state listening and role-based route guarding.
// ============================================================

import React, { useEffect, useState, createContext, useContext } from 'react';
import { Stack } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, UserRole, UserProfile } from '../config/firebase';
import { Colors } from '../constants/theme';
import { LoadingSpinner } from '../components/UI';

// ── Auth Context ─────────────────────────────────────
interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  role: UserRole | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  userProfile: null,
  role: null,
  isLoading: true,
  isAuthenticated: false,
});

export const useAuth = () => useContext(AuthContext);

// ── Root Layout Component ────────────────────────────
export default function RootLayout() {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);

      if (firebaseUser) {
        try {
          // Fetch user profile from Firestore
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            const profile = userDoc.data() as UserProfile;
            setUserProfile(profile);
            setRole(profile.role);
          } else {
            // User exists in Auth but no profile in Firestore
            setUserProfile(null);
            setRole(null);
          }
        } catch (error) {
          console.error('Error fetching user profile:', error);
          setUserProfile(null);
          setRole(null);
        }
      } else {
        setUserProfile(null);
        setRole(null);
      }

      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <LoadingSpinner message="Memuat aplikasi..." />
      </View>
    );
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        role,
        isLoading,
        isAuthenticated: !!user,
      }}
    >
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.background },
          animation: 'slide_from_right',
        }}
      >
        {/* Auth Screens */}
        <Stack.Screen name="index" />
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
        <Stack.Screen name="lupa_password" />
        <Stack.Screen name="logout" />

        {/* Role-Based Module Screens */}
        <Stack.Screen name="admin" />
        <Stack.Screen name="kasir" />
        <Stack.Screen name="kitchen" />
      </Stack>
    </AuthContext.Provider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
});
