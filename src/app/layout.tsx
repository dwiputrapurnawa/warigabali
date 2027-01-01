import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { initializePreferences } from "@/components/layout/initialize-preferences";
import { Navbar, MobileNavigation, SiteFooter } from "@/components/layout/Navbar";
import "./globals.css";

import {
  RAHINA, WENGI, SITE_AUTHOR, SITE_AUTHOR_URL, SITE_DESCRIPTION, SITE_NAME, SITE_URL,
} from "@/lib/app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: "%s | " + SITE_NAME },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: ["Kalender Bali", SITE_NAME, "Pawukon", "Tahun Saka", "Rainan", "Dewasa Ayu", "Otonan", "Pewacakan", "Pal Sri Sedana", "Petemon", "Bayuh Oton"],
  authors: [{ name: SITE_AUTHOR, url: SITE_AUTHOR_URL }],
  creator: SITE_AUTHOR,
  publisher: SITE_AUTHOR,
  appleWebApp: { capable: true, title: SITE_NAME },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: RAHINA },
    { media: "(prefers-color-scheme: dark)", color: WENGI },
  ],
};

const application = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: SITE_NAME,
  description: SITE_DESCRIPTION,
  url: SITE_URL,
  inLanguage: "id",
  applicationCategory: "ReferenceApplication",
  author: { "@type": "Person", name: SITE_AUTHOR, url: SITE_AUTHOR_URL },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" data-theme="rahina" suppressHydrationWarning>
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{
          __html: JSON.stringify(application).replace(/</g, "\\u003c"),
        }} />
        <script dangerouslySetInnerHTML={{ __html: initializePreferences }} />
      </head>
      <body>
        <Navbar />
        <main id="main-content" className="shell-width shell-main" tabIndex={-1}>{children}</main>
        <SiteFooter />
        <MobileNavigation />
      </body>
    </html>
  );
}


