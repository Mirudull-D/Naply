'use server';

import { addOrderToDB, getOrdersFromDB, updateOrderStatusInDB } from '@/lib/db';
import { revalidatePath } from 'next/cache';

export async function placeOrderAction(orderData: any) {
  try {
    await addOrderToDB(orderData);
    revalidatePath('/admin');
    revalidatePath('/user');
    return { success: true };
  } catch (error) {
    console.error('Failed to place order:', error);
    return { success: false, error: 'Failed to place order' };
  }
}

export async function updateOrderStatusAction(orderId: string, status: string) {
  try {
    await updateOrderStatusInDB(orderId, status);
    revalidatePath('/admin');
    return { success: true };
  } catch (error) {
    console.error('Failed to update order:', error);
    return { success: false, error: 'Failed to update order' };
  }
}

export async function getUserOrdersAction(userName: string) {
  try {
    const orders = await getOrdersFromDB();
    return orders.filter((o: any) => o.customerName === userName);
  } catch (error) {
    console.error('Failed to fetch user orders:', error);
    return [];
  }
}
