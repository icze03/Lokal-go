'use client';

import { useCollection, useDoc, useFirestore, useUser, useMemoFirebase } from "@/firebase";
import { addDoc, collection, doc } from "firebase/firestore";
import { Loader2, Star } from "lucide-react";
import Image from "next/image";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { useParams, notFound } from "next/navigation";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";

const reviewSchema = z.object({
    rating: z.number().min(1, "Please select a rating").max(5),
    text: z.string().min(10, "Review must be at least 10 characters long."),
});

function StarRating({ field }: { field: any }) {
    return (
        <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
                <button
                    type="button"
                    key={star}
                    onClick={() => field.onChange(star)}
                    className="focus:outline-none"
                >
                    <Star
                        className={`h-8 w-8 cursor-pointer transition-colors ${
                            field.value >= star
                                ? "text-yellow-400 fill-yellow-400"
                                : "text-gray-300"
                        }`}
                    />
                </button>
            ))}
        </div>
    );
}


function ReviewDialog({ order }: { order: any }) {
    const [open, setOpen] = useState(false);
    const { user } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();

    const form = useForm<z.infer<typeof reviewSchema>>({
        resolver: zodResolver(reviewSchema),
        defaultValues: {
            rating: 0,
            text: "",
        },
    });

    const onSubmit = (values: z.infer<typeof reviewSchema>) => {
        if (!user || !firestore) return;

        const reviewData = {
            ...values,
            customerId: user.uid,
            vendorId: order.vendorId,
            createdAt: new Date(),
        };

        const reviewsRef = collection(firestore, 'vendors', order.vendorId, 'reviews');
        addDocumentNonBlocking(reviewsRef, reviewData);

        toast({
            title: "Review Submitted!",
            description: "Thank you for your feedback.",
        });
        setOpen(false);
        form.reset();
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>Leave a Review</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Share Your Feedback</DialogTitle>
                    <DialogDescription>Let the vendor know how they did.</DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="rating"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Overall Rating</FormLabel>
                                    <FormControl>
                                        <StarRating field={field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="text"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Your Review</FormLabel>
                                    <FormControl>
                                        <Textarea
                                            placeholder="What did you like or dislike? How could they improve?"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                         <DialogFooter>
                            <Button type="submit" disabled={form.formState.isSubmitting}>
                                {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Submit Review
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}

const StatusBadge = ({ status }: { status: string }) => {
    let variant: "default" | "secondary" | "destructive" = "secondary";
    if (status === 'completed') variant = 'default';
    if (status === 'cancelled') variant = 'destructive';
    
    return <Badge variant={variant} className="capitalize">{status.replace('-', ' ')}</Badge>
}

export default function OrderDetailsPage() {
    const params = useParams();
    const orderId = params.orderId as string;
    const { user } = useUser();
    const firestore = useFirestore();

    const orderRef = useMemoFirebase(() => {
        if (!firestore || !user || !orderId) return null;
        return doc(firestore, `customers/${user.uid}/orders`, orderId);
    }, [firestore, user, orderId]);

    const orderItemsQuery = useMemoFirebase(() => {
        if (!orderRef) return null;
        return collection(orderRef, 'orderItems');
    }, [orderRef]);

    const { data: order, isLoading: isOrderLoading } = useDoc(orderRef);
    const { data: orderItems, isLoading: areItemsLoading } = useCollection(orderItemsQuery);

    const isLoading = isOrderLoading || areItemsLoading;

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-full">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    if (!order) {
        return notFound();
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold font-headline">Order #{order.id.substring(0, 7)}</h1>
                    <p className="text-muted-foreground">
                        Placed on {new Date(order.createdAt.seconds * 1000).toLocaleDateString()}
                    </p>
                    {order.riderName && (
                         <p className="text-muted-foreground">
                            Delivered by: {order.riderName}
                        </p>
                    )}
                </div>
                <StatusBadge status={order.status} />
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[80px] hidden sm:table-cell">Item</TableHead>
                                <TableHead>Product</TableHead>
                                <TableHead className="text-center">Qty</TableHead>
                                <TableHead className="text-right hidden sm:table-cell">Price</TableHead>
                                <TableHead className="text-right">Total</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {orderItems && orderItems.map(item => (
                                <TableRow key={item.id}>
                                    <TableCell className="hidden sm:table-cell">
                                        <Image 
                                            src={item.imageUrl} 
                                            alt={item.name} 
                                            width={64} 
                                            height={64} 
                                            className="rounded-md object-cover"
                                        />
                                    </TableCell>
                                    <TableCell className="font-medium">{item.name}</TableCell>
                                    <TableCell className="text-center">{item.quantity}</TableCell>
                                    <TableCell className="text-right hidden sm:table-cell">₱{item.price.toFixed(2)}</TableCell>
                                    <TableCell className="text-right">₱{(item.price * item.quantity).toFixed(2)}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
                <CardFooter className="flex flex-col items-end gap-2 bg-secondary/50 p-6">
                    <div className="flex justify-between w-full max-w-xs">
                        <span className="text-muted-foreground">Subtotal</span>
                        <span>₱{order.total.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between w-full max-w-xs">
                        <span className="text-muted-foreground">Taxes & Fees</span>
                        <span>₱0.00</span>
                    </div>
                    <Separator className="my-2 bg-border w-full max-w-xs" />
                    <div className="flex justify-between w-full max-w-xs font-bold text-lg">
                        <span>Total</span>
                        <span>₱{order.total.toFixed(2)}</span>
                    </div>
                </CardFooter>
            </Card>

             {order.status === 'completed' && (
                <Card>
                    <CardHeader>
                        <CardTitle>Share Your Experience</CardTitle>
                        <CardDescription>Your feedback helps the vendor improve and lets other customers know what to expect.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ReviewDialog order={order} />
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
