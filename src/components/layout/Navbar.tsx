"use client";
import { OfflineControls } from "./Offline";


import { Bell, BookOpen, Cake, CalendarDays, Compass, Sparkles } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LangToggle } from "./LangToggle";
import { ThemeMark, ThemeToggle } from "./ThemeToggle";
import { SITE_AUTHOR, SITE_AUTHOR_URL } from "@/lib/app";
import { useBaliToday } from "../wariga/birth-profiles";
import { useLanguage } from "./preferences";

const links = [
  { href: "/calendar", id: "Kalender", en: "Calendar", icon: CalendarDays },
  { href: "/rainan", id: "Rainan", en: "Rainan", icon: Bell },
  { href: "/dewasa-ayu", id: "Dewasa", en: "Dewasa", icon: Sparkles },
  { href: "/otonan", id: "Otonan", en: "Otonan", icon: Cake },
  { href: "/pewacakan", id: "Pewacakan", en: "Pewacakan", icon: Compass },
  { href: "/pustaka", id: "Pustaka", en: "Pustaka", icon: BookOpen },
];

export function Navbar() {
  const pathname = usePathname();
  const current = (href: string) => pathname === href ? "page" : undefined;
  return (
    <>
      <a className="skip-link" href="#main-content">
        <span className="id-only">Lewati ke konten</span>
        <span className="en-only">Skip to content</span>
      </a>
      <header className="shell-header">
        <div className="shell-width header-inner">
          <Link href="/" className="brand" aria-current={current("/")}>
            <span className="brand-mark"><ThemeMark /></span>
            Wariga Bali
          </Link>
          <NavigationLinks />
          <div className="preferences">
            <LangToggle />
            <ThemeToggle />
            <Link href="/pustaka" className="shell-control mobile-pustaka" aria-label="Pustaka" aria-current={current("/pustaka")}>
              <BookOpen size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}

function NavigationLinks({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();
  const language = useLanguage();
  return (
    <nav className={mobile ? "shell-nav mobile-navigation" : "shell-nav"} aria-label={language === "id" ? "Navigasi utama" : "Primary navigation"}>
      {(mobile ? links.slice(0, -1) : links).map(({ href, icon: Icon, ...label }) => (
        <Link key={href} href={href} prefetch={false} aria-current={pathname === href ? "page" : undefined}>
          <Icon size={16} aria-hidden="true" />
          <span className="id-only">{label.id}</span><span className="en-only">{label.en}</span>
        </Link>
      ))}
    </nav>
  );
}

export function SiteFooter() {
  const today = useBaliToday();
  const language = useLanguage();
  return (
    <>

      <footer className="shell-width shell-footer print:hidden">
        <span>© {today.slice(0, 4)} Wariga Bali · {language === "id" ? "Dibuat oleh" : "Created by"} <a href={SITE_AUTHOR_URL}>{SITE_AUTHOR}</a></span>
        <OfflineControls />
      </footer>
    </>
  );
}

export function MobileNavigation() {
  return <NavigationLinks mobile />;
}
