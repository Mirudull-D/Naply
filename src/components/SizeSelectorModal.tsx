'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { type Product, type Size } from '@/types';
import { useCart } from '@/context/CartContext';

interface SizeSelectorModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
}

export default function SizeSelectorModal({ product, isOpen, onClose }: SizeSelectorModalProps) {
  const { addItem } = useCart();
  const router = useRouter();
  const discount = product.discount ?? 0;

  const activeSizes = product.sizes?.filter((s) => s.inStock !== false) || [];
  const availableBedSizes = Array.from(new Set(activeSizes.map((s) => s.label)));

  const [bedSize, setBedSize] = useState<string>('');
  const [selectedVariant, setSelectedVariant] = useState<Size | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);

  // Initialize selection when opened or available sizes change
  useEffect(() => {
    if (isOpen && availableBedSizes.length > 0) {
      setIsAdded(false);
      const initialBedSize = availableBedSizes[0];
      setBedSize(initialBedSize);
      
      const variantsForSize = activeSizes.filter(s => s.label === initialBedSize);
      setSelectedVariant(variantsForSize.length > 0 ? variantsForSize[0] : null);
      setQuantity(1);
    }
  }, [isOpen]);

  // When bedSize changes, select the first available variant for that size
  useEffect(() => {
    if (bedSize) {
      const variantsForSize = activeSizes.filter(s => s.label === bedSize);
      if (variantsForSize.length > 0 && !variantsForSize.find(v => v.id === selectedVariant?.id)) {
        setSelectedVariant(variantsForSize[0]);
      }
    }
  }, [bedSize, activeSizes]);

  const handleBackdropClick = useCallback((e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  }, [onClose]);

  if (!isOpen) return null;

  if (activeSizes.length === 0) {
    return (
      <div
        style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', backgroundColor: 'rgba(0,0,0,0.5)' }}
        onClick={handleBackdropClick}
      >
        <div style={{ backgroundColor: 'white', borderRadius: '24px', padding: '24px', position: 'relative' }}>
          <p className="text-center text-gray-500 font-medium">No available sizes for this product.</p>
          <button onClick={onClose} className="mt-4 w-full bg-gray-100 py-2 rounded-xl text-gray-800 font-bold">Close</button>
        </div>
      </div>
    );
  }

  const variantsForSelectedSize = activeSizes.filter(s => s.label === bedSize);
  
  // Calculate final price based on selected variant and quantity
  const rawPrice = selectedVariant ? selectedVariant.price * quantity : 0;
  const discountedPrice = discount > 0 ? rawPrice - (rawPrice * discount / 100) : rawPrice;
  const originalPrice = rawPrice;

  const handleAddToCart = () => {
    if (!selectedVariant) return;
    addItem(product, selectedVariant, quantity);
    setIsAdded(true);
  };

  if (isAdded && selectedVariant) {
    return (
      <div
        style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', backgroundColor: 'rgba(0,0,0,0.5)' }}
        onClick={handleBackdropClick}
      >
        <div style={{ backgroundColor: 'white', borderRadius: '24px', width: '100%', maxWidth: '400px', padding: '32px', position: 'relative', textAlign: 'center' }} className="shadow-2xl">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
          </div>
          <h3 className="text-2xl font-black text-gray-900 mb-2">Added to Cart!</h3>
          <p className="text-gray-500 font-medium mb-6">
            <span className="font-bold text-gray-800">{quantity}x</span> {product.name} ({selectedVariant.label}, {selectedVariant.dimensions.replace(' x ', ' × ')}) has been successfully added to your cart.
          </p>
          <div className="space-y-3">
            <button
              onClick={() => { router.push('/cart'); }}
              className="w-full bg-[#dc2626] hover:bg-red-700 text-white shadow-lg shadow-red-200 hover:shadow-red-300 font-bold py-3.5 px-4 rounded-xl transition-all active:scale-95"
            >
              View Cart & Checkout
            </button>
            <button
              onClick={onClose}
              className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold py-3.5 px-4 rounded-xl transition-all active:scale-95"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', backgroundColor: 'rgba(0,0,0,0.5)' }}
      onClick={handleBackdropClick}
    >
      <div 
        style={{ backgroundColor: 'white', borderRadius: '24px', width: '100%', maxWidth: '460px', maxHeight: '95vh', overflowY: 'auto', padding: '24px', position: 'relative' }}
        className="shadow-2xl scrollbar-hide"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 hover:bg-gray-100 rounded-full transition-colors text-gray-500 hover:text-gray-900"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="space-y-6">
          {/* Bed Size Category Section */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-3">Bed Size</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {availableBedSizes.map((s) => (
                <button
                  key={s}
                  onClick={() => setBedSize(s)}
                  className={`px-4 py-3 text-sm font-semibold rounded-[12px] border-2 transition-all text-center ${
                    bedSize === s
                      ? 'border-[#dc2626] bg-red-50 text-red-700 shadow-sm'
                      : 'border-transparent bg-[#f8f9fa] text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Exact Dimension Variant Section */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-3">Exact Dimension (inch)</label>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-2 scrollbar-hide">
              {variantsForSelectedSize.map((variant) => (
                <button
                  key={variant.id}
                  onClick={() => setSelectedVariant(variant)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border-2 transition-all ${
                    selectedVariant?.id === variant.id
                      ? 'border-[#dc2626] bg-red-50 text-red-700 shadow-sm'
                      : 'border-gray-100 bg-white text-gray-600 hover:border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <span className="font-bold">{variant.dimensions.replace(' x ', ' × ')}</span>
                  <span className={`text-sm font-bold ${selectedVariant?.id === variant.id ? 'text-red-700' : 'text-gray-900'}`}>
                    ₹{variant.price.toLocaleString('en-IN')}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Quantity Section */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-3">Quantity</label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setQuantity(q => Math.max(1, q - 1))}
                className="w-12 h-12 rounded-xl border-2 border-gray-100 flex items-center justify-center hover:bg-gray-50 hover:border-gray-200 active:scale-95 transition-all text-gray-600 font-bold"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M20 12H4" /></svg>
              </button>
              <div className="flex-1 h-12 flex items-center justify-center bg-gray-50 rounded-xl font-extrabold text-xl text-gray-900 border border-gray-100 shadow-inner">
                {quantity}
              </div>
              <button
                type="button"
                onClick={() => setQuantity(q => Math.min(10, q + 1))}
                className="w-12 h-12 rounded-xl border-2 border-gray-100 flex items-center justify-center hover:bg-gray-50 hover:border-gray-200 active:scale-95 transition-all text-gray-600 font-bold"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>
              </button>
            </div>
          </div>

          {/* Divider */}
          <div className="h-px bg-gray-100 my-2" />

          {/* Total Price & Add to Cart */}
          <div className="space-y-4">
            <div className="flex items-end justify-between px-2">
              <div className="text-sm font-bold text-gray-500 uppercase tracking-wide">Total Price</div>
              <div className="text-right">
                {discount > 0 && (
                  <div className="text-sm text-gray-400 line-through decoration-2 font-semibold">
                    ₹{originalPrice.toLocaleString('en-IN')}
                  </div>
                )}
                <div className="text-3xl font-extrabold text-gray-900 tracking-tight">
                  ₹{discountedPrice.toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={handleAddToCart}
                disabled={!selectedVariant}
                className="w-full bg-[#dc2626] hover:bg-red-700 text-white shadow-lg shadow-red-200 hover:shadow-red-300 font-bold py-4 px-4 rounded-xl transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-lg"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
