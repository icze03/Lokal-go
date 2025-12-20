import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold font-headline">Settings</h1>
      <Card>
        <CardHeader>
          <CardTitle>Your Account Settings</CardTitle>
          <CardDescription>Manage your profile, store information, and payment settings.</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Settings management interface will be displayed here.</p>
        </CardContent>
      </Card>
    </div>
  );
}
