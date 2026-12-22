import type { Metadata } from "next";
import { Instrument_Sans, JetBrains_Mono, Noto_Sans_Devanagari } from "next/font/google";
import "./globals.css";
import { BRAND } from "@/lib/brand";
import SiteNav from "@/components/SiteNav";

const instrument = Instrument_Sans({ variable: "--font-instrument", subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"], weight: ["400", "500"] });
const devanagari = Noto_Sans_Devanagari({ variable: "--font-devanagari", subsets: ["devanagari"], weight: ["500", "600"] });

export const metadata: Metadata = {
  title: `${BRAND.product} · Retail & commercial location advisory in Lucknow`,
  description: "Find the right location in Lucknow for your store, office or warehouse based on your budget, size and customers.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${instrument.variable} ${jetbrains.variable} ${devanagari.variable} font-sans antialiased`}>
        <SiteNav />
        <main className="min-h-[calc(100vh-52px)]">{children}</main>
      </body>
    </html>
  );
}
