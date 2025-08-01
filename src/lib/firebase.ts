
import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

export const firebaseConfig = {
  "projectId": "actionlog-70vg9",
  "appId": "1:959094553241:web:cd31618fc57dab6ad51608",
  "storageBucket": "actionlog-70vg9.firebasestorage.app",
  "apiKey": "AIzaSyBfMlLqrbK4RHCCI4upFrsnYcw4Pd-AJcY",
  "authDomain": "actionlog-70vg9.firebaseapp.com",
  "messagingSenderId": "959094553241"
};

// Initialize Firebase
const app: FirebaseApp = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);

export { app, db, auth };
