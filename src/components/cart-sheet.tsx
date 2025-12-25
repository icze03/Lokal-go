
'use client';

import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/cart-context";
import Image from "next/image";
import { ScrollArea } from "./ui/scroll-area";
import { Separator } from "./ui/separator";
import { useUser } from "@/firebase";
import { useToast } from "@/hooks/use-toast";
import { useState, useTransition } from "react";
import { createOrderAction } from "@/app/actions/checkout-actions";
import { Loader2 } from "lucide-react";

export function CartSheet({ children }: { children: React.ReactNode }) {
  const { cart, removeItem, updateItemQuantity, clearCart } = useCart();
  const { user } = useUser();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  
  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const handleCheckout = async () => {
    if (!user) {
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
        const result = await createOrderAction({
            customerId: user.uid,
            vendorId: cart[0].vendorId,
            items: cart,
            total: subtotal,
        });

        if (result.success) {
            toast({
                title: "Order Placed!",
                description: "Your order has been successfully placed.",
            });
            clearCart();
            setOpen(false);
        } else {
            toast({
                variant: "destructive",
                title: "Checkout Failed",
                description: result.error || "An unexpected error occurred.",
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
