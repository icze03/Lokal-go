'use client';

import {
    Sidebar,
    SidebarProvider,
    SidebarContent,
    SidebarInset,
    SidebarTrigger,
  } from '@/components/ui/sidebar';
import { DashboardNav } from '@/components/layout/dashboard-nav';
import { useRole } from '@/hooks/use-role';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
  
export default function AdminDashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { role, loading } = useRole();
    const router = useRouter();

    useEffect(() => {
      // If role check is complete and the user is not an admin, redirect them.
      if (!loading && role !== 'admin') {
        router.replace('/dashboard/redirect');
      }
    }, [role, loading, router]);

    // Show a loading spinner while the role is being determined or if the user is not an admin.
    if (loading || role !== 'admin') {
      return (
        <div className="flex min-h-screen items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      );
    }

    return (
        <SidebarProvider>
            <div className="flex min-h-screen">
                <Sidebar collapsible="icon">
                    <SidebarContent className="p-0">
                        <DashboardNav role="admin" />
                    </SidebarContent>
                </Sidebar>
                <SidebarInset>
                    <div className="md:hidden p-2 absolute top-2 left-2 z-20">
                        <SidebarTrigger />
                    </div>
                    <div className="flex-1 p-4 pt-12 md:pt-8 sm:p-6 lg:p-8">{children}</div>
                </SidebarInset>
            </div>
        </SidebarProvider>
    );
}
