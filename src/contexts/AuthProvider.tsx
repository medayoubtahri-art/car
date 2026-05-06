import React, { createContext, useContext, useEffect, useState } from "react";
import { auth } from "@/services/firebase";
import { onAuthStateChanged, User as FirebaseUser, signOut, signInWithPopup, GoogleAuthProvider, signInWithEmailAndPassword, signInAnonymously } from "firebase/auth";
import { createOrUpdateUserProfile, subscribeToUserProfile } from "@/services/firebase";
import type { UserProfile, UserRole } from "@/data/mockData";

// Generate unique 4-6 digit Numeric ID based on Firebase UID
const generateNumericId = (uid: string): string => {
  // Create hash from UID and convert to number
  let hash = 0;
  for (let i = 0; i < uid.length; i++) {
    hash = ((hash << 5) - hash) + uid.charCodeAt(i);
    hash = hash & hash;
  }
  // Convert to positive 4-6 digit number
  const numericId = Math.abs(hash % 900000) + 100000; // Range: 100000-999999
  return numericId.toString().slice(0, 6); // Ensure 6 digits max
};

interface User {
  name: string;
  email: string;
  picture: string;
}

interface AuthContextType {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  userProfile: UserProfile | null;
  login: (forceAccountSelection?: boolean) => void;
  loginWithEmail: (email: string, password: string) => void;
  loginAsGuest: () => void;
  logout: () => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribeProfile: (() => void) | undefined;
    const timeoutId = setTimeout(() => {
      console.warn("AuthProvider timeout reached - setting loading to false");
      setLoading(false);
    }, 2000);

    const unsubscribeAuth = onAuthStateChanged(auth, async (fbUser) => {
      clearTimeout(timeoutId);
      try {
        setFirebaseUser(fbUser);
        
        if (fbUser) {
          setUser({
            name: fbUser.displayName || "User",
            email: fbUser.email || "",
            picture: fbUser.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${fbUser.uid}`,
          });

          const numericId = generateNumericId(fbUser.uid);
          createOrUpdateUserProfile(fbUser.uid, {
            email: fbUser.email || "",
            name: fbUser.displayName || undefined,
            numericId: numericId,
          }).catch(err => console.error("Create/update user profile error:", err));

          unsubscribeProfile = subscribeToUserProfile(fbUser.uid, (profile) => {
            setUserProfile(profile);
          });
        } else {
          setUser(null);
          setUserProfile(null);
          if (unsubscribeProfile) {
            unsubscribeProfile();
          }
        }
      } catch (error) {
        console.error("Auth error:", error);
      } finally {
        setLoading(false);
      }
    }, (error) => {
      clearTimeout(timeoutId);
      console.error("Auth state change error:", error);
      setLoading(false);
    });

    return () => {
      clearTimeout(timeoutId);
      unsubscribeAuth();
      if (unsubscribeProfile) {
        unsubscribeProfile();
      }
    };
  }, []);

  const googleProvider = new GoogleAuthProvider();

  const login = async (forceAccountSelection: boolean = false) => {
    try {
      const provider = new GoogleAuthProvider();
      
      // If user manually logged out, force account selection
      if (forceAccountSelection) {
        provider.setCustomParameters({ prompt: 'select_account' });
      }
      
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Google login error:", error);
    }
  };

  const loginWithEmail = async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      console.error("Email login error:", error);
      throw error;
    }
  };

  const loginAsGuest = async () => {
    try {
      await signInAnonymously(auth);
    } catch (error) {
      console.error("Anonymous login error:", error);
      throw error;
    }
  };

  const logout = () => {
    // Set flag to indicate manual logout
    localStorage.setItem('smartbus_manual_logout', 'true');
    signOut(auth).catch((err) => console.error("Logout error:", err));
  };

  const isAuthenticated = !!user;
  const isAdmin = userProfile?.role === "admin";

  return (
    <AuthContext.Provider 
      value={{ 
        user, 
        firebaseUser, 
        userProfile, 
        login, 
        loginWithEmail, 
        loginAsGuest, 
        logout, 
        isAuthenticated, 
        isAdmin, 
        loading 
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
