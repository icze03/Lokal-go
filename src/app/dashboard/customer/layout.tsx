'use client';

import {
    Sidebar,
    SidebarProvider,
    SidebarContent,
    SidebarInset,
  } from '@/components/ui/sidebar';
import { DashboardNav } from '@/components/layout/dashboard-nav';
import { CartProvider } from '@/context/cart-context';
  
export default function CustomerDashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <CartProvider>
            <SidebarProvider>
                <div className="flex min-h-screen">
                    <Sidebar collapsible="icon">
                        <SidebarContent className="p-0">
                            <DashboardNav role="customer" />
                        </SidebarContent>
                    </Sidebar>
                    <SidebarInset>
                        <div className="flex-1 p-4 sm:p-6 lg:p-8">{children}</div>
                    </SidebarInset>
                </div>
            </SidebarProvider>
        </CartProvider>
    );
}
