'use server';

import { revalidatePath } from 'next/cache';
import { addProductToDB, deleteProductFromDB } from '@/lib/db';
import { Product } from '@/types';

export async function createProductAction(formData: FormData, variants: any[]) {
  const name = formData.get('name') as string;
  const category = formData.get('category') as string;
  const description = formData.get('description') as string;

  // Find cheapest price to act as the base price
  const basePrice = variants.reduce((min, v) => Math.min(min, Number(v.price)), Infinity) || 0;
  const baseMrp = variants.reduce((min, v) => Math.min(min, Number(v.mrp)), Infinity) || 0;
  
  // Calculate discount percentage
  const discount = baseMrp > basePrice ? Math.round(((baseMrp - basePrice) / baseMrp) * 100) : 0;

  const newProduct: Product = {
    id: 'prod_' + Date.now().toString(),
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    name,
    category,
    subCategory: 'Custom',
    description,
    shortDescription: description.slice(0, 100),
    price: basePrice,
    originalPrice: baseMrp,
    discount,
    images: ['https://placehold.co/800x600/ea580c/white?text=New+Product'],
    thumbnail: 'https://placehold.co/400x300/ea580c/white?text=New+Product',
    rating: 5,
    reviewCount: 0,
    inStock: true,
    sizes: variants.map((v, i) => ({
      id: `s_${Date.now()}_${i}`,
      label: v.size,
      dimensions: `${v.dimension} x ${v.height}`,
      price: Number(v.price),
      inStock: true
    })),
    materials: [],
    features: [],
    specifications: {},
  };

  await addProductToDB(newProduct);
  revalidatePath('/admin/products');
  revalidatePath('/products');
}

export async function deleteProductAction(productId: string) {
  await deleteProductFromDB(productId);
  revalidatePath('/admin/products');
  revalidatePath('/products');
}
