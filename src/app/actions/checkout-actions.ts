
'use server';

import {
    addDoc,
    collection,
    doc,
    setDoc,
    Timestamp,
    writeBatch,
  } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase/server';
import { initializeFirebase as initializeFirebaseClient } from '@/firebase';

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
    const { firestore } = initializeFirebase(); // Admin SDK
    if (!firestore) {
        return { success: false, error: 'Database connection failed.' };
    }

    const { customerId, vendorId, items, total } = input;
    
    const batch = firestore.batch();

    // 1. Create the main order document for the customer
    const customerOrderRef = firestore.collection('customers').doc(customerId).collection('orders').doc();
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
    const vendorOrderRef = firestore.collection('vendors').doc(vendorId).collection('orders').doc(customerOrderRef.id);
    batch.set(vendorOrderRef, orderData);

    // 3. Create order items in a sub-collection for the customer's order
    const orderItemsCollection = customerOrderRef.collection('orderItems');
    items.forEach(item => {
        const orderItemRef = orderItemsCollection.doc();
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
        return { success: true, data: { orderId: customerOrderRef.id } };
    } catch (error) {
        console.error('Error creating order:', error);
        // It's very likely a permissions error if it fails here.
        return { success: false, error: 'Could not place your order. Please check server logs for permission issues.' };
    }
}
