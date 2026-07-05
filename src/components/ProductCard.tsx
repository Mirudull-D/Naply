'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Product } from '@/types';
import { useWishlist } from '@/context/WishlistContext';

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

export default function ProductCard({ product, priority = false }: ProductCardProps) {
  const [imgError, setImgError] = useState(false);
  const { toggleItem, isInWishlist } = useWishlist();
  
  const [isClient, setIsClient] = useState(false);
  useEffect(() => setIsClient(true), []);

  const discount = 12;
  const currentPrice = product.price;
  const inWishlist = isClient ? isInWishlist(product.id) : false;

  // Fake sold count based on id for demo purposes (deterministic to avoid hydration mismatch)
  const soldCount = useMemo(() => {
    let hash = 0;
    for (let i = 0; i < product.id.length; i++) {
      hash = product.id.charCodeAt(i) + ((hash << 5) - hash);
    }
    return (Math.abs(hash) % 3000) + 1000;
  }, [product.id]);

  // Use Set to get unique size labels
  const uniqueSizes = Array.from(new Set(product.sizes?.map(s => s.label) || []));
  const displaySizes = uniqueSizes.length > 0 ? uniqueSizes : ['Single', 'Double', 'Queen', 'King'];

  return (
    <Link 
      href={`/product/${product.slug}`}
      className="group relative flex flex-col bg-white rounded-xl overflow-hidden transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-gray-200"
    >
      {/* Image Container */}
      <div className="relative w-full aspect-[4/3] bg-gray-100 overflow-hidden z-10">
        {!imgError ? (
          <Image
            src={product.thumbnail}
            alt={product.name}
            fill
            priority={priority}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-gray-400 font-medium text-sm">No Image</span>
          </div>
        )}
        
        {/* Discount Badge - Top Right */}
        {discount > 0 && (
          <div className="absolute top-0 right-4 bg-red-600 text-white font-bold text-sm px-2.5 py-1.5 rounded-b-lg shadow-sm flex flex-col items-center justify-center leading-none z-20">
            <span>{discount}%</span>
            <span className="text-[10px]">Off</span>
          </div>
        )}

        {/* Rating Badge - Bottom Right */}
        <div className="absolute bottom-3 right-3 bg-red-600 text-white text-[11px] font-bold px-2 py-1 rounded-md shadow-sm flex items-center gap-1 z-20">
          <span>{product.rating.toFixed(1)}</span>
          <svg className="w-3 h-3 fill-current" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
          <span className="opacity-80 ml-0.5">|</span>
          <span className="ml-0.5">{product.reviewCount > 1000 ? `${(product.reviewCount/1000).toFixed(1)}K` : product.reviewCount}</span>
        </div>
      </div>

      {/* Content Container */}
      <div className="p-4 flex flex-col flex-1 bg-white relative">
        <h3 className="text-base font-semibold text-gray-900 leading-tight mb-2 group-hover:text-red-600 transition-colors line-clamp-1">
          {product.name}
        </h3>

        <div className="flex items-baseline gap-1.5 mb-3">
          <span className="text-lg font-bold text-gray-900">
            ₹{currentPrice.toLocaleString('en-IN')}
          </span>
          {product.mrp && (
            <span className="text-sm text-gray-400 line-through">
              ₹{product.mrp.toLocaleString('en-IN')}
            </span>
          )}
          {discount > 0 && (
            <span className="text-xs font-bold text-red-600 ml-1">
              {discount}% off
            </span>
          )}
        </div>

        {/* Features List */}
        <div className="space-y-1.5 mb-4">
          {product.features.slice(0, 3).map((feat, i) => (
            <div key={i} className="flex items-start gap-2 text-xs text-gray-500">
              <svg className="w-4 h-4 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
              </svg>
              <span className="line-clamp-1">{feat}</span>
            </div>
          ))}
        </div>

        <hr className="border-gray-100 my-3" />

        {/* Sizes */}
        <div className="flex flex-wrap gap-2 mb-4">
          {displaySizes.map((size, idx) => (
            <span key={idx} className="px-2 py-0.5 text-[10px] text-gray-600 border border-gray-200 rounded-full">
              {size}
            </span>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-auto flex items-center gap-1.5 text-xs font-semibold text-gray-900">
          <span className="text-orange-500 text-sm">🔥</span>
          {soldCount}+ sold last month
        </div>
      </div>
    </Link>
  );
}
