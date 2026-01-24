'use client';

import { useCollection, useFirestore, useUser, useMemoFirebase } from "@/firebase";
import { collection, query, doc, getDoc } from "firebase/firestore";
import { Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { useMemo, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

type Order = {
    id: string;
    vendorId: string;
    [key: string]: any;
};

type Vendor = {
    id: string;
    name: string;
    description?: string;
};

export default function CustomerFavoritesPage() {
    const { user } = useUser();
    const firestore = useFirestore();
    
    const ordersQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return query(collection(firestore, `customers/${user.uid}/orders`));
    }, [user, firestore]);

    const { data: orders, isLoading: ordersLoading } = useCollection<Order>(ordersQuery);

    const [topVendors, setTopVendors] = useState<Vendor[]>([]);
    const [vendorsLoading, setVendorsLoading] = useState(true);

    const topVendorIds = useMemo(() => {
        if (!orders) return [];

        const vendorCounts = orders.reduce((acc, order) => {
            acc[order.vendorId] = (acc[order.vendorId] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        return Object.entries(vendorCounts)
            .sort(([, countA], [, countB]) => countB - countA)
            .slice(0, 3)
            .map(([vendorId]) => vendorId);
    }, [orders]);

    useEffect(() => {
        if (!firestore) return;

        if (topVendorIds.length === 0) {
            setTopVendors([]);
            setVendorsLoading(false);
            return;
        }

        const fetchVendors = async () => {
            setVendorsLoading(true);
            try {
                const vendorPromises = topVendorIds.map(id => getDoc(doc(firestore, 'vendors', id)));
                const vendorSnapshots = await Promise.all(vendorPromises);
                const vendorData = vendorSnapshots
                    .map(snap => snap.exists() ? ({ id: snap.id, ...snap.data() } as Vendor) : null)
                    .filter((v): v is Vendor => v !== null);
                setTopVendors(vendorData);
            } catch (error) {
                console.error("Error fetching top vendors:", error);
                setTopVendors([]);
            } finally {
                setVendorsLoading(false);
            }
        };

        // We only fetch when `orders` are loaded and processed
        if (!ordersLoading) {
            fetchVendors();
        }
    }, [topVendorIds, firestore, ordersLoading]);

    const isLoading = ordersLoading || vendorsLoading;

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold font-headline">Your Top Vendors</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Your Most Frequent Stores</CardTitle>
                    <CardDescription>Here are the top 3 vendors you order from the most.</CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex justify-center items-center h-40">
                            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                        </div>
                    ) : topVendors.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {topVendors.map((vendor) => (
                                <Card key={vendor.id} className="flex flex-col">
                                    <CardHeader>
                                        <CardTitle>{vendor.name}</CardTitle>
                                        <CardDescription>{vendor.description || 'A great local vendor.'}</CardDescription>
                                    </CardHeader>
                                    <CardContent className="flex-grow" />
                                    <CardFooter>
                                        <Button className="w-full" asChild>
                                            <Link href={`/dashboard/customer/vendors/${vendor.id}`}>
                                                View Menu & Order Again
                                            </Link>
                                        </Button>
                                    </CardFooter>
                                </Card>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center text-muted-foreground py-8">
                            <p>You haven't ordered from any vendors yet.</p>
                            <p>Once you do, your most frequented stores will appear here!</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
