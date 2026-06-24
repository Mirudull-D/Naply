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
    const { createClient } = await import('@supabase/supabase-js');
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || '',
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
    );

    const { data: inquiries, error } = await supabaseAdmin
      .from('inquiries')
      .select(`
        *,
        inquiry_items (
          id,
          quantity,
          unit_price,
          variant:variants (
            size_name,
            length,
            width,
            height,
            mattress:mattresses (
              name
            )
          )
        )
      `)
      .eq('customer_name', userName)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return (inquiries || []).map((inq: any) => ({
      id: inq.id,
      customerName: inq.customer_name,
      createdAt: inq.created_at,
      totalAmount: inq.total_amount,
      status: inq.status,
      items: (inq.inquiry_items || []).map((item: any) => ({
        productName: item.variant?.mattress?.name || 'Unknown Product',
        sizeLabel: item.variant?.size_name || 'Standard',
        dimensions: `${item.variant?.length || 0}" x ${item.variant?.width || 0}"${item.variant?.height ? ` x ${item.variant.height}"` : ''}`,
        quantity: item.quantity,
        price: item.unit_price
      }))
    }));
  } catch (error) {
    console.error('Failed to fetch user orders:', error);
    return [];
  }
}
