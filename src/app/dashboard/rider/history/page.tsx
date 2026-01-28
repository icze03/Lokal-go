'use client';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { Loader2 } from "lucide-react"
import { useCollection, useFirestore, useUser, useMemoFirebase } from "@/firebase";
import { collection, query, where, orderBy } from "firebase/firestore";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useMemo } from "react";

type Delivery = {
    id: string;
    vendorId: string;
    customerId: string;
    total: number;
    status: string;
    createdAt: { seconds: number; };
    itemsSummary?: { name: string; quantity: number }[];
};

export default function RiderHistoryPage() {
    const { user } = useUser();
    const firestore = useFirestore();

    const historyQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        // The query is simplified to filter by 'completed' status.
        // orderBy('createdAt') is removed to prevent the need for a composite index, which was causing the permission error.
        return query(
            collection(firestore, `riderDeliveries/${user.uid}/orders`),
            where('status', '==', 'completed')
        );
    }, [user, firestore]);

    const { data: deliveries, isLoading } = useCollection<Delivery>(historyQuery);

    // Sort the deliveries on the client-side after they are fetched.
    const sortedDeliveries = useMemo(() => {
        if (!deliveries) return [];
        return [...deliveries].sort((a, b) => b.createdAt.seconds - a.createdAt.seconds);
    }, [deliveries]);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold font-headline">Delivery History</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Your Completed Deliveries</CardTitle>
                    <CardDescription>A record of all the orders you have successfully delivered.</CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading && (
                        <div className="flex items-center justify-center h-40">
                            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                        </div>
                    )}

                    {!isLoading && (
                         <Table>
                            <TableHeader>
                                <TableRow>
                                <TableHead>Order ID</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Items</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Earnings</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {sortedDeliveries.length > 0 ? (
                                    sortedDeliveries.map((delivery) => (
                                        <TableRow key={delivery.id}>
                                            <TableCell className="font-medium">#{delivery.id.substring(0, 7)}</TableCell>
                                            <TableCell>{new Date(delivery.createdAt.seconds * 1000).toLocaleDateString()}</TableCell>
                                            <TableCell>
                                                {delivery.itemsSummary && delivery.itemsSummary.length > 0 ? (
                                                    <div className="text-xs text-muted-foreground">
                                                        <span>{delivery.itemsSummary[0].quantity}x {delivery.itemsSummary[0].name}</span>
                                                        {delivery.itemsSummary.length > 1 && (
                                                            <span className="font-medium"> +{delivery.itemsSummary.length - 1} more</span>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-muted-foreground">N/A</span>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="default" className="capitalize">{delivery.status}</Badge>
                                            </TableCell>
                                            <TableCell className="text-right">₱{delivery.total.toFixed(2)}</TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={5} className="h-24 text-center">
                                            You have no completed deliveries yet.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
