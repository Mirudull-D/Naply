import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { AuthProvider } from "@/components/AuthProvider";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-playfair",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://palanibedhouse.in"),
  title: {
    default: "Palani Bed House | Kurlon Mattress Dealers in Chennai",
    template: "%s | Palani Bed House",
  },
  description:
    "Authorised Kurl-on Home wholesaler in Chennai. Premium mattresses at wholesale prices with immediate delivery. Best mattress shop in Chennai for home delivery.",
  keywords: [
    "Kurlon mattress dealers in Chennai",
    "Kurlon wholesale dealer Chennai",
    "Mattress dealers in Velachery",
    "Mattress dealers in Madipakkam",
    "Mattress dealers in T Nagar",
    "Kurlon showroom near me",
    "Best mattress shop in Chennai for home delivery",
  ],
  openGraph: {
    title: "Palani Bed House | Kurlon Mattress Dealers in Chennai",
    description: "Authorised Kurl-on Home wholesaler in Chennai. Premium mattresses at wholesale prices with immediate delivery.",
    url: "https://palanibedhouse.in",
    siteName: "Palani Bed House",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Palani Bed House | Kurl-on Home Wholesaler",
    description: "Authorised Kurl-on Home wholesaler in Chennai. Premium mattresses at wholesale prices.",
  },
  alternates: {
    canonical: "https://palanibedhouse.in",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": ["Organization", "LocalBusiness"],
              "name": "Palani Bed House",
              "url": "https://palanibedhouse.in",
              "logo": "https://palanibedhouse.in/logo.jpeg",
              "description": "Authorised Kurl-on Home wholesaler in Chennai offering premium mattresses at wholesale prices with immediate delivery.",
              "address": {
                "@type": "PostalAddress",
                "addressLocality": "Chennai",
                "addressRegion": "Tamil Nadu",
                "addressCountry": "IN"
              }
            })
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              "name": "Palani Bed House",
              "url": "https://palanibedhouse.in",
              "potentialAction": {
                "@type": "SearchAction",
                "target": "https://palanibedhouse.in/products?q={search_term_string}",
                "query-input": "required name=search_term_string"
              }
            })
          }}
        />
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <Header />
              <main className="flex-1">{children}</main>
              <Footer />
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
