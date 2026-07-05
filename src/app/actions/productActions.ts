'use server';

import { revalidatePath } from 'next/cache';
import { addProductToDB, deleteProductFromDB } from '@/lib/db';
import { Product } from '@/types';

import { createClient } from '@/lib/supabase/server';

export async function createProductAction(formData: FormData, variants: any[]) {
  const supabase = await createClient();
  
  const name = formData.get('name') as string;
  const category = formData.get('category') as string;
  const description = formData.get('description') as string;
  const primaryImageIndex = parseInt(formData.get('primaryImageIndex') as string || '0');
  const discountPercentage = parseInt(formData.get('discount') as string || '0');
  
  const files = formData.getAll('images') as File[];

  // 1. Upload Images to Supabase Storage
  const uploadedUrls: { url: string, isPrimary: boolean }[] = [];
  
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    if (file && file.size > 0) {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `products/${fileName}`;
      
      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(filePath, file);
        
      if (!uploadError) {
        const { data: { publicUrl } } = supabase.storage
          .from('product-images')
          .getPublicUrl(filePath);
          
        uploadedUrls.push({ url: publicUrl, isPrimary: i === primaryImageIndex });
      } else {
        console.error('Failed to upload image:', uploadError);
      }
    }
  }

  // Fallback if no images
  if (uploadedUrls.length === 0) {
    uploadedUrls.push({ url: 'https://placehold.co/800x600/ea580c/white?text=No+Image', isPrimary: true });
  }

  // 2. Insert into materials (get or create category)
  let { data: material } = await supabase.from('materials').select('id').eq('name', category).single();
  if (!material) {
    const { data: newMat, error: matError } = await supabase.from('materials').insert({ name: category }).select('id').single();
    if (matError) throw new Error(`Material Insert Error: ${matError.message} (Check RLS Policies)`);
    material = newMat;
  }

  if (!material) throw new Error('Could not resolve material category');

  // 3. Insert into mattresses
  const { data: mattress, error: mattressError } = await supabase
    .from('mattresses')
    .insert({
      name,
      description,
      material_id: material.id,
      is_active: true
    })
    .select('id')
    .single();

  if (mattressError || !mattress) throw new Error('Failed to create mattress');

  // 4. Insert into product_images
  const imageInserts = uploadedUrls.map((img, idx) => ({
    mattress_id: mattress.id,
    image_url: img.url,
    is_primary: img.isPrimary,
    sort_order: idx
  }));
  await supabase.from('product_images').insert(imageInserts);

  // 5. Insert into variants
  const variantInserts = variants.map(v => {
    // Parse dimensions like "72x30" into length and width
    const parts = v.dimension.toLowerCase().split('x');
    const length = parseInt(parts[0]) || 72;
    const width = parseInt(parts[1]) || 30;
    const height = parseInt(v.height.replace(/[^0-9]/g, '')) || 6;
    
    return {
      mattress_id: mattress.id,
      size_name: v.size,
      length,
      width,
      height,
      price: Number(v.price),
      original_price: v.mrp ? Number(v.mrp) : Number(v.price),
      stock: 10, // default stock
      sku: `${name.substring(0,3).toUpperCase()}-${v.size.substring(0,2).toUpperCase()}-${length}x${width}x${height}`
    };
  });
  
  await supabase.from('variants').insert(variantInserts);

  revalidatePath('/admin/products');
  revalidatePath('/products');
}

export async function deleteProductAction(productId: string) {
  // Validate UUID format before sending to Supabase
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(productId)) {
    throw new Error('Invalid product ID format. Cannot delete non-database products.');
  }

  const supabase = await createClient();
  
  // Delete related records first to avoid foreign key constraints
  await supabase.from('product_images').delete().eq('mattress_id', productId);
  await supabase.from('variants').delete().eq('mattress_id', productId);
  
  // Delete the mattress
  const { error } = await supabase.from('mattresses').delete().eq('id', productId);
  
  if (error) {
    throw new Error('Failed to delete product: ' + error.message);
  }

  revalidatePath('/admin/products');
  revalidatePath('/products');
}

