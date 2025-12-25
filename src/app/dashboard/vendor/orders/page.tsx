'use client';

import { useCollection, useFirestore, useUser, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy } from "firebase/firestore";
import { Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { doc } from "firebase/firestore";


const StatusBadge = ({ status }: { status: string }) => {
    let variant: "default" | "secondary" | "destructive" = "secondary";
    if (status === 'completed') variant = 'default';
    if (status === 'cancelled') variant = 'destructive';
    
    return <Badge variant={variant}>{status}</Badge>
}

export default function OrdersPage() {
    const { user } = useUser();
    const firestore = useFirestore();

    const ordersQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return query(
            collection(firestore, `vendors/${user.uid}/orders`),
            orderBy('createdAt', 'desc')
        );
    }, [user, firestore]);

    const { data: orders, isLoading } = useCollection(ordersQuery);

    const handleStatusChange = (orderId: string, newStatus: string) => {
      if (!user || !firestore) return;
      
      // We need to update both the vendor's copy and the customer's copy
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
                                    <TableHead>Status</TableHead>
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
                                            <TableCell>
                                                <Select
                                                  defaultValue={order.status}
                                                  onValueChange={(newStatus) => handleStatusChange(order.id, newStatus)}
                                                >
                                                  <SelectTrigger className="w-[180px]">
                                                    <SelectValue placeholder={<StatusBadge status={order.status} />} />
                                                  </SelectTrigger>
                                                  <SelectContent>
                                                    <SelectItem value="new">New</SelectItem>
                                                    <SelectItem value="in-progress">In Progress</SelectItem>
                                                    <SelectItem value="ready-for-pickup">Ready for Pickup</SelectItem>
                                                    <SelectItem value="out-for-delivery">Out for Delivery</SelectItem>
                                                    <SelectItem value="completed">Completed</SelectItem>
                                                    <SelectItem value="cancelled">Cancelled</SelectItem>
                                                  </SelectContent>
                                                </Select>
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