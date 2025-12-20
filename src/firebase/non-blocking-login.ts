'use client';
import {
  Auth, // Import Auth type for type hinting
  signInAnonymously,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import { errorEmitter } from './error-emitter';

/** Initiate anonymous sign-in (non-blocking). */
export function initiateAnonymousSignIn(authInstance: Auth): void {
  // CRITICAL: Call signInAnonymously directly. Do NOT use 'await signInAnonymously(...)'.
  signInAnonymously(authInstance).catch(error => {
    // Although we don't block on this, we should still handle potential errors.
    console.error("Anonymous sign-in failed:", error);
    // Optionally emit a global error event if you have a system for it
    errorEmitter.emit('permission-error', error);
  });
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

/** Initiate email/password sign-in (non-blocking). */
export function initiateEmailSignIn(authInstance: Auth, email: string, password: string): void {
    signInWithEmailAndPassword(authInstance, email, password)
        .catch(error => {
            console.error("Email sign-in failed:", error);
            // We can't use the FirestorePermissionError here as it's not a Firestore error.
            // A more generic error could be emitted if needed.
            // For now, we rely on the component calling this to handle UI feedback.
        });
}
