import type { Metadata, Viewport } from "next";
import { Inter_Tight } from "next/font/google";
import { InlineScript } from "@/components/InlineScript";
import { SITE } from "@/content";
import "./globals.css";

const sans = Inter_Tight({ variable: "--font-sans", subsets: ["latin"] });
const title = "Longnoon: sundials for one place";
const description = "Longnoon makes sundials for gardens, walls and squares. Each one is calculated, cut and set for a single place.";

export const metadata: Metadata = { metadataBase: new URL(SITE), title, description, openGraph: { type: "website", siteName: "Longnoon", title, description }, twitter: { card: "summary_large_image", title, description } };
export const viewport: Viewport = { themeColor: "#f0f0f0", viewportFit: "cover" };

// The page is complete without motion. This turns the pinned, animated version on unless the visitor asks for less.
const setMode = `if(!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.mode="motion"`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-mode="still" suppressHydrationWarning className={sans.variable}>
      <body>
        <InlineScript html={setMode} />
        {children}
      </body>
    </html>
  );
}
