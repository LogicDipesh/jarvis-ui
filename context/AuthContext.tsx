"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
    onAuthStateChanged,
    signInWithPopup,
    signOut,
    User,
    GoogleAuthProvider,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
} from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import { getUserProfile, createUserProfile, saveUserApiKey as saveApiKeyToFirestore, logActivity } from "@/lib/userService";

interface AuthContextType {
    user: User | null;
    loading: boolean;
    apiKey: string;
    setApiKey: (key: string) => void;
    saveApiKey: (key: string) => Promise<void>;
    signInWithGoogle: () => Promise<void>;
    login: (email: string, password: string) => Promise<void>;
    signUp: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    loading: true,
    apiKey: "",
    setApiKey: () => { },
    saveApiKey: async () => { },
    signInWithGoogle: async () => { },
    login: async () => { },
    signUp: async () => { },
    logout: async () => { },
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [apiKey, setApiKey] = useState<string>(process.env.NEXT_PUBLIC_API_KEY || "");

    useEffect(() => {
        if (!auth) {
            setLoading(false);
            return;
        }

        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            setUser(user);

            if (user) {
                // Load user profile and API key from Firestore
                const profile = await getUserProfile(user.uid);
                if (!profile) {
                    // Create profile if it doesn't exist
                    await createUserProfile(user.uid, user.email);
                } else if (profile.apiKey) {
                    // Load saved API key
                    setApiKey(profile.apiKey);
                }

                // Log login/session event
                logActivity(user.uid, 'user_login', { email: user.email, timestamp: new Date() });
            } else {
                // Clear API key on logout
                setApiKey(process.env.NEXT_PUBLIC_API_KEY || "");
            }

            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const signInWithGoogle = async () => {
        if (!auth) {
            console.error("Firebase Auth not initialized");
            return;
        }
        try {
            await signInWithPopup(auth, googleProvider);
        } catch (error) {
            console.error("Error signing in with Google", error);
            throw error;
        }
    };

    const login = async (email: string, password: string) => {
        if (!auth) {
            console.error("Firebase Auth not initialized");
            return;
        }
        try {
            await signInWithEmailAndPassword(auth, email, password);
        } catch (error) {
            console.error("Error logging in", error);
            throw error;
        }
    };

    const signUp = async (email: string, password: string) => {
        if (!auth) {
            console.error("Firebase Auth not initialized");
            return;
        }
        try {
            await createUserWithEmailAndPassword(auth, email, password);
        } catch (error) {
            console.error("Error signing up", error);
            throw error;
        }
    };

    const logout = async () => {
        if (!auth) return;
        try {
            await signOut(auth);
            setApiKey(process.env.NEXT_PUBLIC_API_KEY || "");
        } catch (error) {
            console.error("Error signing out", error);
        }
    };

    const saveApiKey = async (key: string) => {
        if (!user) {
            console.error('[AuthContext] No user logged in');
            return;
        }
        console.log('[AuthContext] Saving API key for user:', user.uid);
        try {
            await saveApiKeyToFirestore(user.uid, key);
            setApiKey(key);
            console.log('[AuthContext] API key saved and state updated');
        } catch (error) {
            console.error('[AuthContext] Error saving API key:', error);
            throw error;
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, apiKey, setApiKey, saveApiKey, signInWithGoogle, login, signUp, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
