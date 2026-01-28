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
import { collection, doc, updateDoc, getDoc, setDoc, deleteDoc } from "firebase/firestore";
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

    const availableOrdersQuery = useMemoFirebase(() => {
        // Only fetch available orders if the rider is loaded and their status is 'active'.
        if (!firestore || !rider || rider.status !== 'active') return null;
        return collection(firestore, "availableOrders");
    }, [firestore, rider]);

    const { data: orders, isLoading: areOrdersLoading } = useCollection<Order>(availableOrdersQuery);
    
    const handleAcceptOrder = async (order: Order) => {
        if (!user || !firestore || !rider) return;
        setAcceptingId(order.id);

        try {
            const updates = { status: 'out-for-delivery', riderId: user.uid, riderName: `${rider.firstName} ${rider.lastName}` };

            // Update the original order documents
            const vendorOrderRef = doc(firestore, 'vendors', order.vendorId, 'orders', order.id);
            await updateDoc(vendorOrderRef, updates);
            
            const customerOrderRef = doc(firestore, 'customers', order.customerId, 'orders', order.id);
            await updateDoc(customerOrderRef, updates);

            // Add the order to the rider's personal delivery list
            const riderDeliveryRef = doc(firestore, `riderDeliveries/${user.uid}/orders`, order.id);
            await setDoc(riderDeliveryRef, { ...order, ...updates });

            // Remove the order from the public 'availableOrders' list
            const availableOrderRef = doc(firestore, 'availableOrders', order.id);
            await deleteDoc(availableOrderRef);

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

    if (rider && rider.status === 'pending') {
        return (
            <div className="flex items-center justify-center h-full">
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
            <div className="flex items-center justify-center h-full">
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
