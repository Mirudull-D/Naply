'use client';

import { useState } from 'react';

export default function BillingClient() {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [items, setItems] = useState([{ name: '', price: 0, quantity: 1 }]);

  const addItem = () => setItems([...items, { name: '', price: 0, quantity: 1 }]);
  const updateItem = (index: number, field: string, value: string | number) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  };
  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const totalAmount = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const generateWhatsAppBill = () => {
    if (!phone) {
      alert("Please enter the customer's WhatsApp number.");
      return;
    }
    
    let message = `*INVOICE FROM PALANI BED HOUSE*\n\n`;
    message += `Customer: ${customerName || 'Valued Customer'}\n\n`;
    message += `*Items Ordered:*\n`;
    
    items.forEach((item, index) => {
      if (item.name) {
        message += `${index + 1}. ${item.name} (x${item.quantity}) - ₹${(item.price * item.quantity).toLocaleString('en-IN')}\n`;
      }
    });
    
    message += `\n*Total Amount: ₹${totalAmount.toLocaleString('en-IN')}*\n\n`;
    message += `Thank you for your business!`;

    const cleanPhone = phone.replace(/\D/g, '');
    const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
      {/* Input Section */}
      <div className="xl:col-span-2 space-y-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Customer Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Customer Name</label>
              <input type="text" value={customerName} onChange={e => setCustomerName(e.target.value)} className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-primary focus:border-primary" placeholder="John Doe" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp Number</label>
              <input type="text" value={phone} onChange={e => setPhone(e.target.value)} className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-primary focus:border-primary" placeholder="919876543210" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-900">Order Items</h2>
            <button onClick={addItem} className="text-sm bg-primary/10 text-primary font-bold px-4 py-2 rounded-lg hover:bg-primary/20 transition-colors">+ Add Item</button>
          </div>
          
          <div className="space-y-4">
            {items.map((item, index) => (
              <div key={index} className="flex flex-col md:flex-row gap-4 items-end bg-gray-50 p-4 rounded-xl border border-gray-200">
                <div className="flex-1 w-full">
                  <label className="block text-xs font-medium text-gray-500 mb-1">Product Name / Description</label>
                  <input type="text" value={item.name} onChange={e => updateItem(index, 'name', e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Custom Mattress 72x36" />
                </div>
                <div className="w-full md:w-32">
                  <label className="block text-xs font-medium text-gray-500 mb-1">Price (₹)</label>
                  <input type="number" value={item.price} onChange={e => updateItem(index, 'price', Number(e.target.value))} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" min="0" />
                </div>
                <div className="w-full md:w-24">
                  <label className="block text-xs font-medium text-gray-500 mb-1">Qty</label>
                  <input type="number" value={item.quantity} onChange={e => updateItem(index, 'quantity', Number(e.target.value))} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" min="1" />
                </div>
                <button onClick={() => removeItem(index)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg mb-0.5">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bill Preview Section */}
      <div className="xl:col-span-1">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 sticky top-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6 border-b pb-4">Bill Preview</h2>
          
          <div className="space-y-4 mb-6 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Customer</span>
              <span className="font-medium text-gray-900">{customerName || '-'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Phone</span>
              <span className="font-medium text-gray-900">{phone || '-'}</span>
            </div>
          </div>

          <div className="space-y-3 mb-6">
            {items.map((item, index) => item.name ? (
              <div key={index} className="flex justify-between text-sm">
                <div className="text-gray-700"><span className="text-gray-400 mr-2">{item.quantity}x</span>{item.name}</div>
                <div className="font-medium text-gray-900">₹{(item.price * item.quantity).toLocaleString('en-IN')}</div>
              </div>
            ) : null)}
          </div>

          <div className="border-t border-gray-200 pt-4 mb-8">
            <div className="flex justify-between items-center">
              <span className="font-bold text-gray-900 text-lg">Total Amount</span>
              <span className="font-extrabold text-primary text-2xl">₹{totalAmount.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <button onClick={generateWhatsAppBill} className="w-full bg-[#25D366] hover:bg-[#128C7E] text-white font-bold py-4 px-6 rounded-xl transition-all shadow-md flex items-center justify-center gap-3">
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.898-4.45 9.898-9.898 0-5.448-4.45-9.898-9.898-9.898-5.448 0-9.898 4.45-9.898 9.898 0 2.071.558 3.993 1.583 5.602l-.639 2.336 2.455-.632zm7.25-10.378c-.287-.64-.593-.652-.867-.663-.255-.01-.548-.01-.842-.01-.295 0-.773.111-1.176.553-.404.441-1.545 1.509-1.545 3.676 0 2.167 1.583 4.264 1.803 4.558.22.294 3.109 4.747 7.535 6.661.424.183.755.293 1.013.375.426.136.814.116 1.121.07.346-.051 1.066-.436 1.217-.857.152-.421.152-.781.106-.857-.046-.076-.172-.122-.392-.232-.22-.111-1.306-.644-1.507-.718-.201-.074-.348-.111-.495.111-.147.222-.57.718-.698.866-.128.148-.256.166-.476.055-.22-.111-.933-.344-1.776-1.1-1.026-.917-1.718-2.049-1.92-2.392-.201-.343-.021-.528.09-.638.1-.1.22-.259.33-.389.111-.13.147-.222.22-.37.074-.148.037-.278-.018-.389-.055-.111-.495-1.193-.678-1.634z"/></svg>
            Send Bill via WhatsApp
          </button>
        </div>
      </div>
    </div>
  );
}
