'use client';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
  } from "@/components/ui/card"
  import { Loader2, ShoppingCart } from "lucide-react"
  import { useCollection, useDoc, useFirestore, useUser, useMemoFirebase } from "@/firebase";
  import { collection, doc, query, orderBy, limit, getDocs, where, getDoc } from "firebase/firestore";
  import { Button } from "@/components/ui/button";
  import Link from "next/link";
  import Image from "next/image";
  import { useEffect, useState } from "react";
  import { useCart } from "@/context/cart-context";
  import { useToast } from "@/hooks/use-toast";

  type Product = {
    id: string;
    vendorId: string;
    name: string;
    description: string;
    price: number;
    imageUrl: string;
    status: string;
  };

  export default function CustomerDashboardPage() {
    const { user } = useUser();
    const firestore = useFirestore();
    const { addItem, cart } = useCart();
    const { toast } = useToast();

    // Data for existing sections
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

    // State for different recommendation types
    const [lastOrderItems, setLastOrderItems] = useState<Product[] | null>(null);
    const [popularItems, setPopularItems] = useState<Product[] | null>(null);
    const [loadingRecs, setLoadingRecs] = useState(true);

    // Effect to fetch all recommendations
    useEffect(() => {
      if (!user || !firestore) return;
  
      const fetchAllRecommendations = async () => {
          setLoadingRecs(true);
  
          // 1. Fetch popular items for everyone
          const popularProducts: Product[] = [];
          const popularVendorsQuery = query(collection(firestore, "vendors"), limit(4));
          const vendorsSnapshot = await getDocs(popularVendorsQuery);
          
          for (const vendorDoc of vendorsSnapshot.docs) {
              const productsQuery = query(
                  collection(firestore, `vendors/${vendorDoc.id}/products`),
                  where('status', '==', 'Active'),
                  limit(1)
              );
              const productsSnapshot = await getDocs(productsQuery);
              productsSnapshot.forEach(productDoc => {
                  if(popularProducts.length < 4) {
                      popularProducts.push({ id: productDoc.id, ...productDoc.data() } as Product);
                  }
              });
          }
          setPopularItems(popularProducts);

          // 2. Fetch items from the most recent order for returning users
          const recentOrderQuery = query(
              collection(firestore, `customers/${user.uid}/orders`),
              orderBy('createdAt', 'desc'),
              limit(1)
          );
          const orderSnapshot = await getDocs(recentOrderQuery);
  
          if (!orderSnapshot.empty) {
              const lastOrder = orderSnapshot.docs[0];
              const itemsQuery = query(collection(lastOrder.ref, 'orderItems'));
              const itemsSnapshot = await getDocs(itemsQuery);
              
              const productDetails: Product[] = [];
              for (const itemDoc of itemsSnapshot.docs) {
                  const itemData = itemDoc.data();
                  const productRef = doc(firestore, `vendors/${lastOrder.data().vendorId}/products/${itemData.productId}`);
                  const productSnap = await getDoc(productRef);
                  if (productSnap.exists()) {
                      productDetails.push({ id: productSnap.id, ...productSnap.data() } as Product);
                  }
              }
              setLastOrderItems(productDetails);
          }
          
          setLoadingRecs(false);
      };
  
      fetchAllRecommendations();
  }, [user, firestore]);

    const handleAddToCart = (product: Product) => {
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

    const isLoading = isCustomerLoading || isVendorsLoading;

    if (isLoading && loadingRecs) {
        return (
            <div className="flex items-center justify-center h-full">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        )
    }

    return (
      <div className="space-y-8">
        <h1 className="text-3xl font-bold font-headline">
            {customer ? `Welcome, ${customer.firstName}!` : "Customer Dashboard"}
        </h1>
        
        {/* Personalized Recommendations Section */}
        {loadingRecs === false && lastOrderItems && lastOrderItems.length > 0 && (
             <Card>
                <CardHeader>
                    <CardTitle>Based on Your Last Order</CardTitle>
                    <CardDescription>
                    Quickly re-order items from your previous purchase.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {lastOrderItems.map((product) => (
                        <Card key={product.id} className="flex flex-col">
                            <div className="relative w-full aspect-square">
                                <Image
                                    src={product.imageUrl}
                                    alt={product.name}
                                    fill
                                    className="object-cover rounded-t-lg"
                                    data-ai-hint="food item"
                                />
                            </div>
                            <CardHeader>
                                <CardTitle>{product.name}</CardTitle>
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
                </CardContent>
            </Card>
        )}

        {/* Popular Items Section */}
        <Card>
            <CardHeader>
                <CardTitle>Popular on LokalGo</CardTitle>
                <CardDescription>
                    Check out some of the top-rated items on our platform.
                </CardDescription>
            </CardHeader>
            <CardContent>
              {loadingRecs ? (
                 <div className="flex items-center justify-center h-40">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : popularItems && popularItems.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {popularItems.map((product) => (
                    <Card key={product.id} className="flex flex-col">
                      <div className="relative w-full aspect-square">
                          <Image
                              src={product.imageUrl}
                              alt={product.name}
                              fill
                              className="object-cover rounded-t-lg"
                              data-ai-hint="food item"
                          />
                      </div>
                      <CardHeader>
                          <CardTitle>{product.name}</CardTitle>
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
                <p className="text-muted-foreground text-center py-8">No popular items to show right now.</p>
              )}
            </CardContent>
        </Card>

        {/* Browse Vendors Section */}
        <Card>
            <CardHeader>
                <CardTitle>Start a New Order</CardTitle>
                <CardDescription>Browse all local vendors and find your next meal.</CardDescription>
            </CardHeader>
            <CardContent>
                {isVendorsLoading ? (
                    <div className="flex items-center justify-center h-40">
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    </div>
                ) : vendors && vendors.length > 0 ? (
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
    