import Link from "next/link";
import Image from "next/image";
import ProductCard from "@/components/ProductCard";
import { testimonials, categories } from "@/lib/mock-data";
import { getProductsFromDB } from "@/lib/db";

const trustBadges = [
  {
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
    ),
    title: "Immediate Delivery",
    desc: "Fast delivery across Chennai and Tamil Nadu",
  },
  {
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
    ),
    title: "Authorised Wholesaler",
    desc: "Genuine Kurl-on products with warranty",
  },
  {
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" /></svg>
    ),
    title: "Warranty Backed",
    desc: "Up to 20 years warranty on all products",
  },
  {
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
    ),
    title: "Wholesale Prices",
    desc: "Best prices as authorised wholesale dealer",
  },
];

const sizeCards = [
  { label: "Single", dimensions: '72" × 30"', icon: "🛏️", desc: "Ideal for kids and single sleepers" },
  { label: "Double", dimensions: '72" × 48"', icon: "🛌", desc: "Perfect for master bedrooms" },
  { label: "Queen", dimensions: '72" × 60"', icon: "👑", desc: "Extra space for luxury comfort" },
  { label: "King", dimensions: '72" × 72"', icon: "👑", desc: "Maximum space for couples" },
];

export default async function Home() {
  const dbProducts = await getProductsFromDB();
  const products = dbProducts.filter((p) => p.sizes && p.sizes.length > 0);
  const bestsellers = products.filter((p) => p.badge === "Bestseller");
  const featuredProducts = products.slice(0, 4);

  return (
    <div>
      <section className="relative overflow-hidden bg-[#faf9f8] border-b border-gray-100">
        <div className="container-main relative">
          <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-8 py-16 md:py-24 lg:py-32">
          
          {/* Left Content */}
            <div className="w-full lg:w-1/2 z-10">
            <div className="inline-flex items-center gap-2 bg-white rounded-full px-4 py-2 mb-8 text-sm font-semibold text-gray-600 shadow-sm border border-gray-100 animate-fade-in">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse"></div>
                Trusted Kurl-on Home Wholesaler in Chennai
              </div>
              
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold text-gray-900 leading-[1.1] mb-6 animate-slide-in-left tracking-tight">
                Sleep Better,<br />
                <span className="text-primary relative inline-block">
                  Live Better
                  <svg className="absolute w-full h-3 -bottom-1 left-0 text-primary/20" viewBox="0 0 100 10" preserveAspectRatio="none">
                    <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="4" fill="transparent"/>
                  </svg>
                </span>
              </h1>
              
              <p className="text-lg md:text-xl text-gray-600 max-w-xl mb-10 leading-relaxed animate-fade-in-up animate-delay-200 font-light">
                Premium Kurl-on mattresses at wholesale prices. Authorised dealer with immediate delivery across Chennai and Tamil Nadu. Experience true luxury every night.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-5 animate-fade-in-up animate-delay-300">
                <Link
                  href="/products"
                  className="bg-primary text-white hover:bg-primary-dark px-8 py-4 rounded-2xl font-bold text-lg transition-all text-center shadow-[0_10px_30px_-10px_rgba(218,33,40,0.5)] hover:shadow-[0_10px_40px_-5px_rgba(218,33,40,0.6)] hover:-translate-y-1 flex items-center justify-center gap-2"
                >
                  Shop Collection
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                </Link>
                <Link
                  href="/contact"
                  className="bg-white text-gray-900 hover:bg-gray-50 border border-gray-200 px-8 py-4 rounded-2xl font-semibold text-lg transition-all text-center flex items-center justify-center"
                >
                  Contact Us
                </Link>
              </div>
              
              <div className="flex flex-wrap items-center gap-x-8 gap-y-4 mt-12 text-sm font-medium text-gray-500 animate-fade-in-up animate-delay-400">
                <span className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                  </div>
                  Free Delivery
                </span>
                <span className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                  </div>
                  Genuine Products
                </span>
                <span className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                  </div>
                  10+ Year Warranty
                </span>
              </div>
            </div>

            {/* Right Image */}
            <div className="w-full lg:w-1/2 relative lg:h-[600px] h-[400px] rounded-3xl overflow-hidden shadow-2xl animate-fade-in-scale">
              <Image
                src="/images/hero.png"
                alt="Luxury Bedroom with Premium Mattress"
                fill
                priority
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
              
              {/* Floating review card */}
              <div className="absolute bottom-6 left-6 right-6 sm:right-auto bg-white/90 backdrop-blur-md rounded-2xl p-4 shadow-xl max-w-sm animate-float">
                <div className="flex gap-1 mb-2 text-yellow-400">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                </div>
                <p className="text-sm font-medium text-gray-900">&quot;Best sleep I&apos;ve had in years. Delivered the very next day!&quot;</p>
                <p className="text-xs text-gray-500 mt-1">— Karthik, Chennai</p>
              </div>
            </div>

          </div>
        </div>
      </section>

      <section className="py-12 md:py-16 bg-gray-50">
        <div className="container-main">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {trustBadges.map((badge, i) => (
              <div
                key={badge.title}
                className="bg-white rounded-xl p-5 md:p-6 text-center hover:shadow-lg transition-all border border-gray-100 hover:border-primary/20 hover:-translate-y-1 duration-300"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className="text-primary mx-auto mb-3 flex items-center justify-center w-12 h-12 bg-red-50 rounded-xl group-hover:bg-red-100 transition-colors">
                  {badge.icon}
                </div>
                <h3 className="font-bold text-gray-900 mb-1">{badge.title}</h3>
                <p className="text-sm text-gray-500">{badge.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {bestsellers.length > 0 && (
        <section className="py-12 md:py-16">
          <div className="container-main">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Bestsellers</h2>
                <p className="text-gray-500 mt-1">Our most popular mattresses</p>
              </div>
              <Link href="/products" className="text-primary hover:text-primary-dark font-semibold text-sm flex items-center gap-1">
                View All
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {bestsellers.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="py-12 md:py-16 bg-gray-50">
        <div className="container-main">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Shop by Material</h2>
            <p className="text-gray-500 mt-1">Choose the perfect mattress material for your needs</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((cat, i) => (
              <Link
                key={cat.id}
                href={cat.href}
                className="group relative rounded-xl overflow-hidden bg-white border border-gray-200 hover:shadow-xl transition-all hover:-translate-y-1 duration-300"
                style={{ animationDelay: `${i * 0.15}s` }}
              >
                <div className="aspect-[4/3] overflow-hidden relative">
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-gray-900 text-lg mb-1 group-hover:text-primary transition-colors">{cat.name}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{cat.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 md:py-16">
        <div className="container-main">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Our Collection</h2>
              <p className="text-gray-500 mt-1">Explore our full range of premium mattresses</p>
            </div>
            <Link href="/products" className="text-primary hover:text-primary-dark font-semibold text-sm flex items-center gap-1">
              View All
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 md:py-16 bg-gray-50">
        <div className="container-main">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Shop by Size</h2>
            <p className="text-gray-500 mt-1">Find the right size for your room</p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {sizeCards.map((size, i) => (
              <Link
                key={size.label}
                href={`/products?size=${size.label.toLowerCase()}`}
                className="bg-white rounded-xl p-6 text-center hover:shadow-lg transition-all border border-gray-200 group hover:-translate-y-1 duration-300"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className="text-4xl mb-3 group-hover:scale-110 transition-transform duration-300">{size.icon}</div>
                <h3 className="font-bold text-gray-900 text-lg mb-1">{size.label}</h3>
                <p className="text-primary font-semibold text-sm mb-1">{size.dimensions}</p>
                <p className="text-xs text-gray-500">{size.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {testimonials.length > 0 && (
        <section className="py-12 md:py-16 overflow-hidden">
          <div className="container-main">
            <div className="text-center mb-10">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900">What Our Customers Say</h2>
              <p className="text-gray-500 mt-1">Trusted by hundreds of customers across Tamil Nadu</p>
            </div>
          </div>
          <div className="relative w-full max-w-[2500px] mx-auto before:absolute before:left-0 before:top-0 before:z-10 before:h-full before:w-16 md:before:w-32 before:bg-gradient-to-r before:from-white before:to-transparent after:absolute after:right-0 after:top-0 after:z-10 after:h-full after:w-16 md:after:w-32 after:bg-gradient-to-l after:from-white after:to-transparent">
              <div className="flex gap-6 w-max animate-marquee pause-marquee py-4">
                {[...testimonials, ...testimonials].map((t, i) => (
                  <div
                    key={`${t.id}-${i}`}
                    className="w-[320px] md:w-[400px] shrink-0 bg-white rounded-2xl p-6 md:p-8 border border-gray-200 hover:border-primary/20 hover:shadow-xl transition-all duration-300"
                  >
                    <div className="flex items-center gap-1 mb-4">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <svg
                          key={star}
                          className={`w-5 h-5 ${star <= t.rating ? 'text-yellow-400' : 'text-gray-200'}`}
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                    <p className="text-gray-700 text-base leading-relaxed mb-6 font-medium">&ldquo;{t.comment}&rdquo;</p>
                    <div className="flex items-center gap-4 mt-auto">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg border border-primary/20">
                        {t.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-gray-900">{t.name}</p>
                        <p className="text-sm text-gray-500 font-medium">{t.location}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
        </section>
      )}

      <section className="py-16 md:py-24 bg-gray-900 text-white border-t border-gray-800">
        <div className="container-main text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold mb-4 animate-fade-in-up tracking-tight">Ready for Better Sleep?</h2>
          <p className="text-gray-400 max-w-xl mx-auto mb-10 text-lg animate-fade-in-up animate-delay-100">
            Contact us today for wholesale prices and immediate delivery across Tamil Nadu. Experience true luxury.
          </p>
          <div className="flex flex-col sm:flex-row gap-5 justify-center animate-fade-in-up animate-delay-200">
            <a
              href="tel:8601710434"
              className="inline-flex items-center justify-center gap-2 bg-primary text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-primary-dark transition-all hover:scale-105 shadow-[0_10px_30px_-10px_rgba(218,33,40,0.5)]"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
              Call 86107 10434
            </a>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 bg-gray-800 text-white border border-gray-700 hover:border-gray-500 hover:bg-gray-700 px-8 py-4 rounded-2xl font-bold text-lg transition-all"
            >
              Send Inquiry
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
