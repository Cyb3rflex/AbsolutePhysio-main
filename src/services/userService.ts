
'use server';
/**
 * @fileOverview User management service for interacting with the Firestore 'users' collection.
 *
 * This service provides functions to create, retrieve, update, list, and delete user profiles.
 * It is designed to be used by server-side components and actions.
 */

import { db } from '@/lib/firebase/clientApp';
import {
  collection,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  serverTimestamp,
} from 'firebase/firestore';
import type { User, UserRequestStatus, UserRole } from '@/types';

const usersCollection = collection(db, 'users');

/**
 * Creates or updates a user profile document in Firestore using a merge.
 * This is an "upsert" operation. If the user document doesn't exist, it's created.
 * If it exists, the new data is merged with the existing document.
 *
 * @param uid - The Firebase Authentication UID of the user.
 * @param data - The data for the user profile, including name and email.
 * @returns A promise that resolves when the document is created or merged.
 */
export async function createUserProfile(uid: string, data: { name: string; email: string; currentInjury?: string; functionalDescription?: string; }): Promise<void> {
  const userRef = doc(db, 'users', uid);
  // Prepare the data to be written. `updatedAt` will be set every time.
  const profileData = {
    ...data,
    status: 'approved',
    roles: ['User'],
    updatedAt: serverTimestamp(),
  };

  // Use setDoc with { merge: true } to create or update the document without overwriting existing fields.
  // We also add createdAt on the initial creation.
  await setDoc(userRef, {
    ...profileData,
    createdAt: serverTimestamp(), // This will only be set when the document is created.
  }, { merge: true });
}

/**
 * Retrieves a single user's profile from Firestore by their UID.
 *
 * @param uid - The UID of the user to retrieve.
 * @returns A promise that resolves with the user's profile data, or null if not found.
 */
export async function getUserProfile(uid: string): Promise<User | null> {
  const userRef = doc(db, 'users', uid);
  const userSnap = await getDoc(userRef);

  if (userSnap.exists()) {
    // Make sure to include the UID in the returned object
    return { uid: userSnap.id, ...userSnap.data() } as User;
  } else {
    // This is not an error, it's a valid case for a new user.
    // console.warn(`No user profile found for UID: ${uid}`);
    return null;
  }
}

/**
 * Updates a user's profile document in Firestore.
 * Only the fields provided in the `data` object will be updated.
 *
 * @param uid - The UID of the user whose profile is to be updated.
 * @param data - An object containing the fields to update.
 * @returns A promise that resolves when the update is complete.
 */
export async function updateUserProfile(uid: string, data: Partial<Omit<User, 'uid' | 'createdAt'>>): Promise<void> {
  const userRef = doc(db, 'users', uid);
  const updateData = {
    ...data,
    updatedAt: serverTimestamp(),
  };
  await updateDoc(userRef, updateData); // updateDoc is fine here as we are explicitly updating
}

/**
 * Specifically updates the user's profile photo URL.
 *
 * @param uid - The UID of the user.
 * @param photoURL - The new photo URL to save.
 * @returns A promise that resolves when the update is complete.
 */
export async function updateUserPhotoURL(uid: string, photoURL: string): Promise<void> {
  const userRef = doc(db, 'users', uid);
  await updateDoc(userRef, {
    profilePhotoUrl: photoURL,
    updatedAt: serverTimestamp(),
  });
}


/**
 * Lists all user profiles from the 'users' collection.
 * This is an admin-only function and should be protected by security rules.
 *
 * @returns A promise that resolves with an array of all user profiles.
 */
export async function listAllUsers(): Promise<User[]> {
  try {
    const querySnapshot = await getDocs(usersCollection);
    const users = querySnapshot.docs.map(docSnap => ({
      uid: docSnap.id,
      ...docSnap.data()
    } as User));
    return users;
  } catch (error) {
    console.error("Error listing users (ensure admin privileges):", error);
    // Depending on security rules, this might throw a permission error, which should be handled.
    // For this prototype, we'll return an empty array on error.
    return [];
  }
}

/**
 * Deletes a user's profile document from Firestore.
 * This is an admin-only function. Note: This does NOT delete the user from Firebase Auth.
 *
 * @param uid - The UID of the user to delete.
 * @returns A promise that resolves when the document is deleted.
 */
export async function deleteUser(uid: string): Promise<void> {
  try {
    const userRef = doc(db, 'users', uid);
    await deleteDoc(userRef);
  } catch (error) {
    console.error(`Error deleting user profile for UID ${uid} (ensure admin privileges):`, error);
    // Re-throw the error to be handled by the calling function
    throw error;
  }
}
