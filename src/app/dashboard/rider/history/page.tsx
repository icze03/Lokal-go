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

type Delivery = {
    id: string;
    vendorId: string;
    customerId: string;
    total: number;
    status: string;
    createdAt: { seconds: number; };
};

export default function RiderHistoryPage() {
    const { user } = useUser();
    const firestore = useFirestore();

    const historyQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return query(
            collection(firestore, `riderDeliveries/${user.uid}/orders`),
            where('status', '==', 'completed'),
            orderBy('createdAt', 'desc')
        );
    }, [user, firestore]);

    const { data: deliveries, isLoading } = useCollection<Delivery>(historyQuery);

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

                    {!isLoading && deliveries && (
                         <Table>
                            <TableHeader>
                                <TableRow>
                                <TableHead>Order ID</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Earnings</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {deliveries.length > 0 ? (
                                    deliveries.map((delivery) => (
                                        <TableRow key={delivery.id}>
                                            <TableCell className="font-medium">#{delivery.id.substring(0, 7)}</TableCell>
                                            <TableCell>{new Date(delivery.createdAt.seconds * 1000).toLocaleDateString()}</TableCell>
                                            <TableCell>
                                                <Badge variant="default" className="capitalize">{delivery.status}</Badge>
                                            </TableCell>
                                            <TableCell className="text-right">${delivery.total.toFixed(2)}</TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={4} className="h-24 text-center">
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
