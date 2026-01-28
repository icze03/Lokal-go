'use client';

import { useState, useEffect } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { useUser, useFirestore } from '@/firebase';

export type UserRole = 'admin' | 'vendor' | 'customer' | 'rider';

export function useRole() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const [role, setRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Wait until we have a user and firestore instance
    if (isUserLoading || !user || !firestore) {
      setLoading(true);
      return;
    }

    const checkRole = async () => {
      setLoading(true);
      const collections: { role: UserRole, path: string }[] = [
        { role: 'admin', path: 'admins' },
        { role: 'vendor', path: 'vendors' },
        { role: 'customer', path: 'customers' },
        { role: 'rider', path: 'riders' },
      ];
      
      for (const { role, path } of collections) {
        const docRef = doc(firestore, path, user.uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setRole(role);
          setLoading(false);
          return;
        }
      }
      
      setRole(null);
      setLoading(false);
    };

    checkRole();
  }, [user, firestore, isUserLoading]);

  return { role, loading };
}
