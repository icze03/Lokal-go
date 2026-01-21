'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { doc, getDoc } from 'firebase/firestore';
import { useUser, useFirestore } from '@/firebase';
import { Loader2 } from 'lucide-react';

export default function RedirectPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const [status, setStatus] = useState('Determining user role...');

  useEffect(() => {
    if (isUserLoading || !firestore) {
      return; // Wait for user and firestore to be available
    }

    if (!user) {
      router.replace('/login'); // Should not happen if auth layout works, but as a safeguard
      return;
    }

    const checkUserRole = async () => {
      const uid = user.uid;
      const collections = ['admins', 'vendors', 'customers', 'riders'];
      
      for (const collectionName of collections) {
        setStatus(`Checking if you are a ${collectionName.slice(0, -1)}...`);
        const docRef = doc(firestore, collectionName, uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const role = collectionName.slice(0, -1); // 'vendors' -> 'vendor'
          router.replace(`/dashboard/${role}`);
          return;
        }
      }
      
      // If user is authenticated but not found in any role collection
      setStatus('User role not found. Please contact support.');
      console.error('User exists in Auth but not in any role collection.');
      // Optional: Sign out the user
      // auth.signOut();
    };

    checkUserRole();
  }, [user, isUserLoading, firestore, router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <Loader2 className="h-8 w-8 animate-spin" />
      <p className="text-muted-foreground">{status}</p>
    </div>
  );
}
