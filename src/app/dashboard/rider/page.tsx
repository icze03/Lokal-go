'use client';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
  } from "@/components/ui/card"
  import { Loader2 } from "lucide-react"
  import { useDoc, useFirestore, useUser, useMemoFirebase } from "@/firebase";
  import { doc } from "firebase/firestore";

  export default function RiderDashboardPage() {
    const { user } = useUser();
    const firestore = useFirestore();

    const riderRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return doc(firestore, "riders", user.uid);
    }, [firestore, user]);

    const { data: rider, isLoading } = useDoc(riderRef);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-full">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        )
    }

    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold font-headline">
            {rider ? `Welcome, ${rider.firstName}!` : "Rider Dashboard"}
        </h1>
        <Card>
            <CardHeader>
                <CardTitle>Available Orders</CardTitle>
                <CardDescription>Find orders nearby that are ready for pickup.</CardDescription>
            </CardHeader>
            <CardContent>
                <p>A list of available orders will appear here.</p>
            </CardContent>
        </Card>
      </div>
    )
  }
