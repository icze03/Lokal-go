'use client';

import {
    Sidebar,
    SidebarProvider,
    SidebarContent,
    SidebarInset,
    SidebarTrigger,
  } from '@/components/ui/sidebar';
import { DashboardNav } from '@/components/layout/dashboard-nav';
import { CartProvider } from '@/context/cart-context';
import { useDoc, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
  
export default function RiderDashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { user } = useUser();
    const firestore = useFirestore();

    const riderRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return doc(firestore, 'riders', user.uid);
    }, [user, firestore]);

    const { data: rider, isLoading: isRiderLoading } = useDoc(riderRef);

    if (isRiderLoading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }
    
    if (rider && rider.status === 'pending') {
        return (
            <div className="flex h-screen items-center justify-center">
                <Card className="max-w-lg text-center">
                    <CardHeader>
                        <CardTitle>Account Pending Approval</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>Your rider account is currently under review by our administrators. We will notify you once your account has been approved. Thank you for your patience.</p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (rider && rider.status === 'suspended') {
        return (
            <div className="flex h-screen items-center justify-center">
                <Card className="max-w-lg text-center">
                    <CardHeader>
                        <CardTitle>Account Suspended</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>Your rider account has been suspended. Please contact support for more information.</p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <CartProvider>
            <SidebarProvider>
                <div className="flex min-h-screen">
                    <Sidebar collapsible="icon">
                        <SidebarContent className="p-0">
                            <DashboardNav role="rider" />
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
        </CartProvider>
    );
}
