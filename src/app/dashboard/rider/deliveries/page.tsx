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
import { useCollection, useFirestore, useUser, useMemoFirebase } from "@/firebase";
import { collection, query, doc, updateDoc } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

type Delivery = {
    id: string;
    vendorId: string;
    customerId: string;
    total: number;
    status: string;
};

export default function RiderDeliveriesPage() {
    const { user } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();
    const [updatingId, setUpdatingId] = useState<string | null>(null);

    const deliveriesQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        // This query now securely fetches from the rider's own deliveries subcollection.
        return query(
            collection(firestore, `riderDeliveries/${user.uid}/orders`)
        );
    }, [user, firestore]);

    const { data: deliveries, isLoading } = useCollection<Delivery>(deliveriesQuery);

    const handleMarkAsDelivered = async (delivery: Delivery) => {
        if (!firestore || !user) return;
        setUpdatingId(delivery.id);

        try {
            // Because 'orders' is a sub-collection, we need to know the parent vendor and customer
            // to update the status. This info is on the delivery object itself.
            const vendorOrderRef = doc(firestore, 'vendors', delivery.vendorId, 'orders', delivery.id);
            await updateDoc(vendorOrderRef, { status: 'completed' });

            const customerOrderRef = doc(firestore, 'customers', delivery.customerId, 'orders', delivery.id);
            await updateDoc(customerOrderRef, { status: 'completed' });
            
            // We can also remove it from the rider's personal delivery list now
            const riderDeliveryRef = doc(firestore, `riderDeliveries/${user.uid}/orders`, delivery.id);
            await updateDoc(riderDeliveryRef, { status: 'completed' });


            toast({
                title: "Delivery Complete!",
                description: `Order #${delivery.id.substring(0, 7)} marked as delivered.`,
            });
        } catch (error) {
            console.error("Error updating order status:", error);
            toast({
                variant: "destructive",
                title: "Update Failed",
                description: "Could not update the order status. Please try again."
            });
        } finally {
            setUpdatingId(null);
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold font-headline">My Active Deliveries</h1>
            
            {isLoading && (
                <div className="flex items-center justify-center h-40">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
            )}

            {!isLoading && (!deliveries || deliveries.filter(d => d.status === 'out-for-delivery').length === 0) && (
                <Card>
                    <CardContent className="p-8 text-center">
                        <p className="text-muted-foreground">You have no active deliveries. Accept an order to get started!</p>
                    </CardContent>
                </Card>
            )}

            {!isLoading && deliveries && deliveries.filter(d => d.status === 'out-for-delivery').length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {deliveries.filter(d => d.status === 'out-for-delivery').map(delivery => (
                        <Card key={delivery.id}>
                            <CardHeader>
                                <CardTitle>Order #{delivery.id.substring(0,7)}</CardTitle>
                                <CardDescription>
                                    Total: <span className="font-bold">₱{delivery.total.toFixed(2)}</span>
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm">Status: <span className="font-medium capitalize text-primary">{delivery.status.replace('-', ' ')}</span></p>
                                <p className="text-sm text-muted-foreground">Customer ID: ...{delivery.customerId.slice(-5)}</p>
                            </CardContent>
                            <CardFooter>
                                <Button 
                                    className="w-full" 
                                    onClick={() => handleMarkAsDelivered(delivery)}
                                    disabled={updatingId === delivery.id}
                                >
                                    {updatingId === delivery.id && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Mark as Delivered
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
