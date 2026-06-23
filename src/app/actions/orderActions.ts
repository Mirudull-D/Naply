'use server';

import { addOrderToDB, getOrdersFromDB, updateOrderStatusInDB, addInquiryToDB, updateInquiryStatusInDB } from '@/lib/db';
import { revalidatePath } from 'next/cache';

export async function placeOrderAction(orderData: any) {
  try {
    await addOrderToDB(orderData);
    revalidatePath('/admin/orders');
    revalidatePath('/admin/analytics');
    revalidatePath('/user');
    return { success: true };
  } catch (error) {
    console.error('Failed to place order:', error);
    return { success: false, error: 'Failed to place order' };
  }
}

export async function placeInquiryAction(orderData: any) {
  try {
    await addInquiryToDB(orderData);
    revalidatePath('/admin/whatsapp');
    return { success: true };
  } catch (error) {
    console.error('Failed to place inquiry:', error);
    return { success: false, error: 'Failed to place inquiry' };
  }
}

export async function updateOrderStatusAction(orderId: string, status: string) {
  try {
    await updateOrderStatusInDB(orderId, status);
    revalidatePath('/admin/orders');
    return { success: true };
  } catch (error) {
    console.error('Failed to update order:', error);
    return { success: false, error: 'Failed to update order' };
  }
}

export async function updateInquiryStatusAction(inquiryId: string, status: string) {
  try {
    await updateInquiryStatusInDB(inquiryId, status);
    revalidatePath('/admin/whatsapp');
    return { success: true };
  } catch (error) {
    console.error('Failed to update inquiry:', error);
    return { success: false, error: 'Failed to update inquiry' };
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
