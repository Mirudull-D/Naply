'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { type Product } from '@/types';
import SizeSelectorModal from './SizeSelectorModal';
import ReviewSection from './ReviewSection';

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
  
  // recalculate discount percentage if mrp exists
  const displayDiscount = displayMrp && displayMrp > displayPrice 
    ? Math.round(((displayMrp - displayPrice) / displayMrp) * 100) 
    : (product.discount ?? 0);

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

            <p className="text-lg md:text-xl text-gray-500 leading-relaxed mb-14 font-light">
              {product.shortDescription}
            </p>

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
                onClick={() => setModalOpen(true)}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-5 px-8 rounded-full transition-all duration-300 text-lg flex items-center justify-center gap-3 shadow-xl shadow-red-600/30 hover:shadow-red-600/50 hover:-translate-y-0.5 group"
              >
                <span>Select Size & Add to Cart</span>
                <svg className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
              </button>
            </div>

            {/* Secondary Actions */}
            <div className="flex items-center gap-8 border-t border-gray-100 pt-8 mb-12">
              <button
                onClick={() => toggleItem(product)}
                className={`group flex items-center gap-2 text-sm font-medium transition-colors ${inWishlist ? 'text-red-500' : 'text-gray-500 hover:text-gray-900'}`}
              >
                <svg className={`w-5 h-5 transition-transform group-hover:scale-110 ${inWishlist ? 'fill-current' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                {inWishlist ? 'Saved' : 'Save'}
              </button>
              
              <button
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({ title: product.name, url: window.location.href });
                  } else {
                    navigator.clipboard.writeText(window.location.href);
                    alert('Link copied to clipboard!');
                  }
                }}
                className="group flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors"
              >
                <svg className="w-5 h-5 transition-transform group-hover:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
                Share
              </button>
            </div>

            {/* Quick Specs */}
            {/* Quick Specs */}
            <div className="grid grid-cols-2 gap-x-8 gap-y-6 mb-8">
              <div>
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Key Benefits</h3>
                <ul className="space-y-3">
                  {product.features.slice(0,3).map((feat, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm font-medium text-gray-700">
                      <div className="mt-0.5 w-4 h-4 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <svg className="w-2.5 h-2.5 text-primary" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                      </div>
                      {feat}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Materials</h3>
                <div className="flex flex-col gap-2">
                  {product.materials.slice(0,3).map((mat, i) => (
                    <span key={i} className="text-sm font-medium text-gray-700 border-b border-gray-100 pb-2 inline-block w-full">{mat}</span>
                  ))}
                </div>
              </div>
            </div>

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
      />

      <ReviewSection productId={product.id} productSlug={product.slug || product.id} />
    </div>
  );
}
