
'use server';

// This action assumes Firebase is initialized and 'db' (Firestore instance) can be imported.
// If your Firebase setup is different (e.g., in a file like /src/lib/firebase.ts or /src/firebaseConfig.ts),
// please adjust the import path for 'db' accordingly.
// Example of what might be in 'src/lib/firebase/clientApp.ts':
// import { initializeApp, getApps } from "firebase/app";
// import { getFirestore } from "firebase/firestore";
// const firebaseConfig = { ... }; // Your Firebase config
// let app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
// export const db = getFirestore(app);

import { db, auth } from '@/lib/firebase/clientApp'; // Adjust this import path if your Firebase init is elsewhere
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import type { AuditLogEntry, AuditActionType } from '@/types';

interface AuditEventData {
  userId?: string; // ID of the user performing action, or a system/admin identifier
  userEmail?: string; // Email of the user, if applicable
  actionType: AuditActionType;
  details?: Record<string, any>; // Action-specific details
}

/**
 * Records an audit event to Firestore.
 * @param data - The data for the audit event.
 */
export async function recordAuditEvent(data: AuditEventData): Promise<void> {
  try {
    const auditLogCollectionRef = collection(db, 'auditLogs');
    
    const logEntryPayload: Partial<Omit<AuditLogEntry, 'id' | 'timestamp'>> = {
      userId: data.userId || 'system_unknown_user', // Default if no user ID provided
      actionType: data.actionType,
      details: {
        ...(data.details || {}),
        clientTimestamp: new Date().toISOString(), // Good to have as a fallback or for comparison
      },
    };

    if (data.userEmail) {
        logEntryPayload.userEmail = data.userEmail;
    }

    await addDoc(auditLogCollectionRef, {
      ...logEntryPayload,
      timestamp: serverTimestamp(), // Firestore will set the server-side timestamp
    });

  } catch (error) {
    console.error('Audit Logging Error: Failed to record audit event to Firestore.', {
      errorMessage: error instanceof Error ? error.message : String(error),
      eventData: data,
    });
    // In a production environment, you might want to send this error to a dedicated error tracking service.
    // For this prototype, console.error is sufficient.
    // We are not re-throwing the error to prevent it from breaking the calling operation,
    // as audit logging is often a secondary concern to the primary action failing.
  }
}