export async function toggleVariantStockAction(productId: string, variantId: string, inStock: boolean) {
  const supabase = await createClient();
  const newStock = inStock ? 0 : 10;
  await supabase.from('variants').update({ stock: newStock }).eq('id', variantId);
  revalidatePath('/admin/products');
  revalidatePath('/products');
}

export async function updateVariantPriceAction(productId: string, variantId: string, newPrice: number, newMrp?: number) {
  const supabase = await createClient();
  await supabase.from('variants').update({ 
    price: newPrice,
    original_price: newMrp 
  }).eq('id', variantId);
  revalidatePath('/admin/products');
  revalidatePath('/products');
}

export async function addVariantAction(productId: string, variantData: { label: string, dimension: string, price: number, mrp?: number }) {
  const supabase = await createClient();
  
  // Parse dimensions like "72x30" or "72x30x6"
  const parts = variantData.dimension.toLowerCase().split('x');
  const length = parseInt(parts[0]) || 72;
  const width = parseInt(parts[1]) || 30;
  const height = parseInt(parts[2]) || 6;
  
  await supabase.from('variants').insert({
    mattress_id: productId,
    size_name: variantData.label,
    length,
    width,
    height,
    price: variantData.price,
    original_price: variantData.mrp || (variantData.price + 12),
    stock: 10,
    sku: `VAR-${Math.random().toString(36).substring(7).toUpperCase()}`
  });
  
  revalidatePath('/admin/products');
  revalidatePath('/products');
}

export async function deleteVariantAction(variantId: string) {
  const supabase = await createClient();
  await supabase.from('variants').delete().eq('id', variantId);
  revalidatePath('/admin/products');
  revalidatePath('/products');
}

export async function updateProductAction(productId: string, formData: FormData) {
  const supabase = await createClient();
  
  const name = formData.get('name') as string;
  const category = formData.get('category') as string;
  const description = formData.get('description') as string;
  const primaryImageIndex = parseInt(formData.get('primaryImageIndex') as string || '0');
  
  const existingImagesJson = formData.get('existingImages') as string;
  const existingImages = existingImagesJson ? JSON.parse(existingImagesJson) : [];
  const files = formData.getAll('images') as File[];

  // 1. Upload new images
  const uploadedUrls: { url: string, isPrimary: boolean }[] = [];
  
  // First, add existing images that were kept
  existingImages.forEach((img: any, idx: number) => {
    uploadedUrls.push({ url: img.url, isPrimary: idx === primaryImageIndex });
  });

  // Then upload new files
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    if (file && file.size > 0) {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `products/${fileName}`;
      
      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(filePath, file);
        
      if (!uploadError) {
        const { data: { publicUrl } } = supabase.storage
          .from('product-images')
          .getPublicUrl(filePath);
          
        uploadedUrls.push({ url: publicUrl, isPrimary: (existingImages.length + i) === primaryImageIndex });
      }
    }
  }

  // 2. Update or get category
  let { data: material } = await supabase.from('materials').select('id').eq('name', category).single();
  if (!material) {
    const { data: newMat } = await supabase.from('materials').insert({ name: category }).select('id').single();
    material = newMat;
  }

  // 3. Update mattress
  await supabase
    .from('mattresses')
    .update({
      name,
      description,
      material_id: material?.id
    })
    .eq('id', productId);

  // 4. Update images
  // Delete old images
  await supabase.from('product_images').delete().eq('mattress_id', productId);
  
  // Insert current images
  if (uploadedUrls.length > 0) {
    const imageInserts = uploadedUrls.map((img, idx) => ({
      mattress_id: productId,
      image_url: img.url,
      is_primary: img.isPrimary,
      sort_order: idx
    }));
    await supabase.from('product_images').insert(imageInserts);
  }

  revalidatePath('/admin/products');
  revalidatePath('/products');
  revalidatePath(`/product/${productId}`); // Or by slug if known
}
