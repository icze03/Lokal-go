
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore/lite'; // Use lite for server
import { firebaseConfig } from './config';

let app: FirebaseApp;
let auth: Auth;
let firestore: Firestore;

if (!getApps().length) {
    try {
        app = initializeApp();
    } catch (e) {
        app = initializeApp(firebaseConfig);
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
