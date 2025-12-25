'use client';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
  } from "@/components/ui/card"
  import { Loader2 } from "lucide-react"
  import { useCollection, useDoc, useFirestore, useUser, useMemoFirebase } from "@/firebase";
  import { collection, doc } from "firebase/firestore";
  import { Button } from "@/components/ui/button";
  import Link from "next/link";
  import Image from "next/image";

  export default function CustomerDashboardPage() {
    const { user } = useUser();
    const firestore = useFirestore();

    const customerRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return doc(firestore, "customers", user.uid);
    }, [firestore, user]);

    const vendorsQuery = useMemoFirebase(() => {
        if(!firestore) return null;
        return collection(firestore, "vendors");
    }, [firestore]);

    const { data: customer, isLoading: isCustomerLoading } = useDoc(customerRef);
    const { data: vendors, isLoading: isVendorsLoading } = useCollection(vendorsQuery);

    const isLoading = isCustomerLoading || isVendorsLoading;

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
                {vendors && vendors.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {vendors.map((vendor) => (
                            <Card key={vendor.id} className="flex flex-col">
                                <CardHeader>
                                    <CardTitle>{vendor.name}</CardTitle>
                                    <CardDescription>{vendor.description || 'No description available.'}</CardDescription>
                                </CardHeader>
                                <CardContent className="flex-grow" />
                                <div className="p-6 pt-0">
                                    <Button className="w-full" asChild>
                                        <Link href={`/dashboard/customer/vendors/${vendor.id}`}>View Menu</Link>
                                    </Button>
                                </div>
                            </Card>
                        ))}
                    </div>
                ) : (
                    <p>No vendors are available at the moment. Please check back later.</p>
                )}
            </CardContent>
        </Card>
      </div>
    )
  }
