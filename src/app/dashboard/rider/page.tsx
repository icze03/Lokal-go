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
import { useFirestore, useUser, useMemoFirebase } from "@/firebase";
import { collectionGroup, doc, query, where, getDocs, getDoc, updateDoc } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";

type Order = {
    id: string;
    vendorId: string;
    customerId: string;
    total: number;
    createdAt: { seconds: number };
    status: string;
    vendorName?: string;
    vendorAddress?: string;
};

export default function RiderDashboardPage() {
    const { user } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();
    const [orders, setOrders] = useState<Order[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [acceptingId, setAcceptingId] = useState<string | null>(null);

    const availableOrdersQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(
            collectionGroup(firestore, "orders"),
            where("status", "==", "ready-for-pickup")
        );
    }, [firestore]);

    useEffect(() => {
        if (!availableOrdersQuery || !firestore) {
            setIsLoading(!firestore);
            return;
        };

        const fetchOrdersAndVendors = async () => {
            setIsLoading(true);
            try {
                const orderSnapshot = await getDocs(availableOrdersQuery);
                const ordersData: Order[] = [];
                
                for (const orderDoc of orderSnapshot.docs) {
                    const order = orderDoc.data() as Omit<Order, 'id'> & { id: string, customerId: string };
                    const vendorRef = doc(firestore, 'vendors', order.vendorId);
                    const vendorSnap = await getDoc(vendorRef);
                    
                    if (vendorSnap.exists()) {
                        const vendorData = vendorSnap.data();
                        ordersData.push({ 
                            ...order, 
                            id: orderDoc.id,
                            vendorName: vendorData.name,
                            vendorAddress: vendorData.address 
                        });
                    }
                }
                setOrders(ordersData);
            } catch (error) {
                console.error("Error fetching available orders:", error);
                toast({ variant: "destructive", title: "Error", description: "Could not fetch available orders."})
            } finally {
                setIsLoading(false);
            }
        };

        fetchOrdersAndVendors();
    }, [availableOrdersQuery, firestore, toast]);

    const handleAcceptOrder = async (order: Order) => {
        if (!user || !firestore) return;
        setAcceptingId(order.id);

        try {
            const updates = { status: 'out-for-delivery', riderId: user.uid };

            // Update the vendor's order
            const vendorOrderRef = doc(firestore, 'vendors', order.vendorId, 'orders', order.id);
            await updateDoc(vendorOrderRef, updates);
            
            // Update the customer's order
            const customerOrderRef = doc(firestore, 'customers', order.customerId, 'orders', order.id);
            await updateDoc(customerOrderRef, updates);

            toast({
                title: "Order Accepted",
                description: "The order is now in your deliveries list.",
            });
            
            setOrders(prevOrders => prevOrders.filter(o => o.id !== order.id));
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
            {orders.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {orders.map(order => (
                        <Card key={order.id}>
                            <CardHeader>
                                <CardTitle>Order #{order.id.substring(0, 7)}</CardTitle>
                                <CardDescription>
                                    From: <span className="font-semibold">{order.vendorName}</span>
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-muted-foreground">
                                    Pickup at: {order.vendorAddress || 'Address not available'}
                                </p>
                                <p className="font-bold text-lg mt-2">${order.total.toFixed(2)}</p>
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
