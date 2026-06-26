'use server';

import { supabaseAdmin } from '@/lib/db';
import { revalidatePath } from 'next/cache';

export async function submitReviewAction(reviewData: {
  product_id: string;
  reviewer_name: string;
  rating: number;
  title: string;
  body: string;
}) {
  try {
    const { error } = await supabaseAdmin
      .from('reviews')
      .insert([reviewData]);

    if (error) throw error;

    revalidatePath(`/product/${reviewData.product_id}`);
    return { success: true };
  } catch (error: any) {
    console.error('Failed to submit review:', error);
    return { success: false, error: error.message || 'Failed to submit review' };
  }
}

export async function getReviewsAction(productId: string) {
  try {
    const { data, error } = await supabaseAdmin
      .from('reviews')
      .select('*')
      .eq('product_id', productId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return { success: true, data: data || [] };
  } catch (error: any) {
    console.error('Failed to fetch reviews:', error);
    return { success: false, data: [] };
  }
}
