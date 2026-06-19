'use client';

import { useState, useEffect, useCallback } from 'react';
import { type Product, type Size } from '@/types';
import { useCart } from '@/context/CartContext';

interface SizeSelectorModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
}

const bedSizes = ['Single', 'Double', 'Queen', 'King', 'Custom Size'] as const;
const heights = ['6"', '8"', '10"'] as const;

const dimensionOptions: Record<string, string[]> = {
  'Single': ['72" x 30"', '72" x 32"', '72" x 36"', '75" x 30"', '75" x 36"', '78" x 36"'],
  'Double': ['72" x 48"', '72" x 54"', '75" x 48"', '75" x 54"', '78" x 48"', '78" x 54"'],
  'Queen': ['72" x 60"', '72" x 66"', '75" x 60"', '75" x 66"', '78" x 60"', '78" x 66"', '80" x 60"'],
  'King': ['72" x 72"', '72" x 78"', '75" x 72"', '75" x 78"', '78" x 72"', '78" x 78"', '80" x 72"', '80" x 78"'],
  'Custom Size': ['Custom'],
};

const basePrices: Record<string, number> = {
  'Single': 1,
  'Double': 1.3,
  'Queen': 1.6,
  'King': 2.0,
  'Custom Size': 1.8,
};

function calculatePrice(
  basePrice: number,
  bedSize: string,
  height: string,
  dimension: string,
  quantity: number,
  discount: number,
  customWidth: number = 72,
  customLength: number = 36
): { price: number; originalPrice: number; discountedPrice: number } {
  const heightMultiplier = parseInt(height) / 5;

  let areaMultiplier = 1;
  if (dimension === 'Custom' || bedSize === 'Custom Size') {
    areaMultiplier = (customWidth * customLength) / (72 * 30);
  } else {
    const match = dimension.match(/(\d+)/g);
    if (match && match.length >= 2) {
      const w = parseInt(match[0]);
      const l = parseInt(match[1]);
      areaMultiplier = (w * l) / (72 * 30);
    }
  }

  const sizeMultiplier = basePrices[bedSize] || 1;
  const rawPrice = basePrice * sizeMultiplier * heightMultiplier * areaMultiplier;
  
  // Calculate single item prices first
  const singleDiscountedPrice = Math.round(rawPrice);
  const singleOriginalPrice = Math.round(singleDiscountedPrice / (1 - discount / 100));

  // Multiply by quantity
  const discountedPrice = singleDiscountedPrice * quantity;
  const originalPrice = singleOriginalPrice * quantity;

  return { price: discountedPrice, originalPrice, discountedPrice };
}

