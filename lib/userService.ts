import { db } from './firebase';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';

export interface UserProfile {
    userId: string;
    email: string | null;
    apiKey?: string;
    createdAt: Date;
    updatedAt: Date;
}

/**
 * Get user profile from Firestore
 */
export const getUserProfile = async (userId: string): Promise<UserProfile | null> => {
    if (!db) {
        console.error('Firestore not initialized');
        return null;
    }

    try {
        console.log('Fetching user profile for:', userId);
        const userDoc = await getDoc(doc(db, 'users', userId));
        if (userDoc.exists()) {
            const profile = userDoc.data() as UserProfile;
            console.log('User profile found:', { hasApiKey: !!profile.apiKey });
            return profile;
        }
        console.log('User profile not found');
        return null;
    } catch (error) {
        console.error('Error fetching user profile:', error);
        return null;
    }
};

/**
 * Create or update user profile
 */
export const createUserProfile = async (userId: string, email: string | null): Promise<void> => {
    if (!db) {
        console.error('Firestore not initialized');
        return;
    }

    try {
        const now = new Date();
        await setDoc(doc(db, 'users', userId), {
            userId,
            email,
            createdAt: now,
            updatedAt: now
        }, { merge: true });
    } catch (error) {
        console.error('Error creating user profile:', error);
    }
};

/**
 * Save user's API key to Firestore
 */
export const saveUserApiKey = async (userId: string, apiKey: string): Promise<void> => {
    if (!db) {
        console.error('Firestore not initialized');
        return;
    }

    try {
        console.log('Saving API key for user:', userId);
        // Use setDoc with merge to create document if it doesn't exist
        await setDoc(doc(db, 'users', userId), {
            userId,
            apiKey: apiKey,
            updatedAt: new Date()
        }, { merge: true });
        console.log('API key saved successfully');
    } catch (error) {
        console.error('Error saving API key:', error);
        throw error;
    }
};

/**
 * Delete user's API key from Firestore
 */
export const deleteUserApiKey = async (userId: string): Promise<void> => {
    if (!db) {
        console.error('Firestore not initialized');
        return;
    }

    try {
        await updateDoc(doc(db, 'users', userId), {
            apiKey: null,
            updatedAt: new Date()
        });
    } catch (error) {
        console.error('Error deleting API key:', error);
        throw error;
    }
};
export interface ActivityLog {
    userId: string;
    action: string;
    details?: any;
    timestamp: Date;
}

/**
 * Log user activity to Firestore
 */
export const logActivity = async (userId: string, action: string, details?: any): Promise<void> => {
    if (!db) {
        console.error('Firestore not initialized');
        return;
    }

    try {
        const logId = `${userId}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        await setDoc(doc(db, 'activity_logs', logId), {
            userId,
            action,
            details: details || {},
            timestamp: new Date()
        });
        console.log(`Activity logged: ${action} for ${userId}`);
    } catch (error) {
        console.error('Error logging activity:', error);
    }
};
