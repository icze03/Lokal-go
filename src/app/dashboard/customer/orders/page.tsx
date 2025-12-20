import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function CustomerOrdersPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold font-headline">My Orders</h1>
      <Card>
        <CardHeader>
          <CardTitle>Your Order History</CardTitle>
          <CardDescription>View your past and current orders.</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Order history will be displayed here.</p>
        </CardContent>
      </Card>
    </div>
  );
}
