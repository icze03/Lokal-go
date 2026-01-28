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
import { collection, doc, getDoc, serverTimestamp, setDoc, writeBatch } from "firebase/firestore";
import { FirestorePermissionError } from "@/firebase/errors";
import { errorEmitter } from "@/firebase/error-emitter";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";

export function CartSheet({ children }: { children: React.ReactNode }) {
  const { cart, removeItem, updateItemQuantity, clearCart } = useCart();
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [noteToRider, setNoteToRider] = useState("");
  const [landmark, setLandmark] = useState("");
  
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

        // Fetch vendor data to get the name and address
        const vendorDocRef = doc(firestore, 'vendors', vendorId);
        const vendorSnap = await getDoc(vendorDocRef);
        const vendorData = vendorSnap.data();
        const vendorName = vendorData?.name || `Vendor #${vendorId.substring(0,5)}`;
        const vendorAddress = vendorData?.address || 'Address Not Available';

        // Fetch the customer's document to get their address and name
        const customerDocRef = doc(firestore, 'customers', user.uid);
        const customerSnap = await getDoc(customerDocRef);
        const customerData = customerSnap.data();
        const customerAddress = customerData?.address || 'No address provided';
        const customerName = `${customerData?.firstName || ''} ${customerData?.lastName || ''}`.trim() || `Customer #${user.uid.substring(0,5)}`;
        const customerPhone = customerData?.phone || 'No phone provided';

        const batch = writeBatch(firestore);

        // Create a summary of items for quick display
        const itemsSummary = cart.map(item => ({
            name: item.name,
            quantity: item.quantity
        }));

        // 1. Create the main order document for the customer
        const customerOrderRef = doc(collection(firestore, `customers/${user.uid}/orders`));
        const orderData = {
            id: customerOrderRef.id,
            customerId: user.uid,
            customerName: customerName,
            customerPhone: customerPhone,
            vendorId: vendorId,
            vendorName: vendorName,
            vendorAddress: vendorAddress,
            customerAddress: customerAddress,
            total: subtotal,
            status: 'new',
            noteToRider: noteToRider,
            landmark: landmark,
            createdAt: serverTimestamp(),
            itemsSummary: itemsSummary, // Denormalized data
        };
        batch.set(customerOrderRef, orderData);

        // 2. Create a denormalized copy for the vendor
        const vendorOrderRef = doc(firestore, `vendors/${vendorId}/orders/${customerOrderRef.id}`);
        batch.set(vendorOrderRef, orderData);

        // 3. Create order items in a sub-collection for the customer's order
        cart.forEach(item => {
            const orderItemRef = doc(collection(customerOrderRef, 'orderItems'));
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

        try {
            await batch.commit();
            toast({
                title: "Order Placed!",
                description: "Your order has been successfully placed.",
            });
            clearCart();
            setNoteToRider("");
            setLandmark("");
            setOpen(false);
            router.push('/dashboard/customer/orders'); // Redirect on success
            
        } catch (error) {
             console.error("Checkout failed:", error);
                
            const permissionError = new FirestorePermissionError({
                path: `customers/${user.uid}/orders or vendors/${vendorId}/orders`, // Approximate path
                operation: 'write',
                requestResourceData: orderData,
            });
            
            errorEmitter.emit('permission-error', permissionError);

            toast({
                variant: "destructive",
                title: "Checkout Failed",
                description: "Could not place your order. Please check permissions.",
            });
        }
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
                <div className="px-6 divide-y divide-border">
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
                        <p className="text-sm text-muted-foreground">₱{item.price.toFixed(2)}</p>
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

            <div className="px-1 space-y-4">
                <div>
                    <Label htmlFor="note-to-rider">Note to Rider</Label>
                    <Textarea 
                        id="note-to-rider"
                        placeholder="e.g., Please ring the bell twice."
                        value={noteToRider}
                        onChange={(e) => setNoteToRider(e.target.value)}
                    />
                </div>
                <div>
                    <Label htmlFor="landmark">Landmark</Label>
                    <Textarea 
                        id="landmark"
                        placeholder="e.g., Blue gate, across from the park."
                        value={landmark}
                        onChange={(e) => setLandmark(e.target.value)}
                    />
                </div>
            </div>

            <SheetFooter className="mt-auto flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                  <Separator />
                  <div className="flex justify-between items-center font-semibold">
                      <span>Subtotal</span>
                      <span>₱{subtotal.toFixed(2)}</span>
                  </div>
              </div>
              <div className="flex flex-col gap-2">
                <Button className="w-full" onClick={handleCheckout} disabled={isPending}>
                    {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Proceed to Checkout
                </Button>
                <Button variant="outline" className="w-full" onClick={clearCart}>Clear Cart</Button>
              </div>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

    