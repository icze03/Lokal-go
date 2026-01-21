'use client';

import { useCollection, useDoc, useFirestore, useMemoFirebase, useUser } from "@/firebase";
import { collection, doc } from "firebase/firestore";
import { Loader2, ShoppingCart } from "lucide-react";
import Image from "next/image";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useParams } from "next/navigation";
import { useCart } from "@/context/cart-context";
import { useToast } from "@/hooks/use-toast";
import { useMemo } from "react";

export default function VendorMenuPage() {
    const params = useParams();
    const vendorId = params.vendorId as string;
    const firestore = useFirestore();
    const { addItem, cart } = useCart();
    const { toast } = useToast();
    const { user } = useUser();

    const customerRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return doc(firestore, "customers", user.uid);
    }, [firestore, user]);
    const { data: customer } = useDoc(customerRef);

    const vendorRef = useMemoFirebase(() => {
        if (!firestore || !vendorId) return null;
        return doc(firestore, 'vendors', vendorId);
    }, [firestore, vendorId]);

    const productsQuery = useMemoFirebase(() => {
        if (!firestore || !vendorId) return null;
        return collection(firestore, `vendors/${vendorId}/products`);
    }, [firestore, vendorId]);

    const { data: vendor, isLoading: isVendorLoading } = useDoc(vendorRef);
    const { data: products, isLoading: areProductsLoading } = useCollection(productsQuery);

    const activeProducts = useMemo(() => {
        return products?.filter(p => p.status === 'Active');
    }, [products]);

    const handleAddToCart = (product: any) => {
        // Prevent adding items from different vendors
        if (cart.length > 0 && cart[0].vendorId !== product.vendorId) {
            toast({
                variant: "destructive",
                title: "Cannot mix vendors",
                description: "You can only order from one vendor at a time. Please clear your cart first.",
            });
            return;
        }
        addItem({ ...product, quantity: 1, customerAddress: customer?.address || '' });
        toast({
            title: "Added to cart",
            description: `"${product.name}" has been added to your cart.`,
        });
    }

    const isLoading = isVendorLoading || areProductsLoading;

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-full">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    if (!vendor) {
        return <div>Vendor not found.</div>;
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold font-headline">{vendor.name}'s Menu</h1>
            <p className="text-muted-foreground">{vendor.description}</p>
            
            {activeProducts && activeProducts.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {activeProducts.map((product) => (
                        <Card key={product.id} className="flex flex-col">
                            {product.imageUrl && (
                                <div className="relative w-full aspect-square">
                                    <Image
                                        src={product.imageUrl}
                                        alt={product.name}
                                        fill
                                        className="object-cover rounded-t-lg"
                                        data-ai-hint="food item"
                                    />
                                </div>
                            )}
                            <CardHeader>
                                <CardTitle>{product.name}</CardTitle>
                                <CardDescription>{product.description}</CardDescription>
                            </CardHeader>
                            <CardContent className="flex-grow">
                                <p className="text-lg font-semibold">₱{product.price.toFixed(2)}</p>
                            </CardContent>
                            <CardFooter>
                                <Button className="w-full" onClick={() => handleAddToCart(product)}>
                                    <ShoppingCart className="mr-2 h-4 w-4" />
                                    Add to Cart
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            ) : (
                <Card className="mt-6">
                    <CardContent className="p-8 text-center">
                        <p className="text-muted-foreground">This vendor has not added any products yet. Please check back later.</p>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
