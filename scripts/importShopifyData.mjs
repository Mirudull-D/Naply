import fs from 'fs';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load env variables
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing Supabase credentials in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function importShopifyProduct(jsonFilePath) {
  try {
    const rawData = fs.readFileSync(jsonFilePath, 'utf8');
    const product = JSON.parse(rawData);
    
    console.log(`Starting import for: ${product.title}`);

    // Extract material/category (defaulting to Foam if not matched)
    let materialName = 'Foam';
    const descLower = product.description.toLowerCase();
    const titleLower = product.title.toLowerCase();
    
    if (descLower.includes('latex') || titleLower.includes('latex')) materialName = 'Natural Latex';
    else if (descLower.includes('spring') || titleLower.includes('spring')) materialName = 'Spring';
    else if (descLower.includes('coir') || titleLower.includes('coir')) materialName = 'Coir';
    else if (descLower.includes('hybrid') || titleLower.includes('hybrid')) materialName = 'Hybrid';
    else if (descLower.includes('memory foam') || titleLower.includes('memory foam')) materialName = 'Memory Foam';

    // 1. Get or Create Material
    let { data: material } = await supabase.from('materials').select('id').eq('name', materialName).single();
    if (!material) {
      const { data: newMat, error: matErr } = await supabase.from('materials').insert({ name: materialName }).select('id').single();
      if (matErr) throw new Error("Failed to create material: " + matErr.message);
      material = newMat;
    }

    // 2. Calculate average discount percentage based on the first variant
    // Shopify stores prices in cents/paise (e.g. 3504500 = ₹35,045)
    let discountPercentage = 0;
    if (product.variants && product.variants.length > 0) {
      const v = product.variants[0];
      if (v.compare_at_price && v.price && v.compare_at_price > v.price) {
        discountPercentage = Math.round((1 - (v.price / v.compare_at_price)) * 100);
      }
    }

    // Clean up HTML tags from description if needed, or leave them
    const cleanDesc = product.description.replace(/<[^>]*>?/gm, '').trim() || product.title;

    // 3. Create Mattress
    const { data: mattress, error: matError } = await supabase.from('mattresses').insert({
      name: product.title,
      description: cleanDesc,
      material_id: material.id,
      warranty_years: 10, // Defaulting to 10
      is_active: product.available,
      discount_percentage: discountPercentage
    }).select('id').single();

    if (matError) throw new Error("Failed to create mattress: " + matError.message);
    console.log(`✅ Created Mattress: ${mattress.id} with ${discountPercentage}% discount`);

    // 4. Insert Images
    if (product.images && product.images.length > 0) {
      const imageInserts = product.images.map((imgUrl, idx) => {
        // Shopify urls often start with //, need to prepend https:
        const formattedUrl = imgUrl.startsWith('//') ? `https:${imgUrl}` : imgUrl;
        return {
          mattress_id: mattress.id,
          image_url: formattedUrl,
          is_primary: idx === 0,
          sort_order: idx + 1
        };
      });
      const { error: imgError } = await supabase.from('product_images').insert(imageInserts);
      if (imgError) console.error("⚠️ Failed to insert images: ", imgError.message);
      else console.log(`✅ Inserted ${imageInserts.length} images`);
    }

    // 5. Insert Variants
    if (product.variants && product.variants.length > 0) {
      const variantInserts = product.variants.map(v => {
        // option1: Size (e.g., "Single")
        // option2: Height (e.g., "8")
        // option3: Dimensions (e.g., "72X30")
        const sizeName = v.option1 || 'Standard';
        const height = parseInt(v.option2) || 6;
        
        let length = 72;
        let width = 30;
        if (v.option3) {
          const dims = v.option3.toLowerCase().split('x');
          if (dims.length === 2) {
            length = parseInt(dims[0]);
            width = parseInt(dims[1]);
          }
        }
        
        // Since we store MRP in our DB, we store compare_at_price (converted to whole numbers).
        // If compare_at_price is null, we store the regular price as the MRP.
        const mrpPrice = v.compare_at_price ? (v.compare_at_price / 100) : (v.price / 100);

        return {
          mattress_id: mattress.id,
          size_name: sizeName,
          length: length,
          width: width,
          height: height,
          price: mrpPrice, 
          stock: v.inventory_quantity || 10,
          sku: v.sku || `${product.title.substring(0,3).toUpperCase()}-${sizeName}-${length}x${width}x${height}`
        };
      });

      const { error: varError } = await supabase.from('variants').insert(variantInserts);
      if (varError) throw new Error("Failed to insert variants: " + varError.message);
      console.log(`✅ Inserted ${variantInserts.length} variants`);
    }

    console.log(`\n🎉 Successfully imported ${product.title}!`);

  } catch (error) {
    console.error("❌ Import failed:", error);
  }
}

// Run the importer on the sample.json
importShopifyProduct('./sample.json');
