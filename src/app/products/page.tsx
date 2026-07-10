import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import SortSelect from "@/components/SortSelect";
import { categories } from "@/lib/mock-data";
import { getProductsFromDB } from "@/lib/db";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shop Kurl-on Mattresses | Palani Bed House",
  description: "Browse our wide collection of Kurl-on mattresses, beds, bedspreads, and pillows. Wholesale prices with home delivery in Chennai.",
  alternates: {
    canonical: 'https://palanibedhouse.in/products',
  },
  openGraph: {
    title: "Shop Kurl-on Mattresses | Palani Bed House",
    description: "Browse our wide collection of Kurl-on mattresses, beds, bedspreads, and pillows.",
    url: "https://palanibedhouse.in/products",
  },
};

const materials = ["Foam", "Coir", "Spring", "Natural Latex"] as const;

function getCategoryValue(name: string): string {
  const map: Record<string, string> = {
    "Foam Mattresses": "Foam",
    "Coir Mattresses": "Coir",
    "Spring Mattresses": "Spring",
    "Natural Latex Mattresses": "Natural Latex",
    "Beds": "Bed"
  };
  return map[name] ?? name;
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const categoryFilter = typeof params.category === "string" ? params.category : null;
  const materialFilter = typeof params.material === "string" ? params.material : null;
  const sort = typeof params.sort === "string" ? params.sort : "featured";
  const searchQuery = typeof params.search === "string" ? params.search : null;

  const dbProducts = await getProductsFromDB();
  let filtered = dbProducts.filter((p) => p.sizes && p.sizes.length > 0);

  // Extract real dynamic categories from the database products
  const dynamicCategories = Array.from(new Set(filtered.map(p => p.category))).filter(Boolean);
  
  // Explicitly add requested categories to the sidebar if they don't exist
  if (!dynamicCategories.includes('Beds')) dynamicCategories.push('Beds');
  if (!dynamicCategories.includes('Bedspreads')) dynamicCategories.push('Bedspreads');
  if (!dynamicCategories.includes('Pillows')) dynamicCategories.push('Pillows');

  if (searchQuery) {
    filtered = filtered.filter(
      (p) => p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
             p.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }

  if (categoryFilter) {
    if (categoryFilter.toLowerCase() === 'beds') {
      filtered = filtered.filter(
        (p) => p.category.toLowerCase() !== 'pillows' && p.category.toLowerCase() !== 'bedspreads'
      );
    } else {
      filtered = filtered.filter(
        (p) => p.category.toLowerCase() === categoryFilter.toLowerCase()
      );
    }
  }
  if (materialFilter) {
    filtered = filtered.filter(
      (p) =>
        p.materials?.some(
          (m) => m.toLowerCase().includes(materialFilter.toLowerCase())
        ) || p.category.toLowerCase() === materialFilter.toLowerCase()
    );
  }

  switch (sort) {
    case "price-asc":
      filtered.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      filtered.sort((a, b) => b.price - a.price);
      break;
    case "rating":
      filtered.sort((a, b) => b.rating - a.rating);
      break;
    case "newest":
      filtered.sort((a, b) => parseInt(b.id) - parseInt(a.id));
      break;
    default:
      if (categoryFilter && categoryFilter.toLowerCase() === 'pillows') {
        filtered.sort((a, b) => {
          const aIsSnow = a.name.toLowerCase().includes('snow fiber pillow');
          const bIsSnow = b.name.toLowerCase().includes('snow fiber pillow');
          if (aIsSnow && !bIsSnow) return -1;
          if (!aIsSnow && bIsSnow) return 1;
          return 0;
        });
      }
      break;
  }

  return (
    <div>
      <div className="bg-[#fcfcfc] border-b border-gray-100 pt-8 pb-6 md:pt-10 md:pb-8">
        <div className="container-main">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight">Our Products</h1>
              <p className="text-gray-500 font-medium mt-2">
                {filtered.length} product{filtered.length !== 1 ? "s" : ""} found
              </p>
            </div>
            <div className="flex items-center gap-3">
              <label htmlFor="sort" className="text-sm font-semibold text-gray-700">
                Sort by:
              </label>
              <SortSelect currentSort={sort} />
            </div>
          </div>
        </div>
      </div>

      <div className="container-main py-6 md:py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          <aside className="lg:w-64 shrink-0">
            <div className="bg-white rounded-xl border border-gray-200 p-5 sticky top-28">
              <h3 className="font-bold text-gray-900 mb-4">Filters</h3>

              <div className="mb-6">
                <h4 className="font-semibold text-sm text-gray-700 mb-3">Category</h4>
                <div className="space-y-2">
                  <Link
                    href="/products"
                    className={`block text-sm py-1.5 px-3 rounded-lg transition-colors ${
                      !categoryFilter
                        ? "bg-primary text-white"
                        : "text-gray-600 hover:bg-red-50 hover:text-primary"
                    }`}
                  >
                    All Products
                  </Link>
                  {dynamicCategories.map((catName) => {
                    return (
                      <Link
                        key={catName}
                        href={`/products?category=${encodeURIComponent(catName)}`}
                        className={`block text-sm py-1.5 px-3 rounded-lg transition-colors ${
                          categoryFilter?.toLowerCase() === catName.toLowerCase()
                            ? "bg-primary text-white"
                            : "text-gray-600 hover:bg-red-50 hover:text-primary"
                        }`}
                      >
                        {catName}
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-sm text-gray-700 mb-3">Material</h4>
                <div className="space-y-2">
                  <Link
                    href="/products"
                    className={`block text-sm py-1.5 px-3 rounded-lg transition-colors ${
                      !materialFilter
                        ? "bg-primary text-white"
                        : "text-gray-600 hover:bg-red-50 hover:text-primary"
                    }`}
                  >
                    All Materials
                  </Link>
                  {materials.map((mat) => (
                    <Link
                      key={mat}
                      href={`/products?material=${mat.toLowerCase()}`}
                      className={`block text-sm py-1.5 px-3 rounded-lg transition-colors ${
                        materialFilter === mat.toLowerCase()
                          ? "bg-primary text-white"
                          : "text-gray-600 hover:bg-red-50 hover:text-primary"
                      }`}
                    >
                      {mat}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          <div className="flex-1">
            {filtered.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filtered.map((product, index) => (
                  <ProductCard key={product.id} product={product} priority={index < 4} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" /></svg>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No products found</h3>
                <p className="text-gray-500 mb-4">Try adjusting your filters</p>
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 bg-primary text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-primary-dark transition-colors"
                >
                  Clear Filters
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
