'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { createProductAction } from '@/app/actions/productActions';

export default function ProductForm() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [variants, setVariants] = useState([{ size: 'Single', height: '6', dimension: '72x30', price: '', mrp: '' }]);

  const addVariant = () => {
    setVariants([...variants, { size: 'Single', height: '6', dimension: '', price: '', mrp: '' }]);
  };

  const updateVariant = (index: number, field: string, value: string) => {
    const newVariants = [...variants];
    newVariants[index] = { ...newVariants[index], [field]: value };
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
      await createProductAction(formData, variants);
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
              className="w-full bg-white border-gray-200 rounded-xl shadow-sm p-3 border focus:border-orange-500 focus:ring-orange-500 transition-colors" 
              placeholder="e.g. DreamCloud Memory Foam Mattress" 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
            <select name="category" className="w-full bg-white border-gray-200 rounded-xl shadow-sm p-3 border focus:border-orange-500 focus:ring-orange-500 transition-colors">
              <option>Foam</option>
              <option>Coir</option>
              <option>Spring</option>
              <option>Latex</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea 
              rows={2} 
              name="description"
              className="w-full bg-white border-gray-200 rounded-xl shadow-sm p-3 border focus:border-orange-500 focus:ring-orange-500 transition-colors" 
              placeholder="Brief description of the product..."
            ></textarea>
          </div>
        </div>
      </section>

      {/* Variants Section */}
      <section className="bg-white/50 rounded-2xl p-4 border border-gray-100 shadow-sm">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-base font-semibold text-gray-900 flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-sm">2</span>
            Product Variants
          </h3>
          <button 
            type="button" 
            onClick={addVariant} 
            className="inline-flex items-center gap-1.5 text-sm font-medium bg-orange-50 text-orange-600 hover:bg-orange-100 px-4 py-2 rounded-lg transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/></svg>
            Add Variant
          </button>
        </div>
        
        <div className="space-y-2">
          {variants.map((variant, index) => (
            <div key={index} className="relative flex flex-wrap items-end gap-3 p-3 bg-white border border-gray-100 rounded-xl shadow-sm hover:border-orange-200 transition-colors group">
              <div className="flex-1 min-w-[120px]">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Size</label>
                <select 
                  value={variant.size} 
                  onChange={(e) => updateVariant(index, 'size', e.target.value)}
                  className="w-full border-gray-200 rounded-lg shadow-sm p-2 border text-sm focus:border-orange-500 focus:ring-orange-500 bg-gray-50/50"
                >
                  <option>Single</option>
                  <option>Double</option>
                  <option>Queen</option>
                  <option>King</option>
                  <option>Custom Size</option>
                </select>
              </div>
              <div className="w-24">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Height</label>
                <select 
                  value={variant.height} 
                  onChange={(e) => updateVariant(index, 'height', e.target.value)}
                  className="w-full border-gray-200 rounded-lg shadow-sm p-2 border text-sm focus:border-orange-500 focus:ring-orange-500 bg-gray-50/50"
                >
                  <option>4"</option>
                  <option>5"</option>
                  <option>6"</option>
                  <option>8"</option>
                  <option>10"</option>
                </select>
              </div>
              <div className="flex-1 min-w-[120px]">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Dimension</label>
                <input 
                  type="text" 
                  value={variant.dimension}
                  onChange={(e) => updateVariant(index, 'dimension', e.target.value)}
                  placeholder="e.g. 84x42" 
                  className="w-full border-gray-200 rounded-lg shadow-sm p-2 border text-sm focus:border-orange-500 focus:ring-orange-500 bg-gray-50/50 placeholder:text-gray-400"
                />
              </div>
              <div className="flex-1 min-w-[120px]">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Price (₹)</label>
                <input 
                  type="number" 
                  required
                  value={variant.price}
                  onChange={(e) => updateVariant(index, 'price', e.target.value)}
                  placeholder="0.00"
                  className="w-full border-gray-200 rounded-lg shadow-sm p-2 border text-sm font-medium focus:border-orange-500 focus:ring-orange-500 bg-gray-50/50 placeholder:text-gray-400"
                />
              </div>
              <div className="flex-1 min-w-[120px]">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">MRP (₹)</label>
                <input 
                  type="number" 
                  value={variant.mrp}
                  onChange={(e) => updateVariant(index, 'mrp', e.target.value)}
                  placeholder="0.00"
                  className="w-full border-gray-200 rounded-lg shadow-sm p-2 border text-sm focus:border-orange-500 focus:ring-orange-500 bg-gray-50/50 placeholder:text-gray-400 line-through text-gray-500"
                />
              </div>
              
              {variants.length > 1 && (
                <button 
                  type="button" 
                  onClick={() => removeVariant(index)}
                  className="absolute -top-3 -right-3 bg-red-100 text-red-600 rounded-full p-1.5 opacity-0 group-hover:opacity-100 hover:bg-red-200 transition-all shadow-sm"
                  title="Remove variant"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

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
          {isSubmitting ? 'Saving...' : 'Save Product to Database'}
        </button>
      </div>
    </form>
  );
}
