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

async function importShopifyProduct(inputSource) {
  try {
    let product;

    if (inputSource.startsWith('http://') || inputSource.startsWith('https://')) {
      // It's a URL - fetch it!
      // Shopify adds product data if you append .js or .json to the URL, but the user might provide the direct JSON URL.
      const url = inputSource.endsWith('.json') || inputSource.endsWith('.js') 
        ? inputSource 
        : `${inputSource}.json`;

      console.log(`Fetching Shopify data from: ${url}`);
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      
      const data = await response.json();
      // Sometimes Shopify returns { product: {...} }, sometimes just the product {...}
      product = data.product || data;
    } else {
      // It's a local file path
      const rawData = fs.readFileSync(inputSource, 'utf8');
      product = JSON.parse(rawData);
    }
    
    console.log(`Starting import for: ${product.title}`);

    // Extract material/category (defaulting to Foam if not matched)
    let materialName = 'Foam';
    const descLower = (product.description || '').toLowerCase();
    const titleLower = (product.title || '').toLowerCase();
    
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
    let discountPercentage = 0;
    if (product.variants && product.variants.length > 0) {
      const v = product.variants[0];
      if (v.compare_at_price && v.price && v.compare_at_price > v.price) {
        discountPercentage = Math.round((1 - (v.price / v.compare_at_price)) * 100);
      }
    }

    // Clean up HTML tags from description if needed, or leave them
    const cleanDesc = (product.description || '').replace(/<[^>]*>?/gm, '').trim() || product.title;

    // 3. Create Mattress
    const { data: mattress, error: matError } = await supabase.from('mattresses').insert({
      name: product.title,
      description: cleanDesc,
      material_id: material.id,
      warranty_years: 10, // Defaulting to 10
      is_active: product.available !== false,
      discount_percentage: discountPercentage
    }).select('id').single();

    if (matError) throw new Error("Failed to create mattress: " + matError.message);
    console.log(`✅ Created Mattress: ${mattress.id} with ${discountPercentage}% discount`);

    // 4. Insert Images
    if (product.images && product.images.length > 0) {
      const imageList = typeof product.images[0] === 'string' ? product.images : product.images.map(img => img.src);
      
      const imageInserts = imageList.map((imgUrl, idx) => {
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
        
        // Shopify endpoints sometimes return paise (e.g. 3504500) and sometimes exact rupees (e.g. 14930)
        // We use a safe heuristic for mattresses: if the number is > 500,000 (which would be ₹5,00,000 if rupees)
        // it must be in paise. Otherwise, it's already in rupees.
        const exactPrice = v.price > 500000 ? v.price / 100 : v.price;
        const exactMrp = v.compare_at_price ? (v.compare_at_price > 500000 ? v.compare_at_price / 100 : v.compare_at_price) : exactPrice;

        return {
          mattress_id: mattress.id,
          size_name: sizeName,
          length: length,
          width: width,
          height: height,
          price: exactPrice, 
          original_price: exactMrp,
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

// Get the input argument from the terminal
const inputArg = process.argv[2] || './sample.json';

// Run the importer on the URL or File
importShopifyProduct(inputArg);