export default function SizeSelectorModal({ product, isOpen, onClose }: SizeSelectorModalProps) {
  const { addItem } = useCart();
  const discount = product.discount ?? 0;

  const [bedSize, setBedSize] = useState<string>('Single');
  const [height, setHeight] = useState('6"');
  const [dimension, setDimension] = useState(dimensionOptions['Single'][0]);
  const [quantity, setQuantity] = useState(1);
  const [customWidth, setCustomWidth] = useState<number>(72);
  const [customLength, setCustomLength] = useState<number>(36);

  useEffect(() => {
    if (isOpen) {
      setBedSize('Single');
      setHeight('6"');
      setDimension(dimensionOptions['Single'][0]);
      setQuantity(1);
      setCustomWidth(72);
      setCustomLength(36);
    }
  }, [isOpen]);

  useEffect(() => {
    const options = dimensionOptions[bedSize] || dimensionOptions['Single'];
    if (!options.includes(dimension)) {
      setDimension(options[0]);
    }
  }, [bedSize, dimension]);

  const { price, originalPrice, discountedPrice } = calculatePrice(
    product.price,
    bedSize,
    height,
    dimension,
    quantity,
    discount,
    customWidth,
    customLength
  );

  const handleBackdropClick = useCallback((e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  }, [onClose]);

  const handleAddToCart = () => {
    const isCustom = bedSize === 'Custom Size';
    const finalDimension = isCustom ? `${customWidth}" x ${customLength}"` : dimension;
    const finalId = isCustom 
      ? `${product.id}-Custom-${customWidth}x${customLength}-${height}`
      : `${product.id}-${bedSize}-${dimension}-${height}`;

    const customSize: Size = {
      id: finalId,
      label: bedSize,
      dimensions: `${finalDimension} x ${height}`,
      price: discountedPrice / quantity,
      inStock: true,
    };
    addItem(product, customSize, quantity);
    onClose();
    alert(`${product.name} (${bedSize}, ${finalDimension}, ${height}) x ${quantity} added to cart!`);
  };

  const handleBuyNow = () => {
    const isCustom = bedSize === 'Custom Size';
    const finalDimension = isCustom ? `${customWidth}" x ${customLength}"` : dimension;
    const finalId = isCustom 
      ? `${product.id}-Custom-${customWidth}x${customLength}-${height}`
      : `${product.id}-${bedSize}-${dimension}-${height}`;

    const customSize: Size = {
      id: finalId,
      label: bedSize,
      dimensions: `${finalDimension} x ${height}`,
      price: discountedPrice / quantity,
      inStock: true,
    };
    addItem(product, customSize, quantity);
    onClose();
    window.location.href = '/cart';
  };

  if (!isOpen) return null;

  return (
    <div
      style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', backgroundColor: 'rgba(0,0,0,0.5)' }}
      onClick={handleBackdropClick}
    >
      <div 
        style={{ backgroundColor: 'white', borderRadius: '24px', width: '100%', maxWidth: '460px', maxHeight: '95vh', overflowY: 'auto', padding: '24px', position: 'relative' }}
        className="shadow-2xl"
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
          {/* Bed Size Section */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-3">Size</label>
            <div className="grid grid-cols-3 gap-3" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '12px' }}>
              {bedSizes.map((s) => (
                <button
                  key={s}
                  onClick={() => setBedSize(s)}
                  style={{ gridColumn: s === 'Custom Size' ? 'span 2 / span 2' : 'auto' }}
                  className={`px-4 py-3.5 text-sm font-semibold rounded-[12px] border-2 transition-all text-center ${
                    bedSize === s
                      ? 'border-[#dc2626] bg-white text-gray-900 shadow-sm'
                      : 'border-transparent bg-[#f8f9fa] text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Height Section */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-3">Height (inch)</label>
            <div className="grid grid-cols-3 gap-3" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '12px' }}>
              {heights.map((h) => {
                const numericHeight = h.replace(/"/g, '');
                return (
                  <button
                    key={h}
                    onClick={() => setHeight(h)}
                    className={`py-3 text-sm font-semibold rounded-[12px] border-2 transition-all text-center ${
                      height === h
                        ? 'border-[#dc2626] bg-white text-gray-900 shadow-sm'
                        : 'border-transparent bg-[#f8f9fa] text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    }`}
                  >
                    {numericHeight}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dimension and Quantity Side-by-Side */}
          <div>
            {bedSize === 'Custom Size' ? (
              <div className="bg-gray-50 border border-gray-200 rounded-[16px] p-4 space-y-4 animate-fade-in">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-gray-800">Custom Dimensions</span>
                  <span className="text-xs font-semibold text-[#dc2626] bg-red-50 px-2.5 py-1 rounded-full">
                    Area: {((customWidth * customLength) / 144).toFixed(1)} sq ft
                  </span>
                </div>
                <div className="flex gap-4">
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <label className="block text-xs font-semibold text-gray-600">Width (inches)</label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setCustomWidth((w) => Math.max(30, w - 1))}
                        className="w-9 h-9 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-gray-200 active:scale-95 transition-all text-gray-600 bg-white font-bold"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M20 12H4" /></svg>
                      </button>
                      <input
                        type="number"
                        min={30}
                        max={100}
                        value={customWidth}
                        onChange={(e) => setCustomWidth(Math.max(30, Math.min(100, parseInt(e.target.value) || 30)))}
                        className="w-16 text-center py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#dc2626]/20 focus:border-[#dc2626] outline-none text-sm font-bold bg-white [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                      <button
                        type="button"
                        onClick={() => setCustomWidth((w) => Math.max(30, Math.min(100, w + 1)))}
                        className="w-9 h-9 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-gray-200 active:scale-95 transition-all text-gray-600 bg-white font-bold"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 min-w-0 space-y-1.5">
                    <label className="block text-xs font-semibold text-gray-600">Length (inches)</label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setCustomLength((l) => Math.max(30, l - 1))}
                        className="w-9 h-9 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-gray-200 active:scale-95 transition-all text-gray-600 bg-white font-bold"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M20 12H4" /></svg>
                      </button>
                      <input
                        type="number"
                        min={30}
                        max={100}
                        value={customLength}
                        onChange={(e) => setCustomLength(Math.max(30, Math.min(100, parseInt(e.target.value) || 30)))}
                        className="w-16 text-center py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#dc2626]/20 focus:border-[#dc2626] outline-none text-sm font-bold bg-white [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                      <button
                        type="button"
                        onClick={() => setCustomLength((l) => Math.max(30, Math.min(100, l + 1)))}
                        className="w-9 h-9 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-gray-200 active:scale-95 transition-all text-gray-600 bg-white font-bold"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>
                      </button>
                    </div>
                  </div>
                </div>
                <p className="text-[11px] text-gray-500 leading-normal">
                  Enter size details (30" - 100"). The price will adjust automatically based on the custom area.
                </p>
              </div>
            ) : (
              <div className="flex gap-6 items-end">
                <div className="flex-[3] min-w-0">
                  <label className="block text-sm font-bold text-gray-700 mb-2">Dimension (inch)</label>
                  <div className="relative">
                    <select
                      value={dimension}
                      onChange={(e) => setDimension(e.target.value)}
                      className="w-full px-4 py-3 bg-[#f8f9fa] text-gray-900 rounded-[12px] focus:outline-none text-sm font-semibold appearance-none cursor-pointer pr-10"
                    >
                      {(dimensionOptions[bedSize] || dimensionOptions['Single']).map((d) => (
                        <option key={d} value={d}>
                          {d.replace(/"/g, '').replace(/\s+/g, '')}
                        </option>
                      ))}
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-gray-500">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="flex-[2] min-w-0">
                  <label className="block text-sm font-bold text-gray-700 mb-2">Quantity</label>
                  <div className="flex items-center justify-between bg-[#f8f9fa] rounded-[12px] px-3 h-[45px]">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="text-gray-500 hover:text-gray-900 transition-colors w-8 h-8 flex items-center justify-center text-lg font-bold"
                    >
                      —
                    </button>
                    <span className="text-sm font-bold text-gray-900 w-8 text-center">{quantity}</span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="text-gray-500 hover:text-gray-900 transition-colors w-8 h-8 flex items-center justify-center text-lg font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Pricing Info Section */}
          <div className="pt-2">
            <div className="flex items-baseline mb-1">
              <span className="text-3xl font-extrabold text-gray-900">
                ₹{discountedPrice.toLocaleString('en-IN')}.00
              </span>
              <span className="text-sm text-gray-400 line-through ml-2.5 font-medium">
                MRP ₹{originalPrice.toLocaleString('en-IN')}.00
              </span>
              {discount > 0 && (
                <span className="text-sm text-[#dc2626] font-bold ml-2">
                  ({discount}% Off)
                </span>
              )}
            </div>
            <div className="text-xs text-gray-400 font-medium">
              (Inclusive of all Taxes)
            </div>
          </div>

          {/* Action Buttons Section */}
          <div className="flex gap-4 pt-2">
            <button
              onClick={handleAddToCart}
              className="flex-1 border-2 border-[#dc2626] text-[#dc2626] hover:bg-red-50/50 font-bold py-3 px-5 rounded-full transition-all flex items-center justify-between group cursor-pointer"
            >
              <span className="text-sm">Add To Cart</span>
              <span className="w-8 h-8 rounded-full border border-[#dc2626] flex items-center justify-center group-hover:bg-[#dc2626] group-hover:text-white transition-colors shrink-0">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </span>
            </button>

            <button
              onClick={handleBuyNow}
              className="flex-1 bg-[#dc2626] hover:bg-[#b91c1c] text-white font-bold py-3 px-5 rounded-full transition-all flex items-center justify-between group shadow-lg cursor-pointer"
            >
              <span className="text-sm">Buy Now</span>
              <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center group-hover:bg-white group-hover:text-[#dc2626] transition-colors shrink-0">
                <svg className="w-4 h-4 text-white group-hover:text-[#dc2626]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
