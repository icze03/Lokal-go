
'use server';

import { collection, doc, writeBatch, Timestamp, getFirestore } from 'firebase/firestore/lite';
import { initializeFirebase } from '@/firebase/server';

type CartItem = {
    id: string;
    vendorId: string;
    name: string;
    description: string;
    price: number;
    imageUrl: string;
    quantity: number;
};

type CreateOrderInput = {
    customerId: string;
    vendorId: string;
    items: CartItem[];
    total: number;
};

export async function createOrderAction(input: CreateOrderInput) {
    const { firestore } = initializeFirebase();
    if (!firestore) {
        return { success: false, error: 'Database connection failed.' };
    }

    const { customerId, vendorId, items, total } = input;
    
    // Use a batch to ensure all writes succeed or fail together
    const batch = writeBatch(firestore);

    // 1. Create the main order document for the customer
    const customerOrderRef = doc(collection(firestore, 'customers', customerId, 'orders'));
    const orderData = {
        id: customerOrderRef.id,
        customerId: customerId,
        vendorId: vendorId,
        total: total,
        status: 'new',
        createdAt: Timestamp.now(),
    };
    batch.set(customerOrderRef, orderData);

    // 2. Create a denormalized copy for the vendor
    const vendorOrderRef = doc(firestore, 'vendors', vendorId, 'orders', customerOrderRef.id);
    batch.set(vendorOrderRef, orderData);

    // 3. Create order items in a sub-collection for the customer's order
    items.forEach(item => {
        const orderItemRef = doc(collection(firestore, 'customers', customerId, 'orders', customerOrderRef.id, 'orderItems'));
        batch.set(orderItemRef, {
            id: orderItemRef.id,
            orderId: customerOrderRef.id,
            productId: item.id,
            quantity: item.quantity,
            price: item.price,
            name: item.name, // Denormalize for easier display
            imageUrl: item.imageUrl, // Denormalize for easier display
        });
    });

    try {
        await batch.commit();
        return { success: true, data: { orderId: customerOrderRef.id } };
    } catch (error) {
        console.error('Error creating order:', error);
        return { success: false, error: 'Could not place your order. Please try again.' };
    }
}

