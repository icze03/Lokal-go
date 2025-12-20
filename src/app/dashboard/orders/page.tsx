import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function OrdersPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold font-headline">Orders</h1>
      <Card>
        <CardHeader>
          <CardTitle>Manage Your Orders</CardTitle>
          <CardDescription>View and manage all incoming, in-progress, and completed orders.</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Order management interface will be displayed here.</p>
        </CardContent>
      </Card>
    </div>
  );
}
