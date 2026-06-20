'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { type Product } from '@/types';
import SizeSelectorModal from './SizeSelectorModal';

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

  const discount = product.discount ?? 0;
  const inWishlist = isClient ? isInWishlist(product.id) : false;

  return (
    <div className="bg-[#fcfcfc] min-h-screen">
      <div className="container-main py-10 md:py-16">
        <div className="flex flex-col lg:flex-row gap-12 lg:gap-24 items-start">
          
          {/* Left: Premium Image Gallery (Sticky) */}
          <div className="w-full lg:w-3/5 lg:sticky lg:top-24 space-y-6">
            {/* Main Hero Image */}
            <div className="relative aspect-[4/3] rounded-[2rem] overflow-hidden bg-white shadow-[0_20px_50px_-12px_rgba(0,0,0,0.05)] border border-gray-100/50 group">
              <Image
                src={productImages[selectedImage]}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              {/* Elegant Badge */}
              {product.badge && (
                <div className="absolute top-6 left-6 px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase bg-white/90 backdrop-blur-md text-primary border border-white/20 shadow-lg">
                  {discount > 0 && product.badge === 'Hot Deal' ? `${discount}% OFF` : product.badge}
                </div>
              )}
            </div>

            {/* Thumbnails */}
            <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
              {productImages.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`relative w-32 h-24 rounded-2xl overflow-hidden shrink-0 transition-all duration-300 ${
                    selectedImage === i 
                      ? 'ring-2 ring-primary ring-offset-4 scale-95 shadow-md' 
                      : 'border border-gray-200 hover:border-gray-300 opacity-70 hover:opacity-100 hover:scale-95'
                  }`}
                >
                  <Image
                    src={img}
                    alt={`${product.name} view ${i + 1}`}
                    fill
                    sizes="128px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Right: Elegant Product Details */}
          <div className="w-full lg:w-2/5 flex flex-col justify-center">
            
            {/* Category Breadcrumb */}
            <div className="flex items-center gap-2 mb-4">
              <span className="px-3 py-1 bg-gray-100 rounded-full text-xs font-bold text-gray-500 uppercase tracking-widest">
                {product.category}
              </span>
              <span className="text-gray-300">&bull;</span>
              <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">
                {product.subCategory}
              </span>
            </div>

            <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight leading-[1.1] mb-6">
              {product.name}
            </h1>

            {/* Refined Ratings */}
            <div className="flex items-center gap-4 mb-8">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <svg
                    key={star}
                    className={`w-5 h-5 ${star <= Math.round(product.rating) ? 'text-[#eab308]' : 'text-gray-200'}`}
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <span className="text-sm font-medium text-gray-500 underline decoration-dashed underline-offset-4 cursor-pointer hover:text-gray-800 transition-colors">
                {product.reviewCount} Reviews
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-gray-300"></span>
              <span className={`text-sm font-bold tracking-wide ${product.inStock ? 'text-green-600' : 'text-red-500'}`}>
                {product.inStock ? 'In Stock Ready' : 'Sold Out'}
              </span>
            </div>

            <p className="text-lg text-gray-600 leading-relaxed mb-8 font-light">
              {product.shortDescription}
            </p>

            {/* Premium Price Tag */}
            <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm mb-10">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Starting at</p>
              <div className="flex items-baseline gap-4">
                <span className="text-4xl font-extrabold text-primary">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
                {product.originalPrice && (
                  <div className="flex items-center gap-3">
                    <span className="text-xl text-gray-300 font-medium line-through decoration-2">
                      ₹{product.originalPrice.toLocaleString('en-IN')}
                    </span>
                    <span className="text-xs font-bold text-white bg-green-500 px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
                      Save {discount}%
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-4 mb-12">
              <button
                onClick={() => setModalOpen(true)}
                className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-5 px-8 rounded-2xl transition-all duration-300 text-lg flex items-center justify-center gap-3 shadow-[0_10px_40px_-10px_rgba(218,33,40,0.5)] hover:shadow-[0_10px_40px_-5px_rgba(218,33,40,0.7)] hover:-translate-y-1"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                Select Size & Add to Cart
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
                className="w-full border-2 border-gray-200 text-gray-700 hover:border-gray-900 hover:text-gray-900 font-bold py-4 px-8 rounded-2xl transition-all duration-300 text-base flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
                Share This Mattress
              </button>
              <button
                onClick={() => toggleItem(product)}
                className={`w-full border-2 ${inWishlist ? 'border-primary text-primary bg-red-50' : 'border-gray-200 text-gray-700 hover:border-gray-900 hover:text-gray-900'} font-bold py-4 px-8 rounded-2xl transition-all duration-300 text-base flex items-center justify-center gap-2`}
              >
                <svg className={`w-5 h-5 transition-colors ${inWishlist ? 'fill-primary text-primary' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={inWishlist ? 1 : 2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                {inWishlist ? 'Saved to Wishlist' : 'Add to Wishlist'}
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
    </div>
  );
}
