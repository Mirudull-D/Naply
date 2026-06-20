import Link from 'next/link';

export default function BillingPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Billing System</h1>
      {/* We will build a client component for the POS */}
      <BillingClient />
    </div>
  );
}

import BillingClient from './BillingClient';
