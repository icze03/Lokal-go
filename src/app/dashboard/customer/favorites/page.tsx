import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function CustomerFavoritesPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold font-headline">Favorite Vendors</h1>
      <Card>
        <CardHeader>
          <CardTitle>Your Favorite Vendors</CardTitle>
          <CardDescription>Quickly re-order from your preferred local spots.</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Your list of favorite vendors will be displayed here.</p>
        </CardContent>
      </Card>
    </div>
  );
}
