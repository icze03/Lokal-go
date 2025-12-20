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

  export default function CustomerDashboardPage() {
    const { user } = useUser();
    const firestore = useFirestore();

    const customerRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return doc(firestore, "customers", user.uid);
    }, [firestore, user]);

    const { data: customer, isLoading } = useDoc(customerRef);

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
            {customer ? `Welcome, ${customer.firstName}!` : "Customer Dashboard"}
        </h1>
        <Card>
            <CardHeader>
                <CardTitle>Start a New Order</CardTitle>
                <CardDescription>Browse local vendors and find your next meal.</CardDescription>
            </CardHeader>
            <CardContent>
                <p>Vendor listing will be here.</p>
            </CardContent>
        </Card>
      </div>
    )
  }
