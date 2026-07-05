'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';

import { createProductAction, updateProductAction } from '@/app/actions/productActions';
import { Product } from '@/types';

export default function ProductForm({ initialProduct }: { initialProduct?: Product }) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [variants, setVariants] = useState([{ size: 'Single', height: '6', dimension: '72x30', price: '', mrp: '' }]);
  const [activeTab, setActiveTab] = useState('Single');
  const availableSizes = ['Single', 'Double', 'Queen', 'King', 'Custom Size'];

  const [existingImages, setExistingImages] = useState<string[]>(initialProduct?.images || []);
  const [images, setImages] = useState<File[]>([]);
  const [primaryImageIndex, setPrimaryImageIndex] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const newFiles = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
      setImages(prev => [...prev, ...newFiles]);
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files).filter(f => f.type.startsWith('image/'));
      setImages(prev => [...prev, ...newFiles]);
    }
  };

  useEffect(() => {
    const handleGlobalPaste = (e: ClipboardEvent) => {
      if (e.clipboardData && e.clipboardData.files.length > 0) {
        const pastedFiles = Array.from(e.clipboardData.files).filter(f => f.type.startsWith('image/'));
        if (pastedFiles.length > 0) {
          e.preventDefault();
          setImages(prev => [...prev, ...pastedFiles]);
        }
      }
    };

    window.addEventListener('paste', handleGlobalPaste);
    return () => window.removeEventListener('paste', handleGlobalPaste);
  }, []);
  
  const removeExistingImage = (index: number) => {
    setExistingImages(prev => prev.filter((_, i) => i !== index));
    if (primaryImageIndex === index) {
      setPrimaryImageIndex(0);
    } else if (primaryImageIndex > index) {
      setPrimaryImageIndex(prev => prev - 1);
    }
  };

  const removeNewImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    const totalIndex = existingImages.length + index;
    if (primaryImageIndex === totalIndex) {
      setPrimaryImageIndex(0);
    } else if (primaryImageIndex > totalIndex) {
      setPrimaryImageIndex(prev => prev - 1);
    }
  };

  const addVariant = () => {
    const lastVariant = variants.filter(v => v.size === activeTab).pop();
    setVariants([...variants, { 
      size: activeTab, 
      height: lastVariant?.height || '6', 
      dimension: '', 
      price: '',
      mrp: ''
    }]);
  };

  const duplicateVariant = (index: number) => {
    const variantToCopy = variants[index];
    const newVariants = [...variants];
    newVariants.splice(index + 1, 0, { ...variantToCopy, price: '', mrp: '' });
    setVariants(newVariants);
  };

  const standardDimensions: Record<string, string[]> = {
    'Single': ['72x30', '72x35', '72x36', '75x30', '75x35', '75x36', '78x30', '78x35', '78x36', '84x36'],
    'Double': ['72x48', '75x48', '78x48', '84x48'],
    'Queen': ['72x60', '72x66', '75x60', '75x66', '78x60', '78x66', '84x60'],
    'King': ['72x70', '72x72', '75x70', '75x72', '78x70', '78x72', '84x70', '84x72']
  };

  const autoFillStandardSizes = () => {
    const dimensions = standardDimensions[activeTab];
    if (!dimensions) return;

    const currentTabFirstVariant = variants.find(v => v.size === activeTab);
    const heightToUse = currentTabFirstVariant?.height || '6"';

    const otherVariants = variants.filter(v => v.size !== activeTab);
    const newTabVariants = dimensions.map(dim => ({
      size: activeTab,
      height: heightToUse,
      dimension: dim,
      price: '',
      mrp: ''
    }));

    setVariants([...otherVariants, ...newTabVariants]);
  };

  const updateVariant = (index: number, field: string, value: string) => {
    let finalValue = value;
    
    // Auto-format 4-digit dimension strings (e.g. "7230" -> "72x30")
    if (field === 'dimension') {
      const numericValue = value.replace(/[^0-9]/g, '');
      if (numericValue.length >= 3 && !value.toLowerCase().includes('x')) {
        finalValue = numericValue.substring(0, 2) + 'x' + numericValue.substring(2);
      }
    }

    const newVariants = [...variants];
    newVariants[index] = { ...newVariants[index], [field]: finalValue };
    setVariants(newVariants);
  };

  const removeVariant = (index: number) => {
    const newVariants = [...variants];
    newVariants.splice(index, 1);
    setVariants(newVariants);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const formData = new FormData(e.currentTarget);
      images.forEach(img => formData.append('images', img));
      formData.append('primaryImageIndex', primaryImageIndex.toString());
      formData.append('existingImages', JSON.stringify(existingImages.map((url, idx) => ({ url, isPrimary: idx === primaryImageIndex }))));
      
      if (initialProduct) {
        await updateProductAction(initialProduct.id, formData);
      } else {
        await createProductAction(formData, variants);
      }
      
      router.push('/admin/products');
      router.refresh();
    } catch (err) {
      alert("Failed to save product");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Basic Info Section */}
      <section className="bg-white/50 rounded-2xl p-4 border border-gray-100 shadow-sm">
        <h3 className="text-base font-semibold text-gray-900 mb-3 flex items-center gap-2">
          <span className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-sm">1</span>
          Basic Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="col-span-1 md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Product Name</label>
            <input 
              required 
              type="text" 
              name="name"
              defaultValue={initialProduct?.name}
              className="w-full bg-white border-gray-200 rounded-xl shadow-sm p-3 border focus:border-orange-500 focus:ring-orange-500 transition-colors" 
              placeholder="e.g. DreamCloud Memory Foam Mattress" 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
            <select name="category" defaultValue={initialProduct?.category || 'Foam'} className="w-full bg-white border-gray-200 rounded-xl shadow-sm p-3 border focus:border-orange-500 focus:ring-orange-500 transition-colors">
              <option>Foam</option>
              <option>Coir</option>
              <option>Spring</option>
              <option>Natural Latex</option>
              <option>Hybrid</option>
              <option>Memory Foam</option>
              <option>Beds</option>
              <option>Bedspreads</option>
              <option>Pillows</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea 
              rows={2} 
              name="description"
              defaultValue={initialProduct?.description}
              className="w-full bg-white border-gray-200 rounded-xl shadow-sm p-3 border focus:border-orange-500 focus:ring-orange-500 transition-colors" 
              placeholder="Brief description of the product..."
            ></textarea>
          </div>
          <div className="col-span-1 md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Product Images</label>
            <div 
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleImageDrop}
              className="w-full border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:bg-gray-50 transition-colors cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <svg className="w-10 h-10 text-gray-400 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
              <p className="text-gray-600 font-medium">Click to upload or drag & drop</p>
              <p className="text-gray-400 text-xs mt-1">PNG, JPG, WEBP accepted</p>
              <input type="file" multiple accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageSelect} />
            </div>

            {(existingImages.length > 0 || images.length > 0) && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 mt-4">
                {existingImages.map((url, idx) => (
                  <div key={`existing-${idx}`} className={`relative aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all group ${primaryImageIndex === idx ? 'border-orange-500 shadow-md' : 'border-gray-200'}`}>
                    <img src={url} alt="Preview" className="w-full h-full object-cover" />
                    <button type="button" onClick={(e) => { e.stopPropagation(); removeExistingImage(idx); }} className="absolute top-1 right-1 bg-white/80 hover:bg-red-500 hover:text-white text-gray-700 w-6 h-6 rounded-full flex items-center justify-center text-xs transition-colors backdrop-blur-sm shadow-sm z-10">✕</button>
                    {primaryImageIndex === idx ? (
                      <div className="absolute bottom-0 inset-x-0 bg-orange-500 text-white text-[10px] font-bold text-center py-1">PRIMARY</div>
                    ) : (
                      <button type="button" onClick={(e) => { e.stopPropagation(); setPrimaryImageIndex(idx); }} className="absolute bottom-0 inset-x-0 bg-black/50 text-white text-[10px] font-bold text-center py-1 hover:bg-black/70 transition-colors backdrop-blur-sm opacity-0 group-hover:opacity-100 lg:opacity-100">Set Primary</button>
                    )}
                  </div>
                ))}
                {images.map((file, idx) => {
                  const globalIdx = existingImages.length + idx;
                  return (
                    <div key={`new-${idx}`} className={`relative aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all group ${primaryImageIndex === globalIdx ? 'border-orange-500 shadow-md' : 'border-gray-200'}`}>
                      <img src={URL.createObjectURL(file)} alt="Preview" className="w-full h-full object-cover" />
                      <button type="button" onClick={(e) => { e.stopPropagation(); removeNewImage(idx); }} className="absolute top-1 right-1 bg-white/80 hover:bg-red-500 hover:text-white text-gray-700 w-6 h-6 rounded-full flex items-center justify-center text-xs transition-colors backdrop-blur-sm shadow-sm z-10">✕</button>
                      {primaryImageIndex === globalIdx ? (
                        <div className="absolute bottom-0 inset-x-0 bg-orange-500 text-white text-[10px] font-bold text-center py-1">PRIMARY</div>
                      ) : (
                        <button type="button" onClick={(e) => { e.stopPropagation(); setPrimaryImageIndex(globalIdx); }} className="absolute bottom-0 inset-x-0 bg-black/50 text-white text-[10px] font-bold text-center py-1 hover:bg-black/70 transition-colors backdrop-blur-sm opacity-0 group-hover:opacity-100 lg:opacity-100">Set Primary</button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          

        </div>
      </section>

      {/* Variants Section - Only show when creating new product */}
      {!initialProduct && (
        <section className="bg-white/50 rounded-2xl p-4 border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-base font-semibold text-gray-900 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-sm">2</span>
              Product Variants
            </h3>
            <div className="flex gap-3">
              {standardDimensions[activeTab] && (
                <button 
                  type="button" 
                  onClick={autoFillStandardSizes} 
                  className="inline-flex items-center gap-1.5 text-sm font-medium bg-blue-50 text-blue-600 hover:bg-blue-100 px-4 py-2 rounded-lg transition-colors shadow-sm border border-blue-100"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"/></svg>
                  Auto-fill Standard Sizes
                </button>
              )}
              <button 
                type="button" 
                onClick={addVariant} 
                className="inline-flex items-center gap-1.5 text-sm font-medium bg-orange-50 text-orange-600 hover:bg-orange-100 px-4 py-2 rounded-lg transition-colors shadow-sm"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/></svg>
                Add to {activeTab}
              </button>
            </div>
          </div>

          {/* Size Tabs */}
          <div className="flex overflow-x-auto gap-2 pb-2 mb-4 scrollbar-hide">
            {availableSizes.map(size => (
              <button
                key={size}
                type="button"
                onClick={() => setActiveTab(size)}
                className={`px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
                  activeTab === size 
                    ? 'bg-orange-500 text-white shadow-md shadow-orange-200' 
                    : 'bg-white text-gray-500 border border-gray-200 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                {size}
                <span className="ml-2 px-2 py-0.5 rounded-full text-[10px] bg-white/20">
                  {variants.filter(v => v.size === size).length}
                </span>
              </button>
            ))}
          </div>
          
          <div className="space-y-3 bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
            {variants.map((variant, index) => {
              if (variant.size !== activeTab) return null;
              return (
                <div key={index} className="relative flex flex-wrap md:flex-nowrap items-end gap-5 p-5 bg-white border border-gray-100 rounded-2xl shadow-sm hover:border-orange-300 hover:shadow-md transition-all group w-full">
                        <div className="w-full md:w-40 shrink-0">
                          <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Height</label>
                          <select 
                            value={variant.height} 
                            onChange={(e) => updateVariant(index, 'height', e.target.value)}
                            className="w-full h-14 border-gray-200 rounded-xl shadow-sm px-4 border text-base focus:border-orange-500 focus:ring-orange-500 bg-gray-50/50 font-medium"
                          >
                            <option>4"</option>
                            <option>5"</option>
                            <option>6"</option>
                            <option>8"</option>
                            <option>10"</option>
                          </select>
                        </div>
                        <div className="flex-1 min-w-[200px]">
                          <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Dimension</label>
                          <input 
                            type="text" 
                            maxLength={5}
                            value={variant.dimension}
                            onChange={(e) => updateVariant(index, 'dimension', e.target.value)}
                            placeholder="e.g. 84x42" 
                            className="w-full h-14 border-gray-200 rounded-xl shadow-sm px-4 border text-base focus:border-orange-500 focus:ring-orange-500 bg-gray-50/50 placeholder:text-gray-400 font-bold text-gray-900"
                          />
                        </div>
                        <div className="flex-1 min-w-[200px]">
                          <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">MRP (₹)</label>
                          <input 
                            type="number" 
                            required
                            value={(variant as any).mrp || ''}
                            onChange={(e) => updateVariant(index, 'mrp', e.target.value)}
                            placeholder="0.00"
                            className="w-full h-14 border-gray-200 rounded-xl shadow-sm px-4 border text-lg font-bold text-gray-900 focus:border-gray-400 focus:ring-gray-400 bg-gray-50/50"
                          />
                        </div>
                        <div className="flex-1 min-w-[200px]">
                          <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Selling Price (₹)</label>
                          <input 
                            type="number" 
                            required
                            value={variant.price}
                            onChange={(e) => updateVariant(index, 'price', e.target.value)}
                            placeholder="0.00"
                            className="w-full h-14 border-orange-200 rounded-xl shadow-sm px-4 border text-lg font-extrabold text-orange-900 focus:border-orange-500 focus:ring-orange-500 bg-orange-50/50 placeholder:text-orange-300"
                          />
                        </div>
                        
                        <div className="flex gap-3 shrink-0">
                          <button 
                            type="button" 
                            onClick={() => duplicateVariant(index)}
                            className="h-14 w-14 flex items-center justify-center text-blue-600 hover:text-white bg-blue-50 hover:bg-blue-600 rounded-xl transition-all shadow-sm"
                            title="Duplicate Size/Height"
                          >
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" /></svg>
                          </button>
                          {variants.length > 1 && (
                            <button 
                              type="button" 
                              onClick={() => removeVariant(index)}
                              className="h-14 w-14 flex items-center justify-center text-red-600 hover:text-white bg-red-50 hover:bg-red-600 rounded-xl transition-all shadow-sm"
                              title="Remove Variant"
                            >
                              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                            </button>
                          )}
                        </div>
                </div>
              );
            })}
            
            {variants.filter(v => v.size === activeTab).length === 0 && (
              <div className="text-center py-8 text-gray-500 bg-white rounded-xl border border-dashed border-gray-200">
                <p className="text-sm font-medium">No {activeTab} sizes added yet.</p>
                <button 
                  type="button" 
                  onClick={addVariant}
                  className="mt-2 text-sm text-orange-600 font-bold hover:text-orange-700 underline"
                >
                  + Add the first {activeTab} dimension
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      <div className="flex items-center justify-end gap-3 pt-3">
        <button 
          type="button" 
          onClick={() => router.push('/admin/products')} 
          className="px-5 py-2.5 text-sm font-medium text-gray-600 hover:text-gray-900 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors"
        >
          Cancel
        </button>
        <button 
          type="submit" 
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-8 py-2.5 rounded-xl font-medium transition-all shadow-sm shadow-orange-200 hover:shadow-orange-300 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
             <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
          ) : (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg>
          )}
          {isSubmitting ? 'Saving...' : (initialProduct ? 'Update Product' : 'Save Product to Database')}
        </button>
      </div>
    </form>
  );
}
