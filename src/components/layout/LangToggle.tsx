"use client";

import { setPreference, useLanguage } from "./preferences";

export function LangToggle() {
  const language = useLanguage();
  return (
    <button
      type="button"
      className="shell-control language-toggle"
      aria-label={language === "id" ? "ID / EN · Ganti bahasa ke Inggris" : "EN / ID · Switch language to Indonesian"}
      onClick={() => setPreference("lang", language === "id" ? "en" : "id")}
    >
      <span className="id-only">ID</span><span className="en-only">EN</span>
      <span aria-hidden="true"> / </span>
      <span className="id-only">EN</span><span className="en-only">ID</span>
    </button>
  );
}
