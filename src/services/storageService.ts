
'use client'; // This service will be used on the client

import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { app } from '@/lib/firebase/clientApp';

const storage = getStorage(app);

/**
 * Uploads a file to Firebase Storage under a user-specific path and returns the download URL.
 *
 * @param file The file to upload (e.g., from an <input type="file">).
 * @param uid The UID of the user uploading the file.
 * @param path The specific path within the user's folder (e.g., 'profile' or 'uploads').
 * @returns A promise that resolves with the public download URL of the uploaded file.
 * @throws An error if the upload fails.
 */
export async function uploadFileAndGetURL(file: File, uid: string, path: string = 'uploads'): Promise<string> {
  if (!uid) {
    throw new Error('User ID is required to upload a file.');
  }
  if (!file) {
    throw new Error('File is required for upload.');
  }

  // Create a storage reference, e.g., "users/123xyz/profile.jpg"
  const storagePath = `users/${uid}/${path}/${file.name}`;
  const storageRef = ref(storage, storagePath);

  try {
    // Upload the file to the specified path
    const snapshot = await uploadBytes(storageRef, file);
    
    // Get the public download URL
    const downloadURL = await getDownloadURL(snapshot.ref);

    return downloadURL;

  } catch (error) {
    console.error('Error uploading file:', error);
    // Handle specific Firebase Storage errors if needed
    // (e.g., unauthorized, object-not-found, etc.)
    throw new Error('File upload failed. Please try again.');
  }
}
