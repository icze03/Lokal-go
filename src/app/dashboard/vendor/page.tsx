'use client';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
  } from "@/components/ui/card"
import { DollarSign, CreditCard, Activity, Loader2 } from "lucide-react"
import { useCollection, useDoc, useFirestore, useUser, useMemoFirebase } from "@/firebase";
import { collection, doc, query, orderBy, limit } from "firebase/firestore";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useMemo } from "react";

  export default function VendorDashboardPage() {
    const { user } = useUser();
    const firestore = useFirestore();

    const vendorRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return doc(firestore, "vendors", user.uid);
    }, [firestore, user]);

    const { data: vendor, isLoading: isVendorLoading } = useDoc(vendorRef);

    const ordersQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return query(
          collection(firestore, `vendors/${user.uid}/orders`), 
          orderBy('createdAt', 'desc')
        );
    }, [user, firestore]);

    const recentOrdersQuery = useMemoFirebase(() => {
      if (!user || !firestore) return null;
      return query(
        collection(firestore, `vendors/${user.uid}/orders`), 
        orderBy('createdAt', 'desc'),
        limit(5)
      );
    }, [user, firestore]);

    const { data: orders, isLoading: isOrdersLoading } = useCollection(ordersQuery);
    const { data: recentOrders, isLoading: isRecentOrdersLoading } = useCollection(recentOrdersQuery);

    const dashboardData = useMemo(() => {
      if (!orders) {
        return {
          totalRevenue: 0,
          totalSales: 0,
          activeOrders: 0,
          revenueChange: 0,
        };
      }

      const totalRevenue = orders.reduce((acc, order) => acc + order.total, 0);
      const totalSales = orders.length;
      const activeOrders = orders.filter(order => order.status === 'in-progress' || order.status === 'new').length;

      // Placeholder for change calculation
      const revenueChange = 20.1;

      return { totalRevenue, totalSales, activeOrders, revenueChange };
    }, [orders]);


    const isLoading = isVendorLoading || isOrdersLoading || isRecentOrdersLoading;

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-full">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        )
    }

    if (vendor && vendor.status === 'pending') {
        return (
            <div className="flex items-center justify-center h-full">
                <Card className="max-w-lg text-center">
                    <CardHeader>
                        <CardTitle>Account Pending Approval</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>Your vendor account is currently under review by our administrators. You will be able to access your dashboard once your account is approved. Thank you for your patience.</p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (vendor && vendor.status === 'suspended') {
        return (
            <div className="flex items-center justify-center h-full">
                 <Card className="max-w-lg text-center">
                    <CardHeader>
                        <CardTitle>Account Suspended</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>Your vendor account has been suspended. Please contact support for more information.</p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold font-headline">
            {vendor ? `${vendor.name}'s Dashboard` : "Vendor Dashboard"}
        </h1>
        
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                    Total Revenue
                </CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                <div className="text-2xl font-bold">₱{dashboardData.totalRevenue.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground">
                    +{dashboardData.revenueChange}% from last month
                </p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Sales</CardTitle>
                <CreditCard className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                <div className="text-2xl font-bold">+{dashboardData.totalSales}</div>
                <p className="text-xs text-muted-foreground">
                    Total orders
                </p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                    Active Orders
                </CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                <div className="text-2xl font-bold">{dashboardData.activeOrders}</div>
                <p className="text-xs text-muted-foreground">
                    Currently in progress
                </p>
                </CardContent>
            </Card>
        </div>
        <Card>
            <CardHeader>
                <CardTitle>Recent Orders</CardTitle>
                <CardDescription>A list of your 5 most recent orders.</CardDescription>
            </CardHeader>
            <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden md:table-cell">Date</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentOrders && recentOrders.length > 0 ? (
                  recentOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell>
                        <div className="font-medium">{order.customerName || `Customer #${order.customerId.substring(0,5)}`}</div>
                      </TableCell>
                      <TableCell>
                        <Badge className="text-xs" variant={order.status === 'completed' ? 'default' : 'secondary'}>
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {new Date(order.createdAt.seconds * 1000).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">₱{order.total.toFixed(2)}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                      No recent orders.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
            </CardContent>
        </Card>
      </div>
    )
  }
  
