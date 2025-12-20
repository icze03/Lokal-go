'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// This page is now redundant. Redirect to the role-based redirect handler.
export default function DashboardPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/dashboard/redirect');
  }, [router]);

  return null; // Render nothing as it will redirect
}
