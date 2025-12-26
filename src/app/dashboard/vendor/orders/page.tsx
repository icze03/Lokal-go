'use client';

import { useCollection, useFirestore, useUser, useMemoFirebase, useDoc } from "@/firebase";
import { collection, query, orderBy, doc, setDoc } from "firebase/firestore";
import { Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";


const StatusBadge = ({ status }: { status: string }) => {
    let variant: "default" | "secondary" | "destructive" = "secondary";
    if (status === 'completed') variant = 'default';
    if (status === 'cancelled') variant = 'destructive';
    
    return <Badge variant={variant}>{status.replace('-', ' ')}</Badge>
}

const VendorOrderStatusButton = ({ order, vendor, onStatusChange }: { order: any, vendor: any, onStatusChange: (orderId: string, newStatus: string) => void }) => {
    const [isLoading, setIsLoading] = useState(false);
    const firestore = useFirestore();
    const { toast } = useToast();

    const handleUpdate = async (newStatus: string) => {
        setIsLoading(true);
        try {
            if (newStatus === 'ready-for-pickup' && vendor) {
                const availableOrderRef = doc(firestore, 'availableOrders', order.id);
                const orderWithVendorInfo = {
                    ...order,
                    status: newStatus,
                    vendorName: vendor.name,
                    vendorAddress: vendor.address,
                };
                await setDoc(availableOrderRef, orderWithVendorInfo);
            }
            onStatusChange(order.id, newStatus);
        } catch (error) {
            console.error("Error updating order status:", error);
            toast({
                variant: "destructive",
                title: "Update Failed",
                description: "Could not make the order available for pickup. Please try again."
            });
        } finally {
            setIsLoading(false);
        }
    }

    switch (order.status) {
        case 'new':
            return (
                <Button onClick={() => handleUpdate('in-progress')} disabled={isLoading} size="sm">
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Accept Order
                </Button>
            );
        case 'in-progress':
            return (
                <Button onClick={() => handleUpdate('ready-for-pickup')} disabled={isLoading} size="sm">
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Ready for Pickup
                </Button>
            );
        case 'ready-for-pickup':
            return (
                <Button variant="outline" disabled size="sm">Awaiting Rider</Button>
            );
        default:
            return <StatusBadge status={order.status} />;
    }
};

export default function OrdersPage() {
    const { user } = useUser();
    const firestore = useFirestore();

    const vendorRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return doc(firestore, `vendors`, user.uid);
    }, [user, firestore]);

    const ordersQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return query(
            collection(firestore, `vendors/${user.uid}/orders`),
            orderBy('createdAt', 'desc')
        );
    }, [user, firestore]);

    const { data: vendor, isLoading: isVendorLoading } = useDoc(vendorRef);
    const { data: orders, isLoading: isOrdersLoading } = useCollection(ordersQuery);

    const handleStatusChange = (orderId: string, newStatus: string) => {
      if (!user || !firestore) return;
      
      const vendorOrderRef = doc(firestore, 'vendors', user.uid, 'orders', orderId);
      updateDocumentNonBlocking(vendorOrderRef, { status: newStatus });

      if (orders) {
        const order = orders.find(o => o.id === orderId);
        if (order) {
            const customerOrderRef = doc(firestore, 'customers', order.customerId, 'orders', orderId);
            updateDocumentNonBlocking(customerOrderRef, { status: newStatus });
        }
      }
    };
    
    const isLoading = isOrdersLoading || isVendorLoading;

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold font-headline">Orders</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Manage Your Orders</CardTitle>
                    <CardDescription>View and manage all incoming, in-progress, and completed orders.</CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                         <div className="flex justify-center items-center h-40">
                            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Order ID</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Customer</TableHead>
                                    <TableHead className="text-right">Amount</TableHead>
                                    <TableHead className="w-[180px] text-center">Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {orders && orders.length > 0 ? (
                                    orders.map((order) => (
                                        <TableRow key={order.id}>
                                            <TableCell className="font-medium">#{order.id.substring(0, 7)}</TableCell>
                                            <TableCell>{new Date(order.createdAt.seconds * 1000).toLocaleDateString()}</TableCell>
                                            <TableCell>Customer #{order.customerId.substring(0, 5)}</TableCell>
                                            <TableCell className="text-right">${order.total.toFixed(2)}</TableCell>
                                            <TableCell className="text-center">
                                               <VendorOrderStatusButton order={order} vendor={vendor} onStatusChange={handleStatusChange} />
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={5} className="h-24 text-center">
                                            You haven't received any orders yet.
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
