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
      const rawVPrice = Number(v.price) || 0;
      const rawVMrp = Number(v.compare_at_price) || 0;
      if (rawVMrp && rawVPrice && rawVMrp > rawVPrice) {
        discountPercentage = Math.round((1 - (rawVPrice / rawVMrp)) * 100);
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
      const rawImageList = typeof product.images[0] === 'string' ? product.images : product.images.map(img => img.src);
      
      // Deduplicate images (Shopify often duplicates images for variants by appending a UUID)
      const seenBaseNames = new Set();
      const imageList = [];
      
      for (const imgUrl of rawImageList) {
        const urlWithoutQuery = imgUrl.split('?')[0];
        const filename = urlWithoutQuery.split('/').pop() || '';
        // Remove the appended UUID if it exists: _[8]-[4]-[4]-[4]-[12]
        const baseName = filename.replace(/_[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i, '');
        
        if (!seenBaseNames.has(baseName)) {
          seenBaseNames.add(baseName);
          imageList.push(imgUrl);
        }
      }
      
      const imageInserts = [];
      
      for (let idx = 0; idx < imageList.length; idx++) {
        const imgUrl = imageList[idx];
        const formattedUrl = imgUrl.startsWith('//') ? `https:${imgUrl}` : imgUrl;
        
        console.log(`Downloading image ${idx + 1}/${imageList.length}: ${formattedUrl}`);
        
        try {
          // Download image from Shopify
          const imgResponse = await fetch(formattedUrl);
          if (!imgResponse.ok) throw new Error(`Failed to download image: ${imgResponse.statusText}`);
          
          const arrayBuffer = await imgResponse.arrayBuffer();
          const buffer = Buffer.from(arrayBuffer);
          
          // Generate a unique filename
          const fileExt = formattedUrl.split('?')[0].split('.').pop() || 'jpg';
          const fileName = `products/shopify-${Date.now()}-${idx}.${fileExt}`;
          
          // Upload to Supabase Storage
          const { data: uploadData, error: uploadError } = await supabase.storage
            .from('product-images')
            .upload(fileName, buffer, {
              contentType: imgResponse.headers.get('content-type') || 'image/jpeg',
              upsert: true
            });
            
          if (uploadError) {
            console.error(`Failed to upload to Supabase: ${uploadError.message}`);
            // Fallback to the original URL if upload fails
            imageInserts.push({
              mattress_id: mattress.id,
              image_url: formattedUrl,
              is_primary: idx === 0,
              sort_order: idx + 1
            });
            continue;
          }
          
          // Get the public URL
          const { data: { publicUrl } } = supabase.storage
            .from('product-images')
            .getPublicUrl(fileName);
            
          imageInserts.push({
            mattress_id: mattress.id,
            image_url: publicUrl,
            is_primary: idx === 0,
            sort_order: idx + 1
          });
          
          console.log(`✅ Uploaded to bucket: ${publicUrl}`);
        } catch (err) {
          console.error(`Error processing image ${formattedUrl}:`, err);
          // Fallback to the original URL
          imageInserts.push({
            mattress_id: mattress.id,
            image_url: formattedUrl,
            is_primary: idx === 0,
            sort_order: idx + 1
          });
        }
      }

      const { error: imgError } = await supabase.from('product_images').insert(imageInserts);
      if (imgError) throw new Error("Failed to insert images: " + imgError.message);
      console.log(`✅ Uploaded and inserted ${imageInserts.length} images`);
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
        const rawPrice = Number(v.price) || 0;
        const rawMrp = Number(v.compare_at_price) || 0;
        const exactPrice = rawPrice > 500000 ? rawPrice / 100 : rawPrice;
        const exactMrp = rawMrp ? (rawMrp > 500000 ? rawMrp / 100 : rawMrp) : exactPrice;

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

// Interactive CLI Loop
import readline from 'readline';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function promptUser() {
  rl.question('\n🔗 Enter Shopify Product URL (or type "exit" to quit): ', async (input) => {
    const trimmedInput = input.trim();
    
    if (trimmedInput.toLowerCase() === 'exit' || trimmedInput.toLowerCase() === 'quit') {
      console.log('Goodbye!');
      rl.close();
      process.exit(0);
    }
    
    if (trimmedInput) {
      await importShopifyProduct(trimmedInput);
    }
    
    promptUser();
  });
}

// Start the interactive loop
console.log('🚀 Interactive Shopify Importer Started');
console.log('=======================================');
promptUser();
