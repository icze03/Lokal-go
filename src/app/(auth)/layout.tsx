'use client';

import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';

export default function AuthLayout({
    children,
  }: {
    children: React.ReactNode;
  }) {
    const { user, isUserLoading } = useUser();
    const router = useRouter();

    useEffect(() => {
      if (user) {
        // Redirect to a handler page that determines the user's role
        router.push('/dashboard/redirect');
      }
    }, [user, router]);

    if (isUserLoading || user) {
        return (
          <div className="flex min-h-screen items-center justify-center bg-background">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        );
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-secondary p-4">
        {children}
      </div>
    );
  }
