'use server';

import { revalidatePath } from 'next/cache';
import { addProductToDB, deleteProductFromDB } from '@/lib/db';
import { Product } from '@/types';

export async function createProductAction(formData: FormData, variants: any[]) {
  const name = formData.get('name') as string;
  const category = formData.get('category') as string;
  const description = formData.get('description') as string;
  const imageUrl = formData.get('imageUrl') as string;

  // Find cheapest price to act as the base price
  const basePrice = variants.reduce((min, v) => Math.min(min, Number(v.price)), Infinity) || 0;
  
  const discount = 0;

  const newProduct: Product = {
    id: 'prod_' + Date.now().toString(),
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    name,
    category: category as 'Foam' | 'Coir' | 'Spring' | 'Latex',
    subCategory: 'Custom',
    description,
    shortDescription: description.slice(0, 100),
    price: basePrice,
    originalPrice: undefined,
    discount,
    images: imageUrl ? [imageUrl] : ['https://placehold.co/800x600/ea580c/white?text=New+Product'],
    thumbnail: imageUrl ? imageUrl : 'https://placehold.co/400x300/ea580c/white?text=New+Product',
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

export async function toggleVariantStockAction(productId: string, variantId: string) {
  const { getProductsFromDB, updateProductInDB } = await import('@/lib/db');
  const products = await getProductsFromDB();
  const product = products.find((p: Product) => p.id === productId);
  if (product) {
    const sizeIndex = product.sizes.findIndex((s: any) => s.id === variantId);
    if (sizeIndex !== -1) {
      product.sizes[sizeIndex].inStock = !product.sizes[sizeIndex].inStock;
      await updateProductInDB(product);
      revalidatePath('/admin/products');
      revalidatePath('/products');
    }
  }
}

export async function updateVariantPriceAction(productId: string, variantId: string, newPrice: number) {
  const { getProductsFromDB, updateProductInDB } = await import('@/lib/db');
  const products = await getProductsFromDB();
  const product = products.find((p: Product) => p.id === productId);
  if (product) {
    const sizeIndex = product.sizes.findIndex((s: any) => s.id === variantId);
    if (sizeIndex !== -1) {
      product.sizes[sizeIndex].price = newPrice;
      await updateProductInDB(product);
      revalidatePath('/admin/products');
      revalidatePath('/products');
    }
  }
}
