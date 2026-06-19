'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Product } from '@/types';
import SizeSelectorModal from './SizeSelectorModal';
import { useWishlist } from '@/context/WishlistContext';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const [imgError, setImgError] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const { toggleItem, isInWishlist } = useWishlist();
  
  const [isClient, setIsClient] = useState(false);
  useEffect(() => setIsClient(true), []);

  const discount = product.discount ?? 0;
  const currentPrice = product.price;
  const inWishlist = isClient ? isInWishlist(product.id) : false;

  return (
    <>
      <div className="group bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-[0_20px_40px_-15px_rgba(218,33,40,0.15)] hover:border-primary/30 hover:-translate-y-2 transition-all duration-500 ease-out flex flex-col relative">
        
        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleItem(product);
          }}
          className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-md text-gray-400 hover:text-primary transition-colors z-20"
          aria-label="Toggle Wishlist"
        >
          <svg className={`w-5 h-5 transition-colors ${inWishlist ? 'fill-primary text-primary' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={inWishlist ? 1 : 2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>

        <Link href={`/product/${product.slug}`} className="relative block overflow-hidden aspect-[4/3] z-10">
          {!imgError ? (
            <Image
              src={product.thumbnail}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/10 to-primary/10 flex items-center justify-center">
              <svg className="w-16 h-16 text-primary/30" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 6h16M4 12h16M4 18h16" /></svg>
            </div>
          )}
          {product.badge && (
            <div className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold text-white shadow-lg
              ${product.badgeColor === 'red' ? 'bg-red-600' : ''}
              ${product.badgeColor === 'green' ? 'bg-green-600' : ''}
              ${product.badgeColor === 'blue' ? 'bg-primary' : ''}
              ${product.badgeColor === 'yellow' ? 'bg-yellow-500' : ''}
              ${!product.badgeColor ? 'bg-primary' : ''}`}
            >
              {product.badge === 'Hot Deal' && discount > 0 ? `${discount}% OFF` : product.badge}
            </div>
          )}
          {discount > 0 && !product.badge && (
            <div className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold text-white bg-red-600 shadow-lg">
              {discount}% OFF
            </div>
          )}
        </Link>

        <div className="p-4 flex flex-col flex-1">
          <div className="text-xs text-primary font-semibold uppercase tracking-wider mb-1">
            {product.category} &middot; {product.subCategory}
          </div>

          <Link href={`/product/${product.slug}`}>
            <h3 className="font-semibold text-gray-900 text-sm md:text-base leading-snug mb-2 hover:text-primary transition-colors line-clamp-2">
              {product.name}
            </h3>
          </Link>

          <div className="flex items-center gap-2 mb-3">
            <div className="flex items-center">
              {[1, 2, 3, 4, 5].map((star) => (
                <svg
                  key={star}
                  className={`w-3.5 h-3.5 ${star <= Math.round(product.rating) ? 'text-yellow-400' : 'text-gray-200'}`}
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <span className="text-xs text-gray-500">({product.reviewCount})</span>
          </div>

          <div className="flex items-baseline gap-2 mb-3">
            <span className="text-xl font-bold text-primary">₹{currentPrice.toLocaleString('en-IN')}</span>
            {product.originalPrice && (
              <>
                <span className="text-sm text-gray-400 line-through">₹{product.originalPrice.toLocaleString('en-IN')}</span>
                <span className="text-xs font-semibold text-green-600">{discount}% off</span>
              </>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5 mb-4">
            {product.features.slice(0, 3).map((feat, i) => (
              <span key={i} className="inline-flex items-center gap-1 text-xs text-gray-500">
                <svg className="w-3 h-3 text-green-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                {feat}
              </span>
            ))}
          </div>

          <div className="mt-auto space-y-2.5">
            <button
              onClick={() => setModalOpen(true)}
              className="w-full bg-primary hover:bg-primary-dark text-white font-semibold py-2.5 px-4 rounded-xl transition-all duration-300 text-sm flex items-center justify-center gap-2 group-hover:shadow-[0_8px_20px_-6px_rgba(218,33,40,0.5)] group-hover:-translate-y-0.5"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
              Select Size & Add to Cart
            </button>
            <Link
              href={`/product/${product.slug}`}
              className="block w-full text-center border-2 border-transparent text-gray-600 bg-gray-50 font-medium py-2 px-4 rounded-xl transition-all duration-300 text-sm group-hover:border-primary/20 hover:!border-primary hover:text-primary hover:bg-white"
            >
              View Details
            </Link>
          </div>
        </div>
      </div>

      <SizeSelectorModal
        product={product}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
}
