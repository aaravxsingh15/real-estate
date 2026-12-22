import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { BRAND } from "@/lib/brand";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: `${BRAND.product} — Retail & commercial location advisory`,
  description: "Find the right location in Lucknow for your store, office or warehouse based on your budget, size and customers.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}>
        <header className="sticky top-0 z-20 border-b border-white/10 bg-navy text-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
            <Link href="/" className="flex items-center gap-2 font-bold">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-gold text-navy">📍</span>
              <span>{BRAND.product}</span>
            </Link>
            <nav className="flex items-center gap-4 text-sm">
              <Link href="/#recommend" className="hover:text-gold">Find a location</Link>
              <Link href="/toolkit" className="rounded-lg border border-white/30 px-3 py-1.5 hover:border-gold hover:text-gold">
                Consultant login
              </Link>
            </nav>
          </div>
        </header>
        <main className="min-h-[calc(100vh-120px)]">{children}</main>
        <footer className="border-t border-gray-200 bg-white py-6 text-center text-xs text-gray-500">
          © {new Date().getFullYear()} {BRAND.firm} · {BRAND.city}
          {BRAND.phone && <> · {BRAND.phone}</>}
          {BRAND.email && <> · {BRAND.email}</>}
        </footer>
      </body>
    </html>
  );
}
