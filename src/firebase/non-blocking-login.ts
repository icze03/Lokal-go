'use client';
import {
  Auth, // Import Auth type for type hinting
  signInAnonymously,
  signInWithEmailAndPassword,
} from 'firebase/auth';

/** Initiate anonymous sign-in (non-blocking). */
export function initiateAnonymousSignIn(authInstance: Auth): void {
  // CRITICAL: Call signInAnonymously directly. Do NOT use 'await signInAnonymously(...)'.
  signInAnonymously(authInstance).catch(error => {
    // Although we don't block on this, we should still handle potential errors.
    console.error("Anonymous sign-in failed:", error);
  });
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

/** Initiate email/password sign-in (non-blocking). */
export function initiateEmailSignIn(authInstance: Auth, email: string, password: string, onError: (error: any) => void): void {
    signInWithEmailAndPassword(authInstance, email, password)
        .catch(error => {
            console.error("Email sign-in failed:", error);
            if (onError) {
              onError(error);
            }
        });
}
