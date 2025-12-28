'use client';

import { useCollection, useDoc, useFirestore, useUser, useMemoFirebase } from "@/firebase";
import { collection, doc } from "firebase/firestore";
import { Loader2 } from "lucide-react";
import Image from "next/image";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { useParams, notFound } from "next/navigation";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

const StatusBadge = ({ status }: { status: string }) => {
    let variant: "default" | "secondary" | "destructive" = "secondary";
    if (status === 'completed') variant = 'default';
    if (status === 'cancelled') variant = 'destructive';
    
    return <Badge variant={variant} className="capitalize">{status.replace('-', ' ')}</Badge>
}

export default function OrderDetailsPage() {
    const params = useParams();
    const orderId = params.orderId as string;
    const { user } = useUser();
    const firestore = useFirestore();

    const orderRef = useMemoFirebase(() => {
        if (!firestore || !user || !orderId) return null;
        return doc(firestore, `customers/${user.uid}/orders`, orderId);
    }, [firestore, user, orderId]);

    const orderItemsQuery = useMemoFirebase(() => {
        if (!orderRef) return null;
        return collection(orderRef, 'orderItems');
    }, [orderRef]);

    const { data: order, isLoading: isOrderLoading } = useDoc(orderRef);
    const { data: orderItems, isLoading: areItemsLoading } = useCollection(orderItemsQuery);

    const isLoading = isOrderLoading || areItemsLoading;

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-full">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    if (!order) {
        return notFound();
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold font-headline">Order #{order.id.substring(0, 7)}</h1>
                    <p className="text-muted-foreground">
                        Placed on {new Date(order.createdAt.seconds * 1000).toLocaleDateString()}
                    </p>
                </div>
                <StatusBadge status={order.status} />
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[80px] hidden sm:table-cell">Item</TableHead>
                                <TableHead>Product</TableHead>
                                <TableHead className="text-center">Qty</TableHead>
                                <TableHead className="text-right hidden sm:table-cell">Price</TableHead>
                                <TableHead className="text-right">Total</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {orderItems && orderItems.map(item => (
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
                                    <TableCell className="text-right hidden sm:table-cell">${item.price.toFixed(2)}</TableCell>
                                    <TableCell className="text-right">${(item.price * item.quantity).toFixed(2)}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
                <CardFooter className="flex flex-col items-end gap-2 bg-secondary/50 p-6">
                    <div className="flex justify-between w-full max-w-xs">
                        <span className="text-muted-foreground">Subtotal</span>
                        <span>${order.total.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between w-full max-w-xs">
                        <span className="text-muted-foreground">Taxes & Fees</span>
                        <span>$0.00</span>
                    </div>
                    <Separator className="my-2 bg-border w-full max-w-xs" />
                    <div className="flex justify-between w-full max-w-xs font-bold text-lg">
                        <span>Total</span>
                        <span>${order.total.toFixed(2)}</span>
                    </div>
                </CardFooter>
            </Card>
        </div>
    );
}
