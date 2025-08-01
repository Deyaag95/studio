
import * as admin from 'firebase-admin';
import { firebaseConfig } from './firebase'; // Import client-side config to get project ID

// Check if the app is already initialized to prevent errors
if (!admin.apps.length) {
  try {
    // When running in a Firebase environment (like Cloud Functions or App Engine),
    // the SDK is automatically configured. For local development, you must set up
    // GOOGLE_APPLICATION_CREDENTIALS environment variable.
    // https://firebase.google.com/docs/admin/setup#initialize-sdk
    admin.initializeApp({
      // Use GOOGLE_APPLICATION_CREDENTIALS if available, otherwise fall back to project ID
      // which works in some managed environments.
      credential: admin.credential.applicationDefault(),
      projectId: firebaseConfig.projectId,
    });
  } catch (e: any) {
    console.error('Firebase admin initialization error', e);
    // Provide a more helpful error message for common setup issues.
    if (e.code === 'GOOGLE_APIS_API_NOT_ENABLED' || e.code === 'PERMISSION_DENIED') {
        console.error(`
********************************************************************************
Firebase Admin SDK Initialization Error:
This likely means your service account is missing permissions or required APIs are not enabled.
1. Go to your Google Cloud Console: https://console.cloud.google.com/
2. Select your project: ${firebaseConfig.projectId}
3. Ensure the 'Cloud Resource Manager API' and 'Firebase Management API' are enabled.
4. Check that your service account has the "Firebase Admin" or "Editor" role.
********************************************************************************
        `);
    } else if (e.code === 'app/invalid-credential') {
         console.error(`
********************************************************************************
Firebase Admin SDK Initialization Error:
Could not find valid credentials. Make sure you have the GOOGLE_APPLICATION_CREDENTIALS
environment variable set to the path of your service account key file.
For more details, see: https://firebase.google.com/docs/admin/setup#initialize-sdk
********************************************************************************
        `);
    }
  }
}

export const db = admin.firestore();
export const authAdmin = admin.auth();
