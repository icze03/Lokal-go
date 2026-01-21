'use client';

import {
    Sidebar,
    SidebarProvider,
    SidebarContent,
    SidebarInset,
    SidebarTrigger,
  } from '@/components/ui/sidebar';
import { DashboardNav } from '@/components/layout/dashboard-nav';
  
export default function AdminDashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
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
