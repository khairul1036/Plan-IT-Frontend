import type { Metadata, Viewport } from "next";
import { Mulish, Cormorant_Garamond } from "next/font/google";
import { AuthProvider } from "@/context/AuthContext";
import { SITE_URL } from "@/lib/config";
import "./globals.css";

const sans = Mulish({ variable: "--font-sans-family", subsets: ["latin", "latin-ext"] });
const serif = Cormorant_Garamond({ variable: "--font-serif-family", subsets: ["latin"], weight: ["400", "500", "600"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "PlanIT | Plan smarter. Travel calmer.", template: "%s | PlanIT" },
  description:
    "Discover new destinations, create optimized itineraries, and connect with local attractions through PlanIT, your ultimate travel planning platform.",
};

export const viewport: Viewport = { themeColor: "#f47856" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
