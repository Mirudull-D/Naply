'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { type Product } from '@/types';
import SizeSelectorModal from './SizeSelectorModal';
import { getColorName } from '@/lib/colors';

export default function ProductDetailClient({ product }: { product: Product }) {
  // Use actual product images or fallback
  const productImages = product.images && product.images.length > 0 && !product.images[0].includes('placehold.co')
    ? product.images 
    : [
        '/images/mattress-1.png',
        '/images/mattress-2.png',
        '/images/mattress-3.png',
      ];

  const [selectedImage, setSelectedImage] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const { addItem } = useCart();
  const { toggleItem, isInWishlist } = useWishlist();
  
  const [isClient, setIsClient] = useState(false);
  useEffect(() => setIsClient(true), []);

  const inWishlist = isClient ? isInWishlist(product.id) : false;

  // Sync parsing logic from SizeSelectorModal to ensure matching default selection
  const parsedVariants = (product.sizes || []).map(v => {
    const parts = v.dimensions.split(' x ');
    let dim = parts[0];
    let h = parts.length > 1 ? parts[1].replace(/["inch ]/g, '') : '';
    
    if (v.dimensions.includes('×')) {
      const xParts = v.dimensions.split('×').map(s => s.trim().replace(/"/g, ''));
      if (xParts.length >= 2) {
        dim = `${xParts[0]}x${xParts[1]}`;
        h = xParts[2] || '';
      }
    }
    return { ...v, dim, h };
  });

  const availableVariants = parsedVariants.filter(v => v.inStock !== false);
  const singleVariants = availableVariants.filter(v => v.label.toLowerCase() === 'single');
  let targetVariants = singleVariants.length > 0 ? singleVariants : availableVariants;
  
  const dimVariants = targetVariants.filter(v => v.dim.toLowerCase() === '72x30');
  targetVariants = dimVariants.length > 0 ? dimVariants : targetVariants;
  
  const biggestVariant = targetVariants.sort((a, b) => b.price - a.price)[0];

  const displayPrice = biggestVariant ? biggestVariant.price : product.price;
  const displayMrp = biggestVariant ? biggestVariant.mrp : product.mrp;
  
  // Hardcoded to 12% as requested
  const displayDiscount = 12;
  
  const isBedspread = product.category?.toLowerCase() === 'bedspreads' || product.name.toLowerCase().includes('bed sheet');

  return (
    <div className="bg-white min-h-screen">
      <div className="container-main pt-4 pb-10 md:pt-6 md:pb-24">
        <div className="flex flex-col lg:flex-row gap-16 lg:gap-40 xl:gap-48 items-start">
          
          {/* Left: Minimal Image Gallery (Sticky) */}
          <div className="w-full lg:w-1/2 lg:sticky lg:top-24 space-y-6">
            {/* Main Hero Image */}
            <div className="relative aspect-[4/3] sm:aspect-square bg-[#f8f9fa] rounded-3xl overflow-hidden group">
              <Image
                src={productImages[selectedImage]}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-center mix-blend-multiply transition-transform duration-1000 group-hover:scale-105"
              />
              {/* Elegant Badge */}
              {product.badge && (
                <div className="absolute top-8 left-8 text-[10px] font-bold tracking-[0.2em] uppercase text-gray-900">
                  {displayDiscount > 0 && product.badge === 'Hot Deal' ? `${displayDiscount}% OFF` : product.badge}
                </div>
              )}
            </div>

            {/* Sleek Thumbnails */}
            {!isBedspread && (
              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                {productImages.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    className={`relative w-24 h-24 rounded-2xl overflow-hidden bg-[#f8f9fa] shrink-0 transition-all duration-300 ${
                      selectedImage === i 
                        ? 'ring-1 ring-gray-900 ring-offset-2 opacity-100' 
                        : 'opacity-50 hover:opacity-100 hover:bg-gray-100'
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${product.name} view ${i + 1}`}
                      fill
                      sizes="96px"
                      className="object-cover mix-blend-multiply p-2"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Elegant Product Details */}
          <div className="w-full lg:w-1/2 flex flex-col justify-start lg:pt-0 lg:pb-10 max-w-2xl">
            
            {/* Category Breadcrumb */}
            <div className="flex items-center gap-3 mb-8 text-[11px] font-bold text-gray-400 uppercase tracking-[0.2em]">
              <span>{product.category}</span>
              <span>/</span>
              <span>{product.subCategory}</span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-light text-gray-900 tracking-tight leading-[1.1] mb-12">
              {product.name}
            </h1>

            <div 
              className="text-lg md:text-xl text-gray-500 leading-relaxed mb-14 font-light prose prose-lg"
              dangerouslySetInnerHTML={{ __html: product.description }}
            />

            {/* Color Swatches for Bedspreads */}
            {isBedspread && productImages.length > 1 && (
              <div className="mb-10">
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-4">Select Color</h3>
                <div className="flex flex-wrap gap-4">
                  {productImages.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedImage(i)}
                      className={`relative w-16 h-16 rounded-full overflow-hidden shrink-0 transition-all duration-300 ${
                        selectedImage === i 
                          ? 'ring-2 ring-gray-900 ring-offset-2 shadow-md' 
                          : 'ring-1 ring-gray-200 hover:ring-gray-400 hover:shadow-sm opacity-80 hover:opacity-100'
                      }`}
                      title={getColorName(i + 1)}
                    >
                      <Image
                        src={img}
                        alt={`${product.name} color ${i + 1}`}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Refined Ratings */}
            <div className="flex items-center gap-4 mb-16">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <svg
                    key={star}
                    className={`w-4 h-4 ${star <= Math.round(product.rating) ? 'text-gray-900' : 'text-gray-200'}`}
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <span className="text-sm text-gray-500 cursor-pointer hover:text-gray-900 transition-colors">
                {product.reviewCount} Reviews
              </span>
              <span className="w-1 h-1 rounded-full bg-gray-300"></span>
              <span className={`text-sm ${product.inStock ? 'text-gray-500' : 'text-red-500'}`}>
                {product.inStock ? 'In Stock' : 'Sold Out'}
              </span>
            </div>

            {/* Premium Price Tag */}
            <div className="mb-16">
              <div className="flex items-baseline gap-4 mb-3">
                <span className="text-3xl md:text-5xl font-medium text-gray-900">
                  ₹{displayPrice.toLocaleString('en-IN')}
                </span>
                {displayMrp && (
                  <div className="flex items-center gap-4">
                    <span className="text-xl md:text-2xl text-gray-400 font-light line-through">
                      ₹{displayMrp.toLocaleString('en-IN')}
                    </span>
                    <span className="text-xs font-semibold text-gray-900 border border-gray-900 px-3 py-1 rounded-sm">
                      Save {displayDiscount}%
                    </span>
                  </div>
                )}
              </div>
              <p className="text-sm text-gray-400">Inclusive of all taxes. Free shipping applied.</p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 mb-16">
              <button
                onClick={() => {
                  if (isBedspread) {
                    if (isAdding) return;
                    setIsAdding(true);
                    
                    const productToAdd = { ...product, thumbnail: productImages[selectedImage] };
                    const baseVariant = targetVariants[0] || product.sizes?.[0] || {
                      id: 'bedspread-default', label: 'Standard', dimensions: 'Standard', price: product.price, inStock: true 
                    };
                    
                    const variantToAdd = {
                      ...baseVariant,
                      id: `${baseVariant.id}_color_${selectedImage + 1}`,
                      label: `${baseVariant.label} (${getColorName(selectedImage + 1)})`
                    };

                    setTimeout(() => {
                      addItem(productToAdd, variantToAdd as any, 1);
                      setIsAdding(false);
                      setJustAdded(true);
                      setTimeout(() => setJustAdded(false), 2000);
                    }, 500);
                  } else {
                    setModalOpen(true);
                  }
                }}
                disabled={isAdding}
                className={`w-full font-bold py-5 px-8 rounded-full transition-all duration-300 text-lg flex items-center justify-center gap-3 shadow-xl group ${
                  justAdded 
                    ? 'bg-green-600 hover:bg-green-700 text-white shadow-green-600/30' 
                    : 'bg-red-600 hover:bg-red-700 text-white shadow-red-600/30 hover:shadow-red-600/50 hover:-translate-y-0.5'
                }`}
              >
                {isAdding ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>Adding...</span>
                  </>
                ) : justAdded ? (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                    <span>Added to Cart!</span>
                  </>
                ) : (
                  <>
                    <span>{isBedspread ? 'Add to Cart' : 'Select Size & Add to Cart'}</span>
                    <svg className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                  </>
                )}
              </button>
            </div>

            {/* Secondary Actions */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-gray-100 pt-8 mb-12">
              <div className="text-sm text-gray-500">
                <span className="font-semibold text-gray-900">Love this product?</span> Share it with your friends and family!
              </div>
              <button
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({ title: product.name, url: window.location.href });
                  } else {
                    navigator.clipboard.writeText(window.location.href);
                    alert('Link copied to clipboard!');
                  }
                }}
                className="group flex items-center gap-2 text-base font-bold text-gray-900 hover:text-primary transition-colors bg-gray-50 hover:bg-gray-100 px-4 py-2 rounded-full"
              >
                <svg className="w-5 h-5 transition-transform group-hover:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
                Share
              </button>
            </div>

            {/* Key Benefits Grid */}
            {!isBedspread && (
              <div className="mb-14">
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-5">Key Benefits</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* 1. Warranty */}
                  <div className="flex items-center gap-4 px-5 py-4 rounded-2xl border border-gray-200/80 bg-white hover:border-gray-300 transition-colors shadow-sm">
                    <div className="w-11 h-11 rounded-full border border-gray-200/80 flex items-center justify-center shrink-0">
                      <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" /></svg>
                    </div>
                    <span className="text-sm font-medium text-gray-800 leading-snug">
                      {product.specifications?.Warranty || '10 Years Warranty'}
                    </span>
                  </div>
                  {/* 2. Spine Alignment */}
                  <div className="flex items-center gap-4 px-5 py-4 rounded-2xl border border-gray-200/80 bg-white hover:border-gray-300 transition-colors shadow-sm">
                    <div className="w-11 h-11 rounded-full border border-gray-200/80 flex items-center justify-center shrink-0">
                      <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                    </div>
                    <span className="text-sm font-medium text-gray-800 leading-snug">Natural Spine Alignment For Happy Back</span>
                  </div>
                  {/* 3. Breathable Fabric */}
                  <div className="flex items-center gap-4 px-5 py-4 rounded-2xl border border-gray-200/80 bg-white hover:border-gray-300 transition-colors shadow-sm">
                    <div className="w-11 h-11 rounded-full border border-gray-200/80 flex items-center justify-center shrink-0">
                      <svg className="w-5 h-5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" /></svg>
                    </div>
                    <span className="text-sm font-medium text-gray-800 leading-snug">Breathable Knitted Fabric</span>
                  </div>
                  {/* 4. Responsive Bounce */}
                  <div className="flex items-center gap-4 px-5 py-4 rounded-2xl border border-gray-200/80 bg-white hover:border-gray-300 transition-colors shadow-sm">
                    <div className="w-11 h-11 rounded-full border border-gray-200/80 flex items-center justify-center shrink-0">
                      <svg className="w-5 h-5 text-fuchsia-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                    </div>
                    <span className="text-sm font-medium text-gray-800 leading-snug">Responsive Bounce</span>
                  </div>
                  {/* 5. Anti-Microbial */}
                  <div className="flex items-center gap-4 px-5 py-4 rounded-2xl border border-gray-200/80 bg-white hover:border-gray-300 transition-colors shadow-sm">
                    <div className="w-11 h-11 rounded-full border border-gray-200/80 flex items-center justify-center shrink-0">
                      <svg className="w-5 h-5 text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                    </div>
                    <span className="text-sm font-medium text-gray-800 leading-snug">Anti-Microbial</span>
                  </div>
                  {/* 6. Motion Isolation */}
                  <div className="flex items-center gap-4 px-5 py-4 rounded-2xl border border-gray-200/80 bg-white hover:border-gray-300 transition-colors shadow-sm">
                    <div className="w-11 h-11 rounded-full border border-gray-200/80 flex items-center justify-center shrink-0">
                      <svg className="w-5 h-5 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                    </div>
                    <span className="text-sm font-medium text-gray-800 leading-snug">Motion Isolation</span>
                  </div>
                </div>
              </div>
            )}

            {/* Trust Badges */}
            <div className="flex flex-col sm:flex-row gap-6 mt-8 pt-8 border-t border-gray-100">
              <div className="flex items-center gap-3 bg-blue-50/50 px-4 py-3 rounded-xl">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900 leading-tight">100% Secure</p>
                  <p className="text-xs text-gray-500">Safe Checkout</p>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-emerald-50/50 px-4 py-3 rounded-xl">
                <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" /></svg>
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900 leading-tight">Direct Factory</p>
                  <p className="text-xs text-gray-500">Premium Quality</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      <SizeSelectorModal
        product={product}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        selectedColorImage={isBedspread ? productImages[selectedImage] : undefined}
        selectedColorIndex={isBedspread ? selectedImage + 1 : undefined}
      />
    </div>
  );
}
