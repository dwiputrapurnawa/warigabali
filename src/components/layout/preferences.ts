"use client";

import { useSyncExternalStore } from "react";

const preferenceEvent = "wariga:preferences";
type Preference = "theme" | "lang";
type Theme = "rahina" | "wengi";
type Language = "id" | "en";

function subscribe(callback: () => void) {
  window.addEventListener(preferenceEvent, callback);
  return () => window.removeEventListener(preferenceEvent, callback);
}

export function useTheme(): Theme {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.theme === "wengi" ? "wengi" : "rahina",
    () => "rahina",
  );
}

export function useLanguage(): Language {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.lang === "en" ? "en" : "id",
    () => "id",
  );
}

export function setPreference(key: "theme", value: Theme): void;
export function setPreference(key: "lang", value: Language): void;
export function setPreference(key: Preference, value: Theme | Language) {
  const root = document.documentElement;
  if (key === "theme") {
    root.dataset.theme = value;
  } else {
    root.lang = value;
  }
  try {
    localStorage.setItem(`wariga.${key}`, value);
  } catch {
    // The current page still reflects the selection when storage is unavailable.
  }
  window.dispatchEvent(new Event(preferenceEvent));
}


