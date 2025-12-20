import * as React from 'react';
import {
  Sidebar,
  SidebarProvider,
  SidebarContent,
  SidebarInset,
  SidebarHeader,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { DashboardNav } from '@/components/layout/dashboard-nav';
import { Header } from '@/components/layout/header';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen">
        <Sidebar collapsible="icon">
          <SidebarContent className="p-0">
            <DashboardNav />
          </SidebarContent>
        </Sidebar>
        <SidebarInset>
          {/* A minimal header for mobile or specific dashboard sections if needed */}
          {/* <Header /> */}
          <div className="flex-1 p-4 sm:p-6 lg:p-8">{children}</div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
