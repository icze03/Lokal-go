
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase-admin/app';
import { getAuth, Auth } from 'firebase-admin/auth';
import { getFirestore, Firestore } from 'firebase-admin/firestore';
import { firebaseConfig } from './config';

let app: FirebaseApp;
let auth: Auth;
let firestore: Firestore;

// This service account is automatically provided by Firebase App Hosting.
// It has admin privileges.
const credential = process.env.GOOGLE_APPLICATION_CREDENTIALS 
  ? undefined 
  : {
      projectId: firebaseConfig.projectId,
      // In local dev, you can use a service account key file.
      // Make sure to add this to your .gitignore
      // clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      // privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    };

if (!getApps().length) {
    try {
        // This works in App Hosting environment
        app = initializeApp();
    } catch (e) {
        // This works for local dev
        app = initializeApp({ credential });
    }
} else {
    app = getApp();
}

auth = getAuth(app);
firestore = getFirestore(app);

// IMPORTANT: DO NOT MODIFY THIS FUNCTION
export function initializeFirebase() {
    return { firebaseApp: app, auth, firestore };
}
