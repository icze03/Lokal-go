'use client';

import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, collectionGroup, query } from "firebase/firestore";
import { useMemo } from "react";
import { Loader2, DollarSign, ShoppingCart } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip } from "recharts";
import { ChartTooltipContent, ChartContainer } from "@/components/ui/chart";

type Vendor = {
    id: string;
    name: string;
    [key: string]: any;
};

type Order = {
    id: string;
    vendorId: string;
    total: number;
    [key: string]: any;
};

export default function AdminAnalyticsPage() {
    const firestore = useFirestore();

    // 1. Fetch all vendors to map vendorId to vendor name
    const vendorsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'vendors');
    }, [firestore]);

    // 2. Fetch all orders using a collection group query
    const ordersQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collectionGroup(firestore, 'orders'));
    }, [firestore]);

    const { data: vendors, isLoading: vendorsLoading } = useCollection<Vendor>(vendorsQuery);
    const { data: orders, isLoading: ordersLoading } = useCollection<Order>(ordersQuery);

    const isLoading = vendorsLoading || ordersLoading;

    // 3. Process data for the chart
    const chartData = useMemo(() => {
        if (!vendors || !orders) return [];

        const vendorMap = new Map<string, string>();
        vendors.forEach(v => vendorMap.set(v.id, v.name));

        const productivityData: { [vendorId: string]: { orders: number; revenue: number } } = {};

        orders.forEach(order => {
            if (!productivityData[order.vendorId]) {
                productivityData[order.vendorId] = { orders: 0, revenue: 0 };
            }
            productivityData[order.vendorId].orders += 1;
            productivityData[order.vendorId].revenue += order.total;
        });

        return Object.entries(productivityData)
            .map(([vendorId, data]) => ({
                vendor: vendorMap.get(vendorId) || `Unknown Vendor (${vendorId.substring(0, 5)})`,
                orders: data.orders,
                revenue: data.revenue,
            }))
            .sort((a, b) => b.orders - a.orders); // Sort by most orders

    }, [vendors, orders]);
    
    const totalRevenue = useMemo(() => {
        if (!orders) return 0;
        return orders.reduce((acc, order) => acc + order.total, 0);
    }, [orders]);

    const totalOrders = useMemo(() => {
        if (!orders) return 0;
        return orders.length;
    }, [orders]);

    if (isLoading) {
        return (
            <div className="flex h-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <h1 className="font-headline text-3xl font-bold">Vendor Analytics</h1>
            
            <div className="grid gap-4 md:grid-cols-2">
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Revenue (All Vendors)</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">₱{totalRevenue.toFixed(2)}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Orders (All Vendors)</CardTitle>
                        <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalOrders}</div>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Vendor Productivity by Orders</CardTitle>
                    <CardDescription>
                        A summary of the total number of orders for each vendor.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {chartData.length > 0 ? (
                        <ChartContainer config={{
                            orders: {
                                label: "Orders",
                                color: "hsl(var(--primary))",
                            },
                        }} className="h-[400px] w-full">
                            <BarChart accessibilityLayer data={chartData} margin={{ top: 5, right: 20, bottom: 40, left: 0 }}>
                                <CartesianGrid vertical={false} />
                                <XAxis
                                    dataKey="vendor"
                                    tickLine={false}
                                    axisLine={false}
                                    tickMargin={8}
                                    angle={-45}
                                    textAnchor="end"
                                    interval={0}
                                    height={80}
                                    tickFormatter={(value) => value.slice(0, 15)}
                                />
                                <YAxis />
                                <Tooltip
                                    cursor={false}
                                    content={<ChartTooltipContent indicator="dot" />}
                                />
                                <Bar dataKey="orders" fill="var(--color-orders)" radius={4} />
                            </BarChart>
                        </ChartContainer>
                    ) : (
                        <div className="flex h-40 items-center justify-center text-muted-foreground">
                            No order data available to display analytics.
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
