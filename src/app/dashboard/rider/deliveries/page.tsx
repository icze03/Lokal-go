import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function RiderDeliveriesPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold font-headline">My Deliveries</h1>
      <Card>
        <CardHeader>
          <CardTitle>Your Delivery History</CardTitle>
          <CardDescription>View your active and completed deliveries.</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Your delivery history will be displayed here.</p>
        </CardContent>
      </Card>
    </div>
  );
}
