
'use client';

import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/cart-context";
import Image from "next/image";
import { ScrollArea } from "./ui/scroll-area";
import { Separator } from "./ui/separator";
import { useFirestore, useUser } from "@/firebase";
import { useToast } from "@/hooks/use-toast";
import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { collection, doc, serverTimestamp, writeBatch } from "firebase/firestore";
import { FirestorePermissionError } from "@/firebase/errors";
import { errorEmitter } from "@/firebase/error-emitter";

export function CartSheet({ children }: { children: React.ReactNode }) {
  const { cart, removeItem, updateItemQuantity, clearCart } = useCart();
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  
  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const handleCheckout = async () => {
    if (!user || !firestore) {
        toast({
            variant: "destructive",
            title: "Not logged in",
            description: "You must be logged in to place an order.",
        });
        return;
    }

    if (cart.length === 0) {
        toast({
            variant: "destructive",
            title: "Cart is empty",
            description: "You cannot checkout with an empty cart.",
        });
        return;
    }
    
    startTransition(async () => {
        const vendorId = cart[0].vendorId;
        const batch = writeBatch(firestore);

        // 1. Create the customer's order document
        const customerOrderRef = doc(collection(firestore, `customers/${user.uid}/orders`));
        const orderData = {
            id: customerOrderRef.id,
            customerId: user.uid,
            vendorId: vendorId,
            total: subtotal,
            status: 'new',
            createdAt: serverTimestamp(), // Use server timestamp for consistency
        };
        batch.set(customerOrderRef, orderData);

        // 2. Create the items in the customer's order subcollection
        const orderItemsCollectionRef = collection(customerOrderRef, 'orderItems');
        cart.forEach(item => {
            const orderItemRef = doc(orderItemsCollectionRef);
            batch.set(orderItemRef, {
                id: orderItemRef.id,
                orderId: customerOrderRef.id,
                productId: item.id,
                quantity: item.quantity,
                price: item.price,
                name: item.name,
                imageUrl: item.imageUrl,
            });
        });

        // 3. Denormalize the order for the vendor
        const vendorOrderRef = doc(firestore, `vendors/${vendorId}/orders/${customerOrderRef.id}`);
        batch.set(vendorOrderRef, orderData);
        
        batch.commit()
            .then(() => {
                toast({
                    title: "Order Placed!",
                    description: "Your order has been successfully placed.",
                });
                clearCart();
                setOpen(false);
                router.push('/dashboard/customer/orders'); // Redirect on success
            })
            .catch(error => {
                console.error("Checkout failed:", error);
                
                // Create a detailed error for debugging security rules
                const permissionError = new FirestorePermissionError({
                    path: `customers/${user.uid}/orders or vendors/${vendorId}/orders`, // Approximate path
                    operation: 'write', // Batch write involves multiple operations
                    requestResourceData: orderData,
                });
                
                // Emit the global error so it's caught by the error overlay
                errorEmitter.emit('permission-error', permissionError);

                toast({
                    variant: "destructive",
                    title: "Checkout Failed",
                    description: "Could not place your order due to a permissions error. Check the error overlay for details.",
                });
            });
    });
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="flex flex-col">
        <SheetHeader>
          <SheetTitle>Your Cart</SheetTitle>
          <SheetDescription>
            Review your items and proceed to checkout.
          </SheetDescription>
        </SheetHeader>

        {cart.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center">
            <p className="text-muted-foreground">Your cart is empty.</p>
            <Button variant="link" className="text-primary" onClick={() => setOpen(false)}>Continue Shopping</Button>
          </div>
        ) : (
          <>
            <ScrollArea className="flex-1 -mx-6">
                <div className="px-6">
                    {cart.map(item => (
                    <div key={item.id} className="flex items-center gap-4 py-4">
                        <Image
                        src={item.imageUrl}
                        alt={item.name}
                        width={64}
                        height={64}
                        className="rounded-md object-cover"
                        />
                        <div className="flex-1">
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-muted-foreground">${item.price.toFixed(2)}</p>
                        </div>
                        <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => updateItemQuantity(item.id, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                        >
                            -
                        </Button>
                        <span>{item.quantity}</span>
                        <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => updateItemQuantity(item.id, item.quantity + 1)}
                        >
                            +
                        </Button>
                        </div>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" onClick={() => removeItem(item.id)}>
                            &times;
                        </Button>
                    </div>
                    ))}
                </div>
            </ScrollArea>

            <SheetFooter className="mt-auto flex flex-col gap-4 !sm:space-x-0">
                <Separator />
                <div className="flex justify-between items-center font-semibold">
                    <span>Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                </div>
                <Button className="w-full" onClick={handleCheckout} disabled={isPending}>
                    {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Proceed to Checkout
                </Button>
                <Button variant="outline" className="w-full" onClick={clearCart}>Clear Cart</Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
