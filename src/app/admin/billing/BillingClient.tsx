'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/client';

interface DBProduct {
  id: string;
  name: string;
  category: string; // 'Foam' | 'Coir' | 'Spring' | 'Latex' | 'Pillows' | 'Bedspreads' | 'Other'
  variants: {
    id: string;
    size_name: string;
    dimensions: string;
    price: number;
    stock: number;
  }[];
}

interface OrderItem {
  name: string;
  price: number;
  quantity: number;
  variantId?: string;
  productId?: string;
}

export default function BillingClient() {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [items, setItems] = useState<OrderItem[]>([{ name: '', price: 0, quantity: 1 }]);
  const [billingMode, setBillingMode] = useState<'offline' | 'online'>('offline');

  // Database products & coupons state
  const [dbProducts, setDbProducts] = useState<DBProduct[]>([]);
  const [dbCoupons, setDbCoupons] = useState<any[]>([]);
  const [selectedCoupon, setSelectedCoupon] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  // Modal Step Wizard States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalItemIndex, setModalItemIndex] = useState<number | null>(null);
  const [modalStep, setModalStep] = useState<'category' | 'product' | 'variant'>('category');
  const [modalSelectedCategory, setModalSelectedCategory] = useState<string | null>(null);
  const [modalSelectedProduct, setModalSelectedProduct] = useState<DBProduct | null>(null);

  // Fetch products and coupons on mount
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        // 1. Fetch Mattresses & variants
        const { data: mattresses } = await supabase
          .from('mattresses')
          .select(`
            *,
            materials ( name ),
            variants ( id, size_name, length, width, height, price, stock )
          `)
          .eq('is_active', true);

        const mappedProducts: DBProduct[] = [];

        if (mattresses) {
          mattresses.forEach((m: any) => {
            const matName = m.materials?.name || 'Foam';
            let category = 'Other';
            if (matName.toLowerCase().includes('foam')) category = 'Foam';
            else if (matName.toLowerCase().includes('coir')) category = 'Coir';
            else if (matName.toLowerCase().includes('spring') || matName.toLowerCase().includes('hybrid')) category = 'Spring';
            else if (matName.toLowerCase().includes('latex')) category = 'Latex';

            mappedProducts.push({
              id: m.id,
              name: m.name,
              category,
              variants: (m.variants || []).map((v: any) => ({
                id: v.id,
                size_name: v.size_name || 'Standard',
                dimensions: `${v.length}" × ${v.width}"${v.height ? ` × ${v.height}"` : ''}`,
                price: Number(v.price),
                stock: v.stock || 0
              }))
            });
          });
        }

        // Add mock items for Pillows and Bedspreads for quick access
        const mockPillows: DBProduct = {
          id: 'mock-pillow-1',
          name: 'Kurlon Premium Pillow',
          category: 'Pillows',
          variants: [
            { id: 'mp-1', size_name: 'Standard Pillow', dimensions: '24" × 16"', price: 699, stock: 100 },
            { id: 'mp-2', size_name: 'King Pillow', dimensions: '30" × 20"', price: 999, stock: 100 }
          ]
        };
        
        const mockBedspreads: DBProduct = {
          id: 'mock-bedspread-1',
          name: 'Cotton Floral Bedspread',
          category: 'Bedspreads',
          variants: [
            { id: 'mb-1', size_name: 'Double Bedspread', dimensions: '90" × 100"', price: 1299, stock: 100 },
            { id: 'mb-2', size_name: 'King Bedspread', dimensions: '108" × 108"', price: 1799, stock: 100 }
          ]
        };

        setDbProducts([...mappedProducts, mockPillows, mockBedspreads]);

        // 2. Fetch active coupons
        const { data: coupons } = await supabase
          .from('coupons')
          .select('*')
          .eq('is_active', true);
        
        if (coupons) {
          setDbCoupons(coupons);
        }
      } catch (err) {
        console.error('Error fetching billing data:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const addCustomItem = () => {
    setItems([...items, { name: '', price: 0, quantity: 1 }]);
  };

  const clearOrder = () => {
    if (confirm("Are you sure you want to clear this entire order?")) {
      setItems([{ name: '', price: 0, quantity: 1 }]);
      setCustomerName('');
      setPhone('');
      setSelectedCoupon('');
    }
  };

  const updateItem = (index: number, field: keyof OrderItem, value: string | number) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value } as OrderItem;
    setItems(newItems);
  };

  // Batch update helper for product catalog selections to avoid asynchronous state race conditions
  const selectProductVariant = (index: number, productName: string, variant: any, productId: string) => {
    // Format name and dimensions on separate lines (\n)
    const displayName = `${productName}\n${variant.size_name} (${variant.dimensions})`;
    const newItems = [...items];
    newItems[index] = {
      ...newItems[index],
      name: displayName,
      price: variant.price,
      variantId: variant.id,
      productId: productId
    };
    setItems(newItems);
  };

  const removeItem = (index: number) => {
    const filtered = items.filter((_, i) => i !== index);
    setItems(filtered.length > 0 ? filtered : [{ name: '', price: 0, quantity: 1 }]);
  };

  // Modal handlers
  const openModal = (index: number) => {
    setModalItemIndex(index);
    setModalStep('category');
    setModalSelectedCategory(null);
    setModalSelectedProduct(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setModalItemIndex(null);
    setModalStep('category');
    setModalSelectedCategory(null);
    setModalSelectedProduct(null);
  };

  const handleModalBack = () => {
    if (modalStep === 'variant') {
      setModalStep('product');
      setModalSelectedProduct(null);
    } else if (modalStep === 'product') {
      setModalStep('category');
      setModalSelectedCategory(null);
    }
  };

  // Helper to fetch category icons
  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'foam':
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2" />
          </svg>
        );
      case 'coir':
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
          </svg>
        );
      case 'spring':
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        );
      case 'latex':
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
          </svg>
        );
      case 'pillows':
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
          </svg>
        );
      case 'bedspreads':
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        );
      default:
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
        );
    }
  };

  // Calculations
  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  const activeCouponObj = dbCoupons.find(c => c.code === selectedCoupon);
  let discountAmount = 0;
  let couponError = '';

  if (activeCouponObj) {
    if (activeCouponObj.min_order_value && subtotal < activeCouponObj.min_order_value) {
      couponError = `Min order of ₹${activeCouponObj.min_order_value} required`;
    } else {
      if (activeCouponObj.percentage) {
        discountAmount = (subtotal * activeCouponObj.percentage) / 100;
        if (activeCouponObj.max_discount && discountAmount > activeCouponObj.max_discount) {
          discountAmount = activeCouponObj.max_discount;
        }
      } else if (activeCouponObj.flat_discount) {
        discountAmount = activeCouponObj.flat_discount;
      }
    }
  }

  const finalTotal = Math.max(0, subtotal - discountAmount);

  const generateWhatsAppBill = () => {
    if (!phone) {
      alert("Please enter the customer's WhatsApp number.");
      return;
    }

    const cleanPhone = phone.replace(/[^0-9]/g, '');
    if (cleanPhone.length !== 10) {
      alert("Please enter a valid 10-digit mobile number.");
      return;
    }
    
    const sourceLabel = billingMode === 'online' ? 'ONLINE ORDER' : 'OFFLINE POS';
    let message = `*INVOICE FROM PALANI BED HOUSE (${sourceLabel})*\n\n`;
    message += `Customer Name: ${customerName || 'Valued Customer'}\n`;
    message += `Mobile Number: ${phone}\n\n`;
    message += `*Items Ordered:*\n`;
    
    let validItemCount = 0;
    items.forEach((item) => {
      if (item.name) {
        validItemCount++;
        // Format lines with newlines indented for readability
        const formattedName = item.name.split('\n').map((line, i) => i === 0 ? line : `   ${line}`).join('\n');
        message += `${validItemCount}. ${formattedName} (x${item.quantity}) - ₹${(item.price * item.quantity).toLocaleString('en-IN')}\n`;
      }
    });

    if (validItemCount === 0) {
      alert("Please add at least one item to the invoice.");
      return;
    }
    
    message += `\nSubtotal: ₹${subtotal.toLocaleString('en-IN')}\n`;
    if (activeCouponObj && discountAmount > 0) {
      message += `Coupon Applied: ${activeCouponObj.code} (-₹${discountAmount.toLocaleString('en-IN')})\n`;
    }
    message += `*Total Amount: ₹${finalTotal.toLocaleString('en-IN')}*\n\n`;
    message += `Thank you for choosing Palani Bed House!`;

    const whatsappUrl = `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const categoriesList = ['Foam', 'Coir', 'Spring', 'Latex', 'Pillows', 'Bedspreads'];
  const cleanPhoneInput = phone.replace(/[^0-9]/g, '');
  const isPhoneValid = cleanPhoneInput.length === 10;

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto pb-16">
      {/* Title & Mode Switcher */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-6 border-b border-gray-150">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
            <span className="w-2.5 h-8 bg-primary rounded-full inline-block"></span>
            POS Billing Panel
          </h1>
          <p className="text-gray-500 text-sm md:text-base mt-1 font-medium">Quick invoice generator & database synced checkout</p>
        </div>
        
        {/* Toggle Mode in Upper Right */}
        <div className="flex items-center bg-gray-100 p-1.5 rounded-2xl border border-gray-250/80 shadow-inner shrink-0">
          <button
            onClick={() => setBillingMode('offline')}
            className={`px-5 py-3 rounded-xl font-extrabold text-xs md:text-sm uppercase tracking-wider transition-all duration-200 flex items-center gap-2.5 ${
              billingMode === 'offline'
                ? 'bg-white text-gray-900 shadow-md border border-gray-200/50'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <span className={`w-2.5 h-2.5 rounded-full bg-red-500 ${billingMode === 'offline' ? 'animate-pulse' : ''}`} />
            Offline (POS)
          </button>
          <button
            onClick={() => setBillingMode('online')}
            className={`px-5 py-3 rounded-xl font-extrabold text-xs md:text-sm uppercase tracking-wider transition-all duration-200 flex items-center gap-2.5 ${
              billingMode === 'online'
                ? 'bg-white text-gray-900 shadow-md border border-gray-200/50'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <span className={`w-2.5 h-2.5 rounded-full bg-green-500 ${billingMode === 'online' ? 'animate-pulse' : ''}`} />
            Online Order
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Customer & Invoice Builder (Spans 8 columns) */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Customer Card */}
          <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-lg">
            <h2 className="text-lg font-bold text-gray-900 mb-5 flex items-center gap-2.5">
              <svg className="w-5.5 h-5.5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              Customer Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Customer Name</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={e => setCustomerName(e.target.value)}
                  className="w-full border border-gray-250 rounded-xl px-4 py-3.5 text-sm md:text-base focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-semibold"
                  placeholder="Enter name"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider flex items-center justify-between">
                  <span>Mobile Number (WhatsApp)</span>
                  {phone && (
                    <span className={`text-[10px] font-extrabold tracking-normal normal-case px-1.5 py-0.5 rounded-full ${
                      isPhoneValid ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {isPhoneValid ? 'Valid 10 Digits' : 'Need 10 Digits'}
                    </span>
                  )}
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    className={`w-full border rounded-xl px-4 py-3.5 pr-10 text-sm md:text-base focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-semibold ${
                      isPhoneValid ? 'border-green-300 bg-green-50/10' : 'border-gray-250'
                    }`}
                    placeholder="Enter 10-digit number"
                  />
                  {isPhoneValid && (
                    <span className="absolute right-3.5 top-4.5 text-green-600">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Items Card */}
          <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-lg flex flex-col min-h-[500px]">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2.5">
                <svg className="w-5.5 h-5.5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
                Order Items
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={clearOrder}
                  className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold px-3.5 py-2 rounded-xl transition-all border border-gray-200"
                >
                  Clear Order
                </button>
                <button
                  onClick={addCustomItem}
                  className="text-xs md:text-sm bg-primary/10 text-primary font-bold px-4 py-2 rounded-xl hover:bg-primary/20 transition-all flex items-center gap-1.5 shadow-sm border border-primary/10"
                >
                  + Add Custom Item
                </button>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-4 pr-1 max-h-[440px]">
              {items.map((item, index) => {
                const isCatalogProduct = !!item.variantId;
                return (
                  <div 
                    key={index} 
                    className={`flex flex-col sm:flex-row gap-4 items-start p-4 border rounded-2xl relative transition-all ${
                      isCatalogProduct 
                        ? 'bg-red-50/5 border-primary/20' 
                        : 'bg-gray-50/70 border-gray-200'
                    }`}
                  >
                    {isCatalogProduct && (
                      <span className="absolute top-2 right-4 text-[9px] font-bold text-primary uppercase tracking-widest bg-red-50 border border-red-100 px-1.5 py-0.5 rounded-full">
                        Catalog Synced
                      </span>
                    )}

                    {/* Catalog Selector Layout */}
                    <div className="flex-1 w-full">
                      <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Item Name / Description</label>
                      <div className="flex gap-2 relative items-start">
                        <textarea
                          value={item.name}
                          onChange={e => {
                            updateItem(index, 'name', e.target.value);
                            if (item.variantId) {
                              updateItem(index, 'variantId', '');
                              updateItem(index, 'productId', '');
                            }
                          }}
                          className="flex-1 border border-gray-250 rounded-xl px-3 py-2 text-xs md:text-sm font-semibold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all bg-white resize-none h-[64px]"
                          placeholder="Type custom product description..."
                          rows={2}
                        />
                        <button
                          type="button"
                          onClick={() => openModal(index)}
                          className="px-3.5 py-3.5 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 rounded-xl font-bold text-xs flex items-center gap-1.5 shrink-0 transition-colors"
                          title="Select Product from Database Catalog"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16M4 18h7" />
                          </svg>
                          Catalog
                        </button>
                      </div>
                    </div>

                    {/* Price Input */}
                    <div className="w-full sm:w-28">
                      <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Price (₹)</label>
                      <input
                        type="number"
                        value={item.price}
                        onChange={e => updateItem(index, 'price', Number(e.target.value))}
                        className="w-full border border-gray-255 rounded-xl px-3 py-2.5 text-xs md:text-sm font-extrabold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all bg-white"
                        min="0"
                      />
                    </div>

                    {/* Quantity Selector */}
                    <div className="w-full sm:w-28 shrink-0">
                      <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Qty</label>
                      <div className="flex items-center h-[38px] md:h-[42px] border border-gray-255 rounded-xl bg-white overflow-hidden focus-within:ring-2 focus-within:ring-primary/20 focus-within:ring-primary">
                        <button
                          type="button"
                          onClick={() => updateItem(index, 'quantity', Math.max(1, item.quantity - 1))}
                          className="w-9 h-full hover:bg-gray-100 flex items-center justify-center text-sm font-bold border-r border-gray-200"
                        >
                          -
                        </button>
                        <span className="flex-1 text-center text-xs md:text-sm font-bold text-gray-800">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateItem(index, 'quantity', item.quantity + 1)}
                          className="w-9 h-full hover:bg-gray-100 flex items-center justify-center text-sm font-bold border-l border-gray-200"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Remove Action Row */}
                    <button
                      type="button"
                      onClick={() => removeItem(index)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-xl shrink-0 mb-0.5 transition-colors border border-transparent hover:border-red-150"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>

                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Invoice Receipt Preview (Spans 4 columns) */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-3xl border border-gray-250 shadow-xl overflow-hidden sticky top-24">
            
            {/* Receipt Header Style */}
            <div className="bg-gradient-to-r from-gray-900 to-gray-800 text-white p-5 text-center relative">
              <div className="text-[10px] font-extrabold uppercase tracking-widest text-primary mb-1">Palani Bed House</div>
              <h2 className="text-base font-extrabold tracking-tight">Invoice Receipt</h2>
              <span className="absolute bottom-[-10px] left-0 right-0 h-2 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white to-transparent"></span>
            </div>

            <div className="p-6 space-y-6">
              {/* Receipt Info details */}
              <div className="space-y-3.5 text-xs md:text-sm font-semibold text-gray-600 bg-gray-50/80 p-4 rounded-2xl border border-gray-150 relative">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400 uppercase tracking-wider text-[10px]">Source</span>
                  <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-extrabold uppercase border ${
                    billingMode === 'online' ? 'bg-green-100 text-green-700 border-green-200' : 'bg-red-100 text-red-700 border-red-200'
                  }`}>
                    {billingMode}
                  </span>
                </div>
                <div className="flex justify-between items-center border-t border-gray-200/50 pt-2.5">
                  <span className="text-gray-400 uppercase tracking-wider text-[10px]">Customer</span>
                  <span className="text-gray-900 font-extrabold truncate max-w-[140px]">{customerName || '-'}</span>
                </div>
                <div className="flex justify-between items-center border-t border-gray-200/50 pt-2.5">
                  <span className="text-gray-400 uppercase tracking-wider text-[10px]">Phone</span>
                  <span className="text-gray-900 font-extrabold">{phone || '-'}</span>
                </div>
              </div>

              {/* List of items in preview with clean spacing */}
              <div className="space-y-4 max-h-[180px] overflow-y-auto pr-1">
                {items.some(it => it.name) ? (
                  items.map((item, index) => item.name ? (
                    <div key={index} className="flex justify-between items-start text-xs md:text-sm border-b border-gray-100 pb-3">
                      <div className="text-gray-800 pr-3 min-w-0 flex-1">
                        <span className="text-gray-450 font-bold mr-2 inline-block align-top">{item.quantity}x</span>
                        <span className="font-semibold text-gray-700 inline-block align-top whitespace-pre-line leading-relaxed text-xs md:text-sm">{item.name}</span>
                      </div>
                      <div className="font-extrabold text-gray-900 shrink-0 align-top">₹{(item.price * item.quantity).toLocaleString('en-IN')}</div>
                    </div>
                  ) : null)
                ) : (
                  <p className="text-center py-4 text-xs font-semibold text-gray-400">No items added yet</p>
                )}
              </div>

              {/* Coupon Code Input/Selection */}
              <div className="border-t border-dashed border-gray-300 pt-4">
                <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">Apply Coupon</label>
                <div className="flex gap-2">
                  <select
                    value={selectedCoupon}
                    onChange={e => setSelectedCoupon(e.target.value)}
                    className="flex-1 bg-gray-50 border border-gray-250 rounded-xl px-3.5 py-2.5 text-xs md:text-sm font-semibold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                  >
                    <option value="">No Coupon</option>
                    {dbCoupons.map(coupon => (
                      <option key={coupon.id} value={coupon.code}>
                        {coupon.code} ({coupon.percentage ? `${coupon.percentage}% off` : `₹${coupon.flat_discount} off`})
                      </option>
                    ))}
                  </select>
                  {selectedCoupon && (
                    <button
                      onClick={() => setSelectedCoupon('')}
                      className="px-3.5 py-2.5 text-xs md:text-sm font-bold bg-gray-100 hover:bg-gray-200 text-gray-655 rounded-xl transition-colors border border-gray-250"
                    >
                      Clear
                    </button>
                  )}
                </div>
                {couponError && (
                  <p className="text-xs text-red-500 font-bold mt-1.5">{couponError}</p>
                )}
              </div>

              {/* Price Calculations styled like a receipt */}
              <div className="border-t border-dashed border-gray-300 pt-4 space-y-3.5 text-xs md:text-sm">
                <div className="flex justify-between font-semibold text-gray-500">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                {activeCouponObj && discountAmount > 0 && (
                  <div className="flex justify-between font-extrabold text-green-600 bg-green-50/50 p-2.5 rounded-xl border border-green-100">
                    <span>Discount ({activeCouponObj.code})</span>
                    <span>- ₹{discountAmount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="border-t border-gray-200 pt-4 flex justify-between items-center">
                  <span className="font-extrabold text-gray-900 text-base uppercase tracking-wider">Grand Total</span>
                  <span className="font-black text-primary text-2xl">₹{finalTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Large CTA Button */}
              <button
                onClick={generateWhatsAppBill}
                className="w-full bg-[#25D366] hover:bg-[#128C7E] text-white font-extrabold py-4 px-6 rounded-2xl transition-all shadow-md flex items-center justify-center gap-2.5 text-xs md:text-sm uppercase tracking-wider transform hover:scale-[1.01] active:scale-[0.99]"
              >
                <svg className="w-6 h-6 shrink-0" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.898-4.45 9.898-9.898 0-5.448-4.45-9.898-9.898-9.898-5.448 0-9.898 4.45-9.898 9.898 0 2.071.558 3.993 1.583 5.602l-.639 2.336 2.455-.632zm7.25-10.378c-.287-.64-.593-.652-.867-.663-.255-.01-.548-.01-.842-.01-.295 0-.773.111-1.176.553-.404.441-1.545 1.509-1.545 3.676 0 2.167 1.583 4.264 1.803 4.558.22.294 3.109 4.747 7.535 6.661.424.183.755.293 1.013.375.426.136.814.116 1.121.07.346-.051 1.066-.436 1.217-.857.152-.421.152-.781.106-.857-.046-.076-.172-.122-.392-.232-.22-.111-1.306-.644-1.507-.718-.201-.074-.348-.111-.495.111-.147.222-.57.718-.698.866-.128.148-.256.166-.476.055-.22-.111-.933-.344-1.776-1.1-1.026-.917-1.718-2.049-1.92-2.392-.201-.343-.021-.528.09-.638.1-.1.22-.259.33-.389.111-.13.147-.222.22-.37.074-.148.037-.278-.018-.389-.055-.111-.495-1.193-.678-1.634z" />
                </svg>
                Send Bill via WhatsApp
              </button>
            </div>
            
          </div>
        </div>

      </div>

      {/* Product Selector Step Wizard Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-gray-150 overflow-hidden flex flex-col max-h-[90vh] animate-scale-up">
            
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <div>
                <span className="text-[10px] font-bold text-primary uppercase tracking-widest">
                  Step {modalStep === 'category' ? '1 of 3' : modalStep === 'product' ? '2 of 3' : '3 of 3'}
                </span>
                <h3 className="text-base font-extrabold text-gray-900 mt-0.5">
                  {modalStep === 'category' && 'Select Category'}
                  {modalStep === 'product' && `Select ${modalSelectedCategory} Mattress`}
                  {modalStep === 'variant' && `Select Size / Variety`}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-600 p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto flex-1">
              {modalStep === 'category' && (
                <div className="grid grid-cols-2 gap-4">
                  {categoriesList.map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setModalSelectedCategory(cat);
                        setModalStep('product');
                      }}
                      className="flex flex-col items-center justify-center p-5 border border-gray-200 hover:border-primary hover:bg-red-50/10 rounded-2xl transition-all group active:scale-[0.98]"
                    >
                      <span className="w-12 h-12 bg-red-50 border border-red-100 rounded-full flex items-center justify-center mb-3 group-hover:bg-primary group-hover:text-white transition-colors text-primary">
                        {getCategoryIcon(cat)}
                      </span>
                      <span className="font-extrabold text-gray-800 text-xs md:text-sm">{cat}</span>
                    </button>
                  ))}
                </div>
              )}

              {modalStep === 'product' && (
                <div className="space-y-2.5">
                  {dbProducts.filter(p => p.category === modalSelectedCategory).length > 0 ? (
                    dbProducts.filter(p => p.category === modalSelectedCategory).map(prod => (
                      <button
                        key={prod.id}
                        type="button"
                        onClick={() => {
                          setModalSelectedProduct(prod);
                          setModalStep('variant');
                        }}
                        className="w-full text-left p-4 border border-gray-200 hover:border-primary hover:bg-red-50/10 rounded-xl transition-all flex justify-between items-center group font-bold text-gray-700 text-sm"
                      >
                        <span className="truncate">{prod.name}</span>
                        <svg className="w-4 h-4 text-gray-400 group-hover:text-primary transition-transform group-hover:translate-x-0.5 duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7-7" />
                        </svg>
                      </button>
                    ))
                  ) : (
                    <p className="text-center py-8 text-sm font-semibold text-gray-400">No beds found in this category.</p>
                  )}
                </div>
              )}

              {modalStep === 'variant' && (
                <div className="space-y-2.5">
                  {modalSelectedProduct?.variants && modalSelectedProduct.variants.length > 0 ? (
                    modalSelectedProduct.variants.map(variant => (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => {
                          if (modalItemIndex !== null && modalSelectedProduct) {
                            selectProductVariant(modalItemIndex, modalSelectedProduct.name, variant, modalSelectedProduct.id);
                          }
                          closeModal();
                        }}
                        className="w-full text-left p-4 border border-gray-200 hover:border-primary hover:bg-red-50/10 rounded-xl transition-all flex justify-between items-center group"
                      >
                        <div className="flex flex-col min-w-0 pr-3">
                          <span className="font-extrabold text-gray-800 text-sm truncate">{variant.size_name}</span>
                          <span className="text-xs text-gray-400 font-medium mt-0.5">{variant.dimensions}</span>
                        </div>
                        <span className="font-black text-primary text-sm md:text-base shrink-0">₹{variant.price.toLocaleString('en-IN')}</span>
                      </button>
                    ))
                  ) : (
                    <p className="text-center py-8 text-sm font-semibold text-gray-400">No sizes/varieties found.</p>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-gray-100 flex justify-between items-center bg-gray-50/50">
              {modalStep !== 'category' ? (
                <button
                  type="button"
                  onClick={handleModalBack}
                  className="px-4 py-2 border border-gray-200 rounded-xl font-bold text-xs text-gray-600 hover:bg-gray-100 transition-colors"
                >
                  Back
                </button>
              ) : (
                <div />
              )}
              <button
                type="button"
                onClick={closeModal}
                className="px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white rounded-xl font-bold text-xs transition-colors"
              >
                Cancel
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
