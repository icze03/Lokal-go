'use client';

import { useCollection, useFirestore, useUser, useMemoFirebase, useDoc, errorEmitter, FirestorePermissionError } from "@/firebase";
import { collection, query, orderBy, doc, writeBatch } from "firebase/firestore";
import { Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import Image from "next/image";


const StatusBadge = ({ status }: { status: string }) => {
    let variant: "default" | "secondary" | "destructive" = "secondary";
    if (status === 'completed') variant = 'default';
    if (status === 'cancelled') variant = 'destructive';
    
    return <Badge variant={variant}>{status.replace('-', ' ')}</Badge>
}

function OrderDetailsDialog({ order, vendor }: { order: any, vendor: any }) {
    const [isUpdating, setIsUpdating] = useState(false);
    const [open, setOpen] = useState(false);
    const firestore = useFirestore();
    const { toast } = useToast();
    const { user } = useUser();

    const orderItemsQuery = useMemoFirebase(() => {
        if (!firestore || !order) return null;
        return collection(firestore, `customers/${order.customerId}/orders/${order.id}/orderItems`);
    }, [firestore, order]);

    const { data: orderItems, isLoading: itemsLoading } = useCollection(orderItemsQuery);

    const handleUpdate = async (newStatus: string) => {
        if (!firestore || !user) return;
        setIsUpdating(true);
        
        const batch = writeBatch(firestore);

        const vendorOrderRef = doc(firestore, 'vendors', user.uid, 'orders', order.id);
        batch.update(vendorOrderRef, { status: newStatus });

        const customerOrderRef = doc(firestore, 'customers', order.customerId, 'orders', order.id);
        batch.update(customerOrderRef, { status: newStatus });
        
        let availableOrderData;
        if (newStatus === 'ready-for-pickup') {
            if (!vendor?.name || !vendor?.address) {
                toast({
                    title: "Profile Incomplete",
                    description: "Your store name or address is missing. Please update your profile in Settings for riders to see it.",
                });
            }
            const availableOrderRef = doc(firestore, 'availableOrders', order.id);
            availableOrderData = {
                ...order,
                status: newStatus,
                vendorName: vendor?.name || 'Unknown Vendor',
                vendorAddress: vendor?.address || 'Address Not Available',
            };
            batch.set(availableOrderRef, availableOrderData);
        }

        try {
            await batch.commit();
            toast({
                title: "Status Updated",
                description: `Order #${order.id.substring(0,7)} is now ${newStatus.replace('-', ' ')}.`,
            });
        } catch (error) {
            console.error("Error updating order status:", error);

            const permissionError = new FirestorePermissionError({
                path: `batch write involving vendors/${user.uid}/orders/${order.id}`, // Best guess path
                operation: 'write',
                requestResourceData: { 
                    vendorOrderUpdate: { status: newStatus },
                    customerOrderUpdate: { status: newStatus },
                    availableOrderCreate: availableOrderData 
                },
            });
            errorEmitter.emit('permission-error', permissionError);

            toast({
                variant: "destructive",
                title: "Update Failed",
                description: "Could not update order status. Please check permissions."
            });
        } finally {
            setIsUpdating(false);
            if (newStatus === 'ready-for-pickup') {
                setOpen(false);
            }
        }
    };

    const renderActionButton = () => {
        switch (order.status) {
            case 'new':
                return (
                    <Button onClick={() => handleUpdate('in-progress')} disabled={isUpdating}>
                        {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Accept Order
                    </Button>
                );
            case 'in-progress':
                return (
                    <Button onClick={() => handleUpdate('ready-for-pickup')} disabled={isUpdating}>
                        {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Ready for Pickup
                    </Button>
                );
            case 'ready-for-pickup':
                return <Button variant="outline" disabled>Awaiting Rider</Button>;
            default:
                // For 'completed', 'cancelled', 'out-for-delivery' etc. don't show a button.
                return null;
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">Manage</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Order #{order.id.substring(0, 7)}</DialogTitle>
                    <DialogDescription>
                        From {order.customerName || `Customer #${order.customerId.substring(0,5)}`} on {new Date(order.createdAt.seconds * 1000).toLocaleDateString()}
                    </DialogDescription>
                </DialogHeader>
                {itemsLoading ? (
                    <div className="flex justify-center items-center h-40">
                        <Loader2 className="h-8 w-8 animate-spin" />
                    </div>
                ) : (
                    <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[64px] hidden sm:table-cell">Item</TableHead>
                                    <TableHead>Product</TableHead>
                                    <TableHead className="text-center">Qty</TableHead>
                                    <TableHead className="text-right">Price</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {orderItems && orderItems.map((item: any) => (
                                    <TableRow key={item.id}>
                                        <TableCell className="hidden sm:table-cell">
                                            <Image 
                                                src={item.imageUrl} 
                                                alt={item.name} 
                                                width={64} 
                                                height={64} 
                                                className="rounded-md object-cover"
                                            />
                                        </TableCell>
                                        <TableCell className="font-medium">{item.name}</TableCell>
                                        <TableCell className="text-center">{item.quantity}</TableCell>
                                        <TableCell className="text-right">₱{item.price.toFixed(2)}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                )}
                <DialogFooter className="sm:justify-between items-center pt-4 border-t gap-2">
                    <div className="font-bold text-lg">
                        Total: ₱{order.total.toFixed(2)}
                    </div>
                    <div className="flex items-center gap-2">
                        {renderActionButton()}
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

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
                                    <TableHead className="hidden sm:table-cell">Date</TableHead>
                                    <TableHead className="hidden md:table-cell">Customer</TableHead>
                                    <TableHead>Items</TableHead>
                                    <TableHead>Amount</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {orders && orders.length > 0 ? (
                                    orders.map((order) => (
                                        <TableRow key={order.id}>
                                            <TableCell className="font-medium">#{order.id.substring(0, 7)}</TableCell>
                                            <TableCell className="hidden sm:table-cell">{new Date(order.createdAt.seconds * 1000).toLocaleDateString()}</TableCell>
                                            <TableCell className="hidden md:table-cell">{order.customerName || `Customer #${order.customerId.substring(0, 5)}`}</TableCell>
                                            <TableCell>
                                                {order.itemsSummary && order.itemsSummary.length > 0 ? (
                                                    <div className="text-xs text-muted-foreground">
                                                        <span>{order.itemsSummary[0].quantity}x {order.itemsSummary[0].name}</span>
                                                        {order.itemsSummary.length > 1 && (
                                                            <span className="font-medium"> +{order.itemsSummary.length - 1} more</span>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-muted-foreground">N/A</span>
                                                )}
                                            </TableCell>
                                            <TableCell>₱{order.total.toFixed(2)}</TableCell>
                                            <TableCell>
                                                <StatusBadge status={order.status} />
                                            </TableCell>
                                            <TableCell className="text-right">
                                               <OrderDetailsDialog order={order} vendor={vendor} />
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={7} className="h-24 text-center">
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
