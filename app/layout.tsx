import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import ChatWidgetWrapper from "./components/ChatWidgetWrapper";

const cormorant = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Savora Bistro | Premium Gastronomy & Culinary Art",
  description: "Experience artisanal culinary creations at Savora Bistro. Elegant dining, curated chef specials, gourmet burgers, and rich, vibrant flavors designed to delight your senses.",
  keywords: ["restaurant", "fine dining", "gourmet burgers", "chef specials", "Savora Bistro", "luxury dine"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${plusJakarta.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-[#fcfbf9] text-[#1c1917] font-sans selection:bg-[#fbeed9] selection:text-[#b45309]" suppressHydrationWarning>
        {children}
        <ChatWidgetWrapper />
      </body>
    </html>
  );
}
