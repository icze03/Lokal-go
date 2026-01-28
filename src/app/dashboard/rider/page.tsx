'use client';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
    CardFooter,
} from "@/components/ui/card"
import { Loader2 } from "lucide-react"
import { useCollection, useFirestore, useUser, useMemoFirebase, useDoc } from "@/firebase";
import { collection, doc, writeBatch, query, where, collectionGroup } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

type Order = {
    id: string;
    vendorId: string;
    customerId: string;
    total: number;
    createdAt: { seconds: number };
    status: string;
    vendorName?: string;
    vendorAddress?: string;
    itemsSummary?: { name: string; quantity: number }[];
};

export default function RiderDashboardPage() {
    const { user } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();
    const [acceptingId, setAcceptingId] = useState<string | null>(null);

    const riderRef = useMemoFirebase(() => {
        if(!user || !firestore) return null;
        return doc(firestore, 'riders', user.uid);
    }, [user, firestore]);

    const {data: rider, isLoading: isRiderLoading} = useDoc(riderRef);

    // This query is now a collectionGroup query that finds all orders across all vendors that are ready for pickup.
    const availableOrdersQuery = useMemoFirebase(() => {
        if (!firestore || !rider || rider.status !== 'active') return null;
        return query(collectionGroup(firestore, "orders"), where('status', '==', 'ready-for-pickup'));
    }, [firestore, rider]);

    const { data: orders, isLoading: areOrdersLoading } = useCollection<Order>(availableOrdersQuery);
    
    const handleAcceptOrder = async (order: Order) => {
        if (!user || !firestore || !rider) return;
        setAcceptingId(order.id);

        const batch = writeBatch(firestore);

        try {
            const updates = { status: 'out-for-delivery', riderId: user.uid, riderName: `${rider.firstName} ${rider.lastName}` };

            // Update the original order documents for both vendor and customer
            const vendorOrderRef = doc(firestore, 'vendors', order.vendorId, 'orders', order.id);
            batch.update(vendorOrderRef, updates);
            
            const customerOrderRef = doc(firestore, 'customers', order.customerId, 'orders', order.id);
            batch.update(customerOrderRef, updates);

            // Add the order to the rider's personal delivery list
            const riderDeliveryRef = doc(firestore, `riderDeliveries/${user.uid}/orders`, order.id);
            batch.set(riderDeliveryRef, { ...order, ...updates });

            // NOTE: We no longer need to delete from 'availableOrders' because we are querying the source directly.

            await batch.commit();

            toast({
                title: "Order Accepted",
                description: "The order is now in your deliveries list.",
            });
            
        } catch (error) {
            console.error("Error accepting order:", error);
            toast({
                variant: "destructive",
                title: "Failed to Accept",
                description: "There was a problem accepting the order. Please try again."
            })
        } finally {
            setAcceptingId(null);
        }
    };

    const isLoading = areOrdersLoading || isRiderLoading;

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-full">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold font-headline">Available Orders for Pickup</h1>
            {orders && orders.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {orders.map(order => (
                        <Card key={order.id}>
                            <CardHeader>
                                <CardTitle>Order #{order.id.substring(0, 7)}</CardTitle>
                                <CardDescription>
                                    From: <span className="font-semibold">{order.vendorName || '...'}</span>
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {order.itemsSummary && order.itemsSummary.length > 0 && (
                                    <div className="mb-2">
                                        <p className="text-sm font-semibold">Items:</p>
                                        <p className="text-sm text-muted-foreground">
                                            {order.itemsSummary[0].quantity}x {order.itemsSummary[0].name}
                                            {order.itemsSummary.length > 1 && (
                                                <span className="font-medium"> +{order.itemsSummary.length - 1} more</span>
                                            )}
                                        </p>
                                    </div>
                                )}
                                <p className="text-sm text-muted-foreground">
                                    Pickup at: {order.vendorAddress || 'Address not available'}
                                </p>

                                <p className="font-bold text-lg mt-2">₱{order.total.toFixed(2)}</p>
                            </CardContent>
                            <CardFooter>
                                <Button 
                                    className="w-full" 
                                    onClick={() => handleAcceptOrder(order)}
                                    disabled={acceptingId === order.id}
                                >
                                    {acceptingId === order.id ? (
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    ) : null}
                                    Accept Order
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            ) : (
                <Card>
                    <CardContent className="p-8 text-center">
                        <p className="text-muted-foreground">No orders are currently ready for pickup. Check back soon!</p>
                    </CardContent>
                </Card>
            )}
        </div>
    )
}
