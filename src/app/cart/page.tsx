'use client';

import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import Image from 'next/image';

export default function CartPage() {
  const { items, removeItem, updateQuantity, totalPrice, clearCart } = useCart();

  if (items.length === 0) {
    return (
      <div>
      <div className="bg-[#fcfcfc] border-b border-gray-100 py-10 md:py-14">
        <div className="container-main">
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight">Shopping Cart</h1>
        </div>
      </div>
        <div className="container-main py-20 text-center">
          <svg className="w-20 h-20 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" /></svg>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
          <p className="text-gray-500 mb-6">Browse our collection and add items to your cart.</p>
          <Link href="/products" className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-dark transition-colors">
            Shop Now
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="bg-[#fcfcfc] border-b border-gray-100 py-10 md:py-14">
        <div className="container-main">
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight">Shopping Cart</h1>
          <p className="text-gray-500 font-medium mt-2">{items.length} item{items.length !== 1 ? 's' : ''} in your cart</p>
        </div>
      </div>

      <div className="container-main py-8 md:py-12">
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1 space-y-4">
            {items.map((item) => (
              <div key={`${item.product.id}-${item.selectedSize.id}`} className="bg-white rounded-xl border border-gray-200 p-4 md:p-6 flex flex-col sm:flex-row gap-4">
                <div className="relative w-full sm:w-28 h-28 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                  <Image
                    src={item.product.thumbnail}
                    alt={item.product.name}
                    fill
                    sizes="112px"
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <Link href={`/product/${item.product.slug}`} className="font-semibold text-gray-900 hover:text-primary transition-colors">
                    {item.product.name}
                  </Link>
                  <div className="mt-3 grid grid-cols-2 gap-y-1 gap-x-4">
                    <div className="text-sm">
                      <span className="text-gray-500">Category:</span> <span className="font-medium text-gray-900">{item.product.category}</span>
                    </div>
                    <div className="text-sm">
                      <span className="text-gray-500">Size:</span> <span className="font-medium text-gray-900">{item.selectedSize.label}</span>
                    </div>
                    <div className="text-sm">
                      <span className="text-gray-500">Dimensions:</span> <span className="font-medium text-gray-900">{item.selectedSize.dimensions}</span>
                    </div>
                    <div className="text-sm">
                      <span className="text-gray-500">Firmness:</span> <span className="font-medium text-gray-900">Medium Firm</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => updateQuantity(item.product.id, item.selectedSize.id, item.quantity - 1)}
                        className="w-8 h-8 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" /></svg>
                      </button>
                      <span className="font-semibold w-8 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.product.id, item.selectedSize.id, item.quantity + 1)}
                        className="w-8 h-8 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                      </button>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-primary">₹{(item.selectedSize.price * item.quantity).toLocaleString('en-IN')}</p>
                      <button
                        onClick={() => removeItem(item.product.id, item.selectedSize.id)}
                        className="text-sm text-red-500 hover:text-red-700 mt-1"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <div className="flex justify-between items-center pt-4">
              <button
                onClick={clearCart}
                className="text-sm text-gray-500 hover:text-red-500 transition-colors"
              >
                Clear Cart
              </button>
              <Link href="/products" className="text-sm text-primary hover:text-primary-dark font-semibold">
                Continue Shopping
              </Link>
            </div>
          </div>

          <div className="lg:w-96">
            <div className="bg-white rounded-xl border border-gray-200 p-6 sticky top-28">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Order Summary</h2>
              <div className="space-y-3 mb-4">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Subtotal</span>
                  <span>₹{totalPrice.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Delivery</span>
                  <span className="text-green-600 font-medium">Free</span>
                </div>
                <div className="border-t pt-3 flex justify-between font-bold text-lg text-gray-900">
                  <span>Total</span>
                  <span className="text-primary">₹{totalPrice.toLocaleString('en-IN')}</span>
                </div>
              </div>
              <button 
                onClick={() => {
                  const cookies = document.cookie.split(';');
                  const authCookie = cookies.find(c => c.trim().startsWith('auth_user='));
                  let userName = '';
                  if (authCookie) {
                    userName = decodeURIComponent(authCookie.split('=')[1]);
                  }
                  
                  if (!userName) {
                    window.location.href = '/login?redirect=/cart';
                    return;
                  }

                  const phoneNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '917904199050';
                  let message = `*New Order Inquiry* 🛏️\n*Customer:* ${userName}\n\n*Items:*\n\n`;
                  
                  const orderItems = items.map((item, index) => {
                    const parts = item.selectedSize.dimensions.split(' x ');
                    const dims = parts[0];
                    const height = parts[1] || '';
                    const firmness = item.product.specifications?.Firmness || item.product.specifications?.['Comfort Level'];
                    
                    message += `*${index + 1}. ${item.product.name}*\n`;
                    message += `• Category: ${item.product.category}\n`;
                    message += `• Size: ${item.selectedSize.label}\n`;
                    message += `• Dimensions: ${dims}\n`;
                    if (height) message += `• Height: ${height} inch\n`;
                    if (firmness) message += `• Firmness: ${firmness}\n`;
                    message += `• Quantity: ${item.quantity}\n`;
                    message += `• *Subtotal:* ₹${(item.selectedSize.price * item.quantity).toLocaleString('en-IN')}\n\n`;
                    
                    return {
                      productId: item.product.id,
                      productName: item.product.name,
                      sizeLabel: item.selectedSize.label,
                      dimensions: item.selectedSize.dimensions,
                      quantity: item.quantity,
                      price: item.selectedSize.price
                    };
                  });
                  
                  message += `*Total Amount:* ₹${totalPrice.toLocaleString('en-IN')}\n\nPlease let me know the delivery details and next steps!`;
                  
                  const orderData = {
                    customerName: userName,
                    items: orderItems,
                    totalAmount: totalPrice,
                    method: 'WhatsApp'
                  };
                  
                  import('@/app/actions/orderActions').then(({ placeOrderAction }) => {
                    placeOrderAction(orderData).then(() => {
                      clearCart(); // Optional: clear cart after ordering? Actually let's leave it up to the user. Wait, clearCart is good.
                      clearCart();
                      const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
                      window.open(whatsappUrl, '_blank');
                    });
                  });
                }}
                className="w-full bg-[#25D366] hover:bg-[#128C7E] text-white font-bold py-3.5 px-6 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg shadow-green-200"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12.031 0C5.385 0 0 5.385 0 12.031c0 2.128.552 4.195 1.6 6.02L.031 24l6.108-1.597c1.764.954 3.754 1.458 5.892 1.458 6.646 0 12.031-5.385 12.031-12.031C24 5.385 18.677 0 12.031 0zm0 21.854c-1.802 0-3.568-.485-5.114-1.403l-.367-.217-3.794.994.994-3.794-.217-.367C2.569 15.539 2.083 13.785 2.083 12.031c0-5.498 4.475-9.972 9.948-9.972 5.497 0 9.947 4.474 9.947 9.972s-4.45 9.823-9.947 9.823zm5.45-7.447c-.299-.15-1.765-.87-2.036-.97-.272-.1-.47-.15-.668.15-.2.299-.77 1-.944 1.2-.175.2-.349.225-.648.075-.299-.15-1.26-.464-2.4-1.485-.888-.795-1.487-1.776-1.663-2.075-.175-.3 0-.462.15-.61.135-.135.299-.35.45-.525.15-.174.2-.299.299-.499.1-.2.05-.375-.025-.525-.075-.15-.668-1.611-.914-2.204-.239-.58-.484-.502-.668-.511-.174-.01-.375-.01-.575-.01-.2 0-.525.075-.8.375-.275.3-1.05 1.025-1.05 2.5s1.074 2.898 1.224 3.098c.15.2 2.112 3.22 5.114 4.516.715.309 1.272.493 1.706.63.722.228 1.38.196 1.897.119.58-.087 1.765-.722 2.014-1.42.249-.698.249-1.298.174-1.42-.075-.123-.274-.198-.574-.348z" />
                </svg>
                Order via WhatsApp
              </button>
              <p className="text-xs text-gray-500 text-center mt-3">
                Free delivery across Tamil Nadu. Pay on delivery available.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
