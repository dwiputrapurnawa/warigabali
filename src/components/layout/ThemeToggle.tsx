"use client";

import { Moon, Sun } from "lucide-react";
import { setPreference, useLanguage, useTheme } from "./preferences";

export function ThemeMark() {
  return (
    <>
      <Sun className="rahina-only" aria-hidden="true" />
      <Moon className="wengi-only" aria-hidden="true" />
    </>
  );
}

export function ThemeToggle() {
  const theme = useTheme();
  const language = useLanguage();
  return (
    <button
      type="button"
      className="shell-control theme-toggle"
      aria-label={language === "id" ? "Rahina / Wengi · Mode gelap" : "Rahina / Wengi · Dark mode"}
      aria-pressed={theme === "wengi"}
      onClick={() => setPreference("theme", theme === "wengi" ? "rahina" : "wengi")}
    >
      <span className="theme-indicator">
        <ThemeMark />
        <span className="rahina-only">Rahina</span>
        <span className="wengi-only">Wengi</span>
      </span>
    </button>
  );
}
