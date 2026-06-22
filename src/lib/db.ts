import { Product, Size } from '@/types';
import { createClient } from '@/lib/supabase/server';

export async function getProductsFromDB(): Promise<Product[]> {
  const supabase = await createClient();

  // We type cast select to any for simplicity here due to complex joins,
  // but in production you can generate deep types from database.types.ts
  const { data: mattresses, error } = await supabase
    .from('mattresses')
    .select(`
      *,
      materials ( name ),
      product_images ( image_url, is_primary, sort_order ),
      variants ( id, size_name, length, width, height, price, stock, sku )
    `)
    .eq('is_active', true);

  if (error || !mattresses) {
    console.error('Error fetching products from Supabase:', error);
    return [];
  }

  return mattresses.map((m: any) => {
    // Sort images by sort_order
    const sortedImages = (m.product_images || []).sort((a: any, b: any) => a.sort_order - b.sort_order);
    const images = sortedImages.map((img: any) => img.image_url);
    const primaryImageObj = sortedImages.find((img: any) => img.is_primary) || sortedImages[0];
    const thumbnail = primaryImageObj ? primaryImageObj.image_url : 'https://placehold.co/400x300?text=No+Image';

    const sizes: Size[] = (m.variants || []).map((v: any) => ({
      id: v.id,
      label: v.size_name || 'Standard',
      dimensions: `${v.length}" × ${v.width}"${v.height ? ` × ${v.height}"` : ''}`,
      price: Number(v.price),
      inStock: v.stock > 0
    }));

    const minPrice = sizes.length > 0 ? Math.min(...sizes.map(s => s.price)) : 0;
    const primaryImage = sortedImages.find((img: any) => img.is_primary) || sortedImages[0];
    
    const materialName = m.materials?.name || 'Foam';
    const discount = m.discount_percentage || 0;
    
    // Sort variants by price to find base price
    const sortedVariants = [...(m.variants || [])].sort((a, b) => a.price - b.price);
    const baseOriginalPrice = sortedVariants[0]?.price || 0;
    const basePrice = Math.round(baseOriginalPrice * (1 - discount / 100));

    return {
      id: m.id,
      slug: m.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: m.name,
      description: m.description || '',
      shortDescription: m.description ? m.description.substring(0, 100) + '...' : '',
      category: materialName as any,
      subCategory: 'Custom',
      price: basePrice,
      originalPrice: discount > 0 ? baseOriginalPrice : undefined,
      discount: discount > 0 ? discount : undefined,
      images: sortedImages.map((img: any) => img.image_url),
      thumbnail: primaryImage ? primaryImage.image_url : (sortedImages[0]?.image_url || 'https://placehold.co/400x300/ea580c/white?text=No+Image'),
      rating: 5.0, // Mocked rating
      reviewCount: 0, // Mocked reviews
      inStock: sortedVariants.some((v: any) => v.stock > 0),
      sizes: sortedVariants.map((v: any) => {
        const varPrice = Number(v.price);
        const varOriginalPrice = v.original_price ? Number(v.original_price) : undefined;
        return {
          id: v.id,
          label: v.size_name || 'Standard',
          dimensions: `${v.length}" × ${v.width}"${v.height ? ` × ${v.height}"` : ''}`,
          price: varPrice,
          originalPrice: (varOriginalPrice !== undefined && varOriginalPrice > varPrice) ? varOriginalPrice : undefined,
          inStock: v.stock > 0
        };
      }),
      materials: [materialName],
      features: [],
      specifications: {
        'Warranty': `${m.warranty_years || 0} Years`
      }
    };
  });
}

// Below are placeholders for other operations.
// These need to be adapted to Supabase as well.

export async function addProductToDB(product: Product) {
  throw new Error("Not implemented yet");
}

export async function deleteProductFromDB(productId: string) {
  throw new Error("Not implemented yet");
}

export async function updateProductInDB(updatedProduct: Product) {
  throw new Error("Not implemented yet");
}

export async function getOrdersFromDB() {
  const supabase = await createClient();
  const { data: inquiries, error } = await supabase
    .from('inquiries')
    .select('*, inquiry_items(*)');
  
  if (error) {
    console.error('Error fetching orders:', error);
    return [];
  }
  return inquiries;
}

export async function addOrderToDB(order: any) {
  throw new Error("Not implemented yet");
}

export async function updateOrderStatusInDB(orderId: string, status: string) {
  throw new Error("Not implemented yet");
}
