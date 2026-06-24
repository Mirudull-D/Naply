"use client";
import { motion, useScroll, useTransform, type Variants, useInView, animate } from "framer-motion";
import { useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";

/* ── Text Animation Variants ── */
const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
  },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.2, delayChildren: 0.1 },
  },
};

/* ═══════════════════════════════
   HERO SECTION
═══════════════════════════════ */
export function HeroSection() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "20%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "15%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  return (
    <section
      ref={ref}
      className="relative w-full min-h-[90vh] overflow-hidden bg-white"
    >
      {/* ── Background ── */}
      <div className="absolute inset-0 bg-[#fdfaf9] overflow-hidden">
        {/* Visible grid pattern for texture */}
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        {/* Highly visible glowing orbs */}
        <div className="absolute top-[-10%] right-[-10%] w-[800px] h-[800px] bg-primary/15 rounded-full blur-[100px] opacity-80" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[600px] h-[600px] bg-orange-400/15 rounded-full blur-[100px] opacity-70" />
      </div>

      {/* ── Content ── */}
      <div className="relative z-[3] container-main min-h-[90vh] flex flex-col lg:flex-row items-center pt-24 pb-16 gap-12 lg:gap-8">
        {/* Left: Typography */}
        <motion.div
          className="w-full lg:w-1/2 flex flex-col items-start -mt-8 lg:-mt-20"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          {/* Badge */}
          <motion.div
            variants={fadeUpVariants}
            className="inline-flex items-center gap-2 bg-red-50 text-primary border border-red-100 rounded-full px-5 py-2 mb-8 text-xs md:text-sm font-bold"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
            Authorised Kurl-on Wholesaler
          </motion.div>

          {/* Headline */}
          <motion.h1
            variants={fadeUpVariants}
            className="text-5xl sm:text-6xl md:text-7xl lg:text-[5.5rem] font-black text-gray-900 tracking-tight leading-[1.05] mb-6 drop-shadow-sm"
          >
            Wake up <br />
            <span className="relative inline-block mt-2">
              <span className="relative z-10 bg-clip-text text-transparent bg-gradient-to-r from-primary to-orange-500 drop-shadow-md">refreshed.</span>
              <span className="absolute bottom-2 left-0 w-full h-4 bg-primary/10 rounded-full -z-10 -rotate-2" />
            </span>
          </motion.h1>

          {/* Subtext */}
          <motion.p
            variants={fadeUpVariants}
            className="text-lg md:text-xl text-gray-500 max-w-lg mb-10 font-medium leading-relaxed"
          >
            Experience the perfect balance of luxury and support. Premium
            Kurl-on mattresses at wholesale prices, delivered straight to your
            door.
          </motion.p>

          {/* CTAs */}
          <motion.div
            variants={fadeUpVariants}
            className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto"
          >
            <motion.div
              whileHover="hover"
              whileTap={{ scale: 0.95 }}
              className="w-full sm:w-auto"
            >
              <Link
                href="/products"
                className="relative overflow-hidden w-full sm:w-auto bg-gray-900 text-white px-10 py-4 rounded-full font-bold text-lg flex items-center justify-center gap-3 shadow-xl hover:shadow-red-600/30 transition-shadow group"
              >
                <motion.div 
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full z-0"
                  variants={{
                    hover: {
                      translateX: ["-100%", "200%"],
                      transition: { duration: 1, ease: "easeInOut", repeat: Infinity, repeatDelay: 1 }
                    }
                  }}
                />
                <span className="relative z-10 group-hover:text-red-500 transition-colors">Shop Collection</span>
                <svg className="w-5 h-5 relative z-10 group-hover:text-red-500 group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </Link>
            </motion.div>
          </motion.div>

          {/* Trust Metrics */}
          <motion.div
            variants={fadeUpVariants}
            className="flex items-center gap-8 mt-12 pt-8 border-t border-gray-100 w-full max-w-md"
          >
            <div>
              <p className="text-3xl font-black text-gray-900">
                50<span className="text-primary">+</span>
              </p>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mt-1">
                Premium Models
              </p>
            </div>
            <div className="w-px h-12 bg-gray-200" />
            <div>
              <p className="text-3xl font-black text-gray-900">
                24<span className="text-primary">h</span>
              </p>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mt-1">
                Fast Delivery
              </p>
            </div>
          </motion.div>
        </motion.div>

        {/* Right: Modern Pill/Arch Image Layout */}
        <motion.div
          className="w-full lg:w-1/2 relative h-[500px] lg:h-[700px] flex items-center justify-center"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Main Arch Image */}
          <div className="relative w-[85%] sm:w-[70%] lg:w-[80%] h-[90%] rounded-t-full rounded-b-[40px] overflow-hidden border-8 border-white shadow-2xl z-10">
            <Image
              src="https://images.unsplash.com/photo-1505693314120-0d443867891c?auto=format&fit=crop&q=80&w=1200"
              alt="Premium Mattress"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>

          {/* Floating Element */}
          <motion.div
            className="absolute -right-4 lg:-right-8 bottom-20 bg-white p-5 rounded-3xl shadow-2xl border border-gray-100 z-20 w-48"
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className="flex gap-1 text-yellow-400 mb-2">
              {[...Array(5)].map((_, i) => (
                <svg
                  key={i}
                  className="w-5 h-5"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <p className="text-sm font-bold text-gray-900">
              "The most comfortable sleep ever."
            </p>
          </motion.div>

          {/* Decorative shapes behind */}
          <div className="absolute top-10 right-10 w-32 h-32 bg-primary/10 rounded-full blur-xl z-0" />
          <div className="absolute bottom-10 left-10 w-40 h-40 bg-orange-100 rounded-full blur-xl z-0" />
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-[4] flex flex-col items-center gap-1.5 text-white/25"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      >
        <span className="text-[10px] font-bold tracking-widest uppercase">
          Scroll
        </span>
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </motion.div>
    </section>
  );
}

/* ─── Animated Card ─── */
export function FadeCard({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        duration: 0.6,
        delay,
        ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ─── Section Heading ─── */
export function SectionHeading({
  eyebrow,
  title,
  sub,
}: {
  eyebrow: string;
  title: string;
  sub?: string;
}) {
  return (
    <motion.div
      className="text-center mb-12"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{
        duration: 0.6,
        ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
      }}
    >
      <span className="text-xs font-black text-primary uppercase tracking-widest">
        {eyebrow}
      </span>
      <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-gray-900 tracking-tight mt-2">
        {title}
      </h2>
      {sub && (
        <p className="text-gray-500 mt-3 text-base md:text-lg font-medium max-w-xl mx-auto">
          {sub}
        </p>
      )}
    </motion.div>
  );
}

/* ─── Animated Counter ─── */
function AnimatedCounter({ from = 0, to, duration = 2, suffix = "" }: { from?: number, to: number, duration?: number, suffix?: string }) {
  const nodeRef = useRef<HTMLSpanElement>(null);
  const inView = useInView(nodeRef, { once: true, margin: "-50px" });

  useEffect(() => {
    if (inView) {
      const node = nodeRef.current;
      if (node) {
        const controls = animate(from, to, {
          duration,
          ease: "easeOut",
          onUpdate(value) {
            node.textContent = Math.round(value).toLocaleString() + suffix;
          }
        });
        return () => controls.stop();
      }
    }
  }, [from, to, duration, suffix, inView]);

  return <span ref={nodeRef}>{from}{suffix}</span>;
}

/* ─── Stats Strip ─── */
const stats = [
  { value: 5000, suffix: "+", label: "Happy Customers" },
  { value: 50, suffix: "+", label: "Premium Models" },
  { value: 1, suffix: " Day", label: "Delivery" },
  { value: 100, suffix: "%", label: "Genuine Kurl-on" },
];

export function StatsStrip() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-10">
      {stats.map((s, i) => (
        <motion.div
          key={s.label}
          className="text-center"
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{
            delay: i * 0.1,
            duration: 0.5,
            ease: [0.34, 1.56, 0.64, 1] as [number, number, number, number],
          }}
        >
          <div className="text-4xl md:text-5xl font-black text-primary mb-1">
            <AnimatedCounter to={s.value} suffix={s.suffix} />
          </div>
          <div className="text-sm md:text-base font-semibold text-gray-500">
            {s.label}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
