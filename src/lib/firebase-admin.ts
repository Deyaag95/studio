
import * as admin from 'firebase-admin';
import { firebaseConfig } from './firebase'; // Import client-side config to get project ID

// Check if the app is already initialized to prevent errors
if (!admin.apps.length) {
  try {
    // When running in a Firebase environment, the SDK is automatically configured.
    // For local development, you might need to set up GOOGLE_APPLICATION_CREDENTIALS.
    // See: https://firebase.google.com/docs/admin/setup#initialize-sdk
    admin.initializeApp({
      projectId: firebaseConfig.projectId,
    });
  } catch (e) {
    console.error('Firebase admin initialization error', e);
  }
}

export const db = admin.firestore();
export const authAdmin = admin.auth();
