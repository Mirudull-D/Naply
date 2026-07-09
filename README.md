# Palani Bed House

Palani Bed House is a robust e-commerce platform and inventory management system built to handle a highly complex product matrix. 

## 🧠 The "2000+ Variants" Database Architecture

What makes this system uniquely powerful is its ability to elegantly manage a massive array of product combinations. With approximately **50 core mattress models** and over **1,900 distinct variations**, the database has been carefully normalized and optimized for dimensional and pricing flexibility.

### Core Schema Design

The inventory is driven by a relational PostgreSQL database schema (powered by Supabase), breaking down the products into highly manageable entities:

1. **Materials** (`materials`)
   - Defines the fundamental composition (e.g., Memory Foam, Natural Latex, Hybrid).
2. **Mattresses / Beds** (`mattresses`)
   - The core product models (~50 beds).
   - Contains general metadata: name, description, warranty years, and active status.
3. **Variants** (`variants`)
   - **The core of the complexity.** 
   - Each of the 50 beds can have dozens of variants (totaling ~1900 individual items).
   - Tracks precise dimensions: `length`, `width`, and `height`.
   - Manages individual `price`, `stock`, `sku`, and standard `size_name` (e.g., Twin, Queen, King).
4. **Product Images** (`product_images`)
   - Associated with `mattresses`, allowing dynamic galleries and primary image sorting.

### Order & Customer Management
- **Profiles**: Authenticated customer metadata, contact info, and roles.
- **Inquiries (Orders)**: Functions as the shopping cart and checkout session, tracking total amounts, applied discounts, notes, and statuses.
- **Inquiry Items**: Maps directly to the specific `variant_id` chosen, tracking quantity and locking in the `unit_price`.
- **Coupons**: A flexible discount system supporting both flat-rate and percentage-based discounts, with usage limits and minimum order values.

## 🔒 Security (Row Level Security)
The database enforces strict Row Level Security (RLS) policies directly at the Postgres level:
- **Public Read Access**: Active mattresses, images, variants, materials, and active coupons are viewable by anyone.
- **Private User Data**: Users can only read, insert, and update their own `profiles`, `inquiries`, and `inquiry_items`.

---

## 🚀 Getting Started

This is a [Next.js](https://nextjs.org) project bootstrapped with `create-next-app`.

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result. You can start editing the page by modifying `src/app/page.tsx`.
