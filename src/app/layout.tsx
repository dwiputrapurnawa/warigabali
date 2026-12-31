import type { Metadata } from "next";
import type { ReactNode } from "react";
import { initializePreferences } from "@/components/layout/initialize-preferences";
import { Navbar, MobileNavigation } from "@/components/layout/Navbar";
import "./globals.css";

const title = "Wariga Bali";
const description = "Kalender Bali, Pawukon, hari raya Rainan, panduan Dewasa Ayu, dan kalkulator Otonan dalam WITA.";
const siteUrl = process.env.WARIGA_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: "%s | Wariga Bali" },
  description,
  openGraph: {
    type: "website",
    siteName: title,
    title,
    description,
    locale: "id_ID",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" data-theme="rahina" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: initializePreferences }} />
      </head>
      <body>
        <Navbar />
        <main id="main-content" className="shell-width shell-main" tabIndex={-1}>{children}</main>
        <footer className="shell-width shell-footer">Wariga Bali <span aria-hidden="true">·</span> WITA (UTC+8)</footer>
        <MobileNavigation />
      </body>
    </html>
  );
}


