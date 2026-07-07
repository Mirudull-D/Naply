import Link from "next/link";
import Image from "next/image";
import ProductCard from "@/components/ProductCard";
import {
  HeroSection,
  FadeCard,
  SectionHeading,
  StatsStrip,
} from "@/components/HeroAnimated";
import { testimonials, categories } from "@/lib/mock-data";
import { getProductsFromDB } from "@/lib/db";
import HomeReviewButton from "@/components/HomeReviewButton";

const trustBadges = [
  {
    num: "01",
    icon: (
      <svg
        className="w-8 h-8"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M13 10V3L4 14h7v7l9-11h-7z"
        />
      </svg>
    ),
    title: "Immediate Delivery",
    desc: "Same-day delivery across Chennai & Tamil Nadu — we never keep you waiting.",
  },
  {
    num: "02",
    icon: (
      <svg
        className="w-8 h-8"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
        />
      </svg>
    ),
    title: "Authorised Wholesaler",
    desc: "Official Kurl-on partner. Every product is genuine and backed by manufacturer warranty.",
  },
  {
    num: "03",
    icon: (
      <svg
        className="w-8 h-8"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
        />
      </svg>
    ),
    title: "Warranty Backed",
    desc: "Up to 20 years warranty on all products. Sleep with complete peace of mind.",
  },
  {
    num: "04",
    icon: (
      <svg
        className="w-8 h-8"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
    title: "Wholesale Prices",
    desc: "Direct from dealer. The best price in Chennai — always, no negotiations needed.",
  },
];

const sizeCards = [
  {
    label: "Single",
    dimensions: '72" × 30"',
    desc: "Kids & solo sleepers",
    grad: "from-sky-50 to-sky-100",
    border: "hover:border-sky-300",
  },
  {
    label: "Double",
    dimensions: '72" × 48"',
    desc: "Perfect for couples",
    grad: "from-violet-50 to-violet-100",
    border: "hover:border-violet-300",
  },
  {
    label: "Queen",
    dimensions: '72" × 60"',
    desc: "Extra luxury space",
    grad: "from-rose-50 to-rose-100",
    border: "hover:border-rose-300",
  },
  {
    label: "King",
    dimensions: '72" × 72"',
    desc: "Maximum comfort",
    grad: "from-amber-50 to-amber-100",
    border: "hover:border-amber-300",
  },
];

export default async function Home() {
  const dbProducts = await getProductsFromDB();
  const products = dbProducts.filter((p) => p.sizes && p.sizes.length > 0);
  const bestsellers = products.filter((p) => p.badge === "Bestseller");
  const featuredProducts = products.slice(0, 4);

  return (
    <div className="bg-white">
      {/* ────────────────── FULL-SCREEN ANIMATED HERO ────────────────── */}
      <HeroSection />

      {/* ────────────────── STATS STRIP ────────────────── */}
      <section className="relative py-14 md:py-20 border-b border-gray-100 bg-[#fdfaf9] overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage: "linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        <div className="container-main relative z-10">
          <StatsStrip />
        </div>
      </section>

      {/* ────────────────── TRUST BADGES ────────────────── */}
      <section className="py-20 md:py-28 bg-[#111010] relative overflow-hidden">
        {/* Subtle dot texture */}
        <div
          className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />
        <div className="container-main relative z-10">
          {/* Section label */}
          <FadeCard>
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-16">
              <div>
                <span className="text-xs font-black text-primary uppercase tracking-widest">
                  Why Choose Us
                </span>
                <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight mt-2">
                  Built on Trust.
                </h2>
              </div>
              <p className="text-white/40 font-medium max-w-xs text-sm leading-relaxed">
                Chennai&apos;s most reliable Kurl-on wholesale partner since day
                one.
              </p>
            </div>
          </FadeCard>

          {/* Cards grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-white/8">
            {trustBadges.map((b, i) => (
              <FadeCard key={b.title} delay={i * 0.1}>
                <div className="group relative bg-[#111010] p-8 md:p-10 h-full flex flex-col hover:bg-white/5 transition-colors duration-300 overflow-hidden">
                  {/* Large faded number */}
                  <span className="absolute top-4 right-4 text-7xl font-black text-white/[0.04] select-none leading-none">
                    {b.num}
                  </span>
                  {/* Red top border that animates on hover */}
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-white/10 group-hover:bg-primary transition-colors duration-300" />
                  {/* Icon */}
                  <div className="text-primary mb-6 w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all duration-300">
                    {b.icon}
                  </div>
                  {/* Text */}
                  <h3 className="font-extrabold text-white text-xl mb-3">
                    {b.title}
                  </h3>
                  <p className="text-white/40 text-sm leading-relaxed font-medium">
                    {b.desc}
                  </p>
                  {/* Arrow */}
                  <div className="mt-auto pt-8">
                    <svg
                      className="w-5 h-5 text-white/20 group-hover:text-primary group-hover:translate-x-1 transition-all duration-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M14 5l7 7m0 0l-7 7m7-7H3"
                      />
                    </svg>
                  </div>
                </div>
              </FadeCard>
            ))}
          </div>
        </div>
      </section>

      {/* ────────────────── BESTSELLERS ────────────────── */}
      {bestsellers.length > 0 && (
        <section className="py-16 md:py-24">
          <div className="container-main">
            <div className="flex items-end justify-between mb-12">
              <FadeCard>
                <div>
                  <span className="text-xs font-black text-primary uppercase tracking-widest">
                    🔥 Most Loved
                  </span>
                  <h2 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tight mt-2">
                    Bestsellers
                  </h2>
                  <p className="text-gray-500 mt-1 font-medium">
                    Our most popular mattresses
                  </p>
                </div>
              </FadeCard>
              <FadeCard>
                <Link
                  href="/products"
                  className="text-primary hover:text-primary-dark font-bold text-sm flex items-center gap-1 group"
                >
                  View All
                  <svg
                    className="w-4 h-4 group-hover:translate-x-1 transition-transform"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </Link>
              </FadeCard>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {bestsellers.map((product, i) => (
                <FadeCard key={product.id} delay={i * 0.08}>
                  <ProductCard product={product} priority={i < 4} />
                </FadeCard>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ────────────────── SHOP BY MATERIAL ────────────────── */}
      <section className="py-20 md:py-32 bg-gray-50 overflow-hidden">
        <div className="container-main">
          <SectionHeading
            eyebrow="Crafted For You"
            title="Shop by Material"
            sub="Choose the perfect mattress material for your sleep style"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 pb-12">
            {categories.map((cat, i) => (
              <FadeCard key={cat.id} delay={i * 0.1}>
                <Link
                  href={cat.href}
                  className={`group relative rounded-3xl overflow-hidden bg-white border border-gray-200 hover:border-primary/30 hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 block ${i % 2 !== 0 ? "lg:translate-y-16" : ""}`}
                >
                  <div className="aspect-[4/5] overflow-hidden relative">
                    <Image
                      src={cat.image}
                      alt={cat.name}
                      fill
                      sizes="(max-width: 640px) 100vw, 25vw"
                      className="object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-gray-900/90 via-gray-900/20 to-transparent opacity-80 group-hover:opacity-100 transition-opacity duration-500" />

                    <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-8">
                      <h3 className="font-black text-white text-2xl md:text-3xl mb-2 group-hover:text-primary transition-colors duration-300">
                        {cat.name}
                      </h3>
                      <p className="text-sm text-white/70 leading-relaxed max-h-0 overflow-hidden group-hover:max-h-24 transition-all duration-500 ease-out">
                        {cat.description}
                      </p>
                      <div className="flex items-center gap-2 mt-4 text-white/50 group-hover:text-primary transition-colors duration-300">
                        <span className="text-xs font-black uppercase tracking-widest">
                          View Products
                        </span>
                        <svg
                          className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2.5}
                            d="M14 5l7 7m0 0l-7 7m7-7H3"
                          />
                        </svg>
                      </div>
                    </div>
                  </div>
                </Link>
              </FadeCard>
            ))}
          </div>
        </div>
      </section>

      {/* ────────────────── FULL COLLECTION ────────────────── */}
      <section className="py-16 md:py-24">
        <div className="container-main">
          <div className="flex flex-col items-center justify-center text-center mb-16">
            <FadeCard>
              <div className="flex flex-col items-center">
                <span className="px-4 py-1.5 rounded-full bg-red-50 text-[10px] font-bold text-red-600 uppercase tracking-widest mb-4 border border-red-100">
                  Premium Range
                </span>
                <h2 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-800 tracking-tight">
                  Our Collection
                </h2>
                <p className="text-slate-500 mt-4 font-medium max-w-lg mx-auto md:text-lg leading-relaxed">
                  Discover our meticulously crafted mattresses designed for the perfect night's sleep.
                </p>
              </div>
            </FadeCard>
            <FadeCard delay={0.2}>
              <Link
                href="/products"
                className="mt-8 inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-8 py-3.5 rounded-full font-bold text-sm transition-all duration-300 shadow-lg shadow-red-600/30 hover:shadow-red-600/40 active:scale-95 group"
              >
                View Full Catalog
                <svg
                  className="w-4 h-4 group-hover:translate-x-1 transition-transform"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </Link>
            </FadeCard>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product, i) => (
              <FadeCard key={product.id} delay={i * 0.08}>
                <ProductCard product={product} />
              </FadeCard>
            ))}
          </div>
        </div>
      </section>

      {/* ────────────────── SHOP BY SIZE (BENTO LAYOUT) ────────────────── */}
      <section className="py-16 md:py-24 bg-white border-t border-gray-100">
        <div className="container-main">
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-12 gap-6">
            <div>
              <span className="text-xs font-black text-gray-400 uppercase tracking-widest">
                Find Your Fit
              </span>
              <h2 className="text-3xl md:text-5xl font-black text-gray-900 tracking-tight mt-2">
                Shop by Size
              </h2>
            </div>
            <p className="text-gray-500 font-medium max-w-md md:text-right">
              The perfect dimensions for every bedroom space, from cozy solos to luxurious family comforts.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {sizeCards.map((size, i) => {
              const spanClass = 
                i === 0 ? 'md:col-span-5' : 
                i === 1 ? 'md:col-span-7' : 
                i === 2 ? 'md:col-span-7' : 'md:col-span-5';

              return (
                <div key={size.label} className={spanClass}>
                  <FadeCard delay={i * 0.1}>
                    <Link
                      href={`/products?size=${size.label.toLowerCase()}`}
                      className={`relative flex flex-col justify-end bg-gradient-to-br ${size.grad} rounded-[32px] p-8 md:p-10 h-[280px] md:h-[320px] border border-transparent ${size.border} hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)] transition-all duration-500 group overflow-hidden`}
                    >
                      <div className="absolute top-0 right-0 w-64 h-64 bg-white/40 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 group-hover:bg-white/60 transition-colors duration-500"></div>
                      
                      <div className="relative z-10 flex flex-col justify-between h-full">
                        <div className="flex justify-between items-start">
                          <span className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-white/60 backdrop-blur-sm text-gray-900 font-bold text-sm shadow-sm group-hover:bg-white transition-colors tracking-wider">
                            {size.dimensions}
                          </span>
                          <div className="w-12 h-12 rounded-full bg-white/60 backdrop-blur-sm flex items-center justify-center group-hover:scale-110 group-hover:bg-white transition-all shadow-sm">
                            <svg className="w-5 h-5 text-gray-900 transform group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                            </svg>
                          </div>
                        </div>
                        
                        <div className="mt-auto">
                          <h3 className="font-black text-4xl md:text-[3.5rem] text-gray-900 tracking-tighter mb-2 group-hover:text-red-600 transition-colors leading-none">
                            {size.label}
                          </h3>
                          <p className="text-gray-600 font-medium text-lg md:text-xl">
                            {size.desc}
                          </p>
                        </div>
                      </div>
                    </Link>
                  </FadeCard>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ────────────────── LOCATION MAP ────────────────── */}
      <section className="py-16 md:py-24 bg-gray-50 border-t border-gray-100">
        <div className="container-main">
          <SectionHeading
            eyebrow="Visit Us"
            title="Our Store Location"
            sub="Come experience our premium mattresses in person"
          />
          <FadeCard delay={0.1}>
            <div className="relative w-full h-[400px] md:h-[500px] rounded-3xl overflow-hidden shadow-lg group cursor-pointer border border-gray-200 mt-12">
              <iframe
                src="https://maps.google.com/maps?width=100%25&amp;height=600&amp;hl=en&amp;q=1%20A,%20Madhavaram%20High%20Rd,%20next%20to%20SBI%20Bank,%20KKR%20Nagar,%20KKR%20Garden,%20Madhavaram,%20Chennai,%20Tamil%20Nadu%20600060+(Palani%20Bed%20House)&amp;t=&amp;z=15&amp;ie=UTF8&amp;iwloc=B&amp;output=embed"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen={false}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="absolute inset-0 pointer-events-none grayscale-[30%] opacity-90"
              ></iframe>
              <a
                href="https://maps.google.com/?q=1+A,+Madhavaram+High+Rd,+next+to+SBI+Bank,+KKR+Nagar,+KKR+Garden,+Madhavaram,+Chennai,+Tamil+Nadu+600060"
                target="_blank"
                rel="noopener noreferrer"
                className="absolute inset-0 bg-black/5 hover:bg-black/20 transition-colors duration-500 flex items-center justify-center z-10 group/btn"
              >
                <div className="bg-white px-8 py-4 rounded-full font-bold text-gray-900 shadow-xl border border-gray-100 transition-all duration-500 flex items-center gap-2 group-hover/btn:scale-105 group-hover/btn:shadow-2xl group-hover/btn:text-primary">
                  <svg className="w-5 h-5 text-primary group-hover/btn:-translate-y-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  Open in Map
                </div>
              </a>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-start gap-4">
                <div className="w-10 h-10 bg-red-50 rounded-lg flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 mb-1">Address</h4>
                  <p className="text-sm text-gray-600 leading-relaxed">1 A, Madhavaram High Rd, next to SBI Bank, KKR Nagar, KKR Garden, Madhavaram, Chennai, Greater Chennai, Tamil Nadu 600060</p>
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-start gap-4">
                <div className="w-10 h-10 bg-red-50 rounded-lg flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 mb-1">Business Hours</h4>
                  <p className="text-sm text-gray-600 leading-relaxed">Monday – Sunday<br/>10:00 AM – 9:00 PM</p>
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-start gap-4">
                <div className="w-10 h-10 bg-red-50 rounded-lg flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 mb-1">Phone</h4>
                  <a href="tel:8610710434" className="text-sm text-primary font-medium hover:underline block">086107 10434</a>
                  <a href="tel:7200377455" className="text-sm text-primary font-medium hover:underline block mt-1">072003 77455</a>
                </div>
              </div>
            </div>
          </FadeCard>
        </div>
      </section>

      {/* ────────────────── TESTIMONIALS ────────────────── */}
      {testimonials.length > 0 && (
        <section className="py-16 md:py-24 overflow-hidden">
          <div className="container-main mb-12">
            <div className="relative flex flex-col items-center text-center">
              <SectionHeading
                eyebrow="Social Proof"
                title="What Our Customers Say"
                sub="Trusted by hundreds of customers across Tamil Nadu"
              />
              <div className="md:absolute md:right-0 md:bottom-0 mt-4 md:mt-0">
                <HomeReviewButton />
              </div>
            </div>
          </div>
          <div className="relative w-full before:absolute before:left-0 before:top-0 before:z-10 before:h-full before:w-16 md:before:w-32 before:bg-gradient-to-r before:from-white before:to-transparent after:absolute after:right-0 after:top-0 after:z-10 after:h-full after:w-16 md:after:w-32 after:bg-gradient-to-l after:from-white after:to-transparent">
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
                        className={`w-5 h-5 ${star <= t.rating ? "text-yellow-400" : "text-gray-200"}`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                  <p className="text-gray-700 text-base leading-relaxed mb-6 font-medium">
                    &ldquo;{t.comment}&rdquo;
                  </p>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg border border-primary/20">
                      {t.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">{t.name}</p>
                      <p className="text-sm text-gray-500 font-medium">
                        {t.location}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}


      {/* ────────────────── CTA ────────────────── */}
      <section className="py-16 md:py-28 bg-[#0a0a0f] text-white relative overflow-hidden">
        {/* Animated bg blobs */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="aurora-blob-1 absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full bg-primary/15 blur-[100px]" />
          <div className="aurora-blob-2 absolute -bottom-32 -right-32 w-[500px] h-[500px] rounded-full bg-red-900/20 blur-[100px]" />
          <div
            className="dot-pattern absolute inset-0 opacity-10"
            style={{
              backgroundImage:
                "radial-gradient(circle, rgba(255,255,255,0.3) 1px, transparent 1px)",
              backgroundSize: "28px 28px",
            }}
          />
        </div>
        <div className="container-main text-center relative z-10">
          <FadeCard>
            <h2 className="text-4xl md:text-6xl font-black mb-6 tracking-tight">
              Ready for Better Sleep?
            </h2>
            <p className="text-white/60 max-w-xl mx-auto mb-12 text-lg md:text-xl font-medium">
              Contact us today for wholesale prices and immediate delivery
              across Tamil Nadu.
            </p>
            <div className="flex flex-col sm:flex-row gap-5 justify-center">
              <a
                href="tel:8601710434"
                className="inline-flex items-center justify-center gap-3 bg-primary text-white px-10 py-5 rounded-full font-bold text-lg hover:bg-primary-dark transition-all hover:scale-105 shadow-[0_0_40px_rgba(218,33,40,0.4)] hover:shadow-[0_0_60px_rgba(218,33,40,0.6)]"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  />
                </svg>
                Call 86107 10434
              </a>
              <a
                href="tel:7200377455"
                className="inline-flex items-center justify-center gap-3 bg-primary text-white px-10 py-5 rounded-full font-bold text-lg hover:bg-primary-dark transition-all hover:scale-105 shadow-[0_0_40px_rgba(218,33,40,0.4)] hover:shadow-[0_0_60px_rgba(218,33,40,0.6)]"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  />
                </svg>
                Call 72003 77455
              </a>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center bg-white/10 backdrop-blur-md text-white border border-white/20 hover:bg-white/20 px-10 py-5 rounded-full font-bold text-lg transition-all"
              >
                Send Inquiry
              </Link>
            </div>
          </FadeCard>
        </div>
      </section>
    </div>
  );
}
