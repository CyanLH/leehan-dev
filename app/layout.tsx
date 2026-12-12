import { RidgeFonts } from "@/components/ridge/fonts";
import type { Metadata } from "next";
import { siteUrl } from "@/data/site";
import "./globals.css";
import "./portfolio.css";

export const metadata: Metadata = { metadataBase: new URL(siteUrl) };
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko" data-scroll-behavior="smooth">
      <body>
        <div className="portfolio">
          <RidgeFonts />
          <a href="#main" className="sp-skip">
            본문으로 이동
          </a>
          {children}
        </div>
      </body>
    </html>
  );
}
