'use client';

import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collectionGroup, query, where, doc, updateDoc } from "firebase/firestore";
import { Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import { useState, useMemo } from "react";

type ProductApproval = {
    id: string;
    vendorId: string;
    name: string;
    price: number;
    status: string;
    imageUrl: string;
};

export default function AdminProductApprovalsPage() {
    const firestore = useFirestore();
    const { toast } = useToast();
    const [updatingId, setUpdatingId] = useState<string | null>(null);

    const allProductsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        // Query the entire 'products' collection group without a 'where' clause
        // to avoid the need for a composite index.
        return query(collectionGroup(firestore, 'products'));
    }, [firestore]);

    // This hook fetches all products.
    const { data: allProducts, isLoading, error } = useCollection<ProductApproval>(allProductsQuery);

    // Filter the products on the client-side to get only the pending ones.
    const products = useMemo(() => {
        if (!allProducts) return null;
        return allProducts.filter(p => p.status === 'pending');
    }, [allProducts]);

    const handleUpdateStatus = async (product: ProductApproval, newStatus: 'Active' | 'Archived') => {
        if (!firestore) return;
        setUpdatingId(product.id);
        const productRef = doc(firestore, 'vendors', product.vendorId, 'products', product.id);
        try {
            await updateDoc(productRef, { status: newStatus });
            toast({
                title: "Product Status Updated",
                description: `The product "${product.name}" has been ${newStatus === 'Active' ? 'approved' : 'archived'}.`,
            });
        } catch (e) {
            console.error("Error updating product status:", e);
            toast({
                variant: "destructive",
                title: "Update Failed",
                description: "Could not update the product status.",
            });
        } finally {
            setUpdatingId(null);
        }
    };

    if (error) {
        // You might need to create an index for this query. The error message in the console will guide you.
        console.error("Firestore Error:", error.message);
        return (
             <Card>
                <CardHeader>
                    <CardTitle className="text-destructive">Query Error</CardTitle>
                </CardHeader>
                <CardContent>
                    <p>There was an error fetching pending products. You might need to create a composite index in Firestore.</p>
                    <p className="text-sm text-muted-foreground mt-2">Check the browser console for a link to create the required index.</p>
                </CardContent>
             </Card>
        )
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold font-headline">Product Approvals</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Pending Products</CardTitle>
                    <CardDescription>Review and approve new products submitted by vendors.</CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex justify-center items-center h-40">
                            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="hidden w-[100px] sm:table-cell">Image</TableHead>
                                    <TableHead>Product Name</TableHead>
                                    <TableHead>Vendor ID</TableHead>
                                    <TableHead className="text-right">Price</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {products && products.length > 0 ? (
                                    products.map((product) => (
                                        <TableRow key={product.id}>
                                            <TableCell className="hidden sm:table-cell">
                                                <Image
                                                    alt={product.name}
                                                    className="aspect-square rounded-md object-cover"
                                                    height="64"
                                                    src={product.imageUrl}
                                                    width="64"
                                                />
                                            </TableCell>
                                            <TableCell className="font-medium">{product.name}</TableCell>
                                            <TableCell className="text-muted-foreground text-xs">{product.vendorId}</TableCell>
                                            <TableCell className="text-right">₱{product.price.toFixed(2)}</TableCell>
                                            <TableCell className="text-right space-x-2">
                                                <Button
                                                    size="sm"
                                                    onClick={() => handleUpdateStatus(product, 'Active')}
                                                    disabled={updatingId === product.id}
                                                >
                                                     {updatingId === product.id && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                                    Approve
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="destructive"
                                                    onClick={() => handleUpdateStatus(product, 'Archived')}
                                                     disabled={updatingId === product.id}
                                                >
                                                     {updatingId === product.id && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                                    Reject
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={5} className="h-24 text-center">
                                            No pending products to review.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
