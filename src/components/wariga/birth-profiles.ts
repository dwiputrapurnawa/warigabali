"use client";

import { useSyncExternalStore } from "react";
import { civilDate, civilISO, todayInBali } from "./civil-date";

const profileKey = "wariga.otonan.profiles";
const birthKey = "wariga.birth.selected";
export type BirthProfile = { name: string; birth: string };

function validBirth(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value < "0001-01-01") return false;
  const date = civilDate(value);
  return Number.isFinite(date.getTime()) && civilISO(date) === value;
}

export function birthError(value: string, today = todayInBali()) {
  if (!validBirth(value)) return "invalid";
  if (value > today) return "future";
  return null;
}

export function birthErrorMessage(error: ReturnType<typeof birthError>, lang: "id" | "en") {
  if (error === "future") return lang === "id" ? "Tanggal lahir tidak boleh melewati hari ini (WITA)." : "Birth date cannot be after today in Bali.";
  if (error === "invalid") return lang === "id" ? "Masukkan tanggal lahir yang valid." : "Enter a valid birth date.";
}

function readProfiles() {
  try {
    return window.localStorage.getItem(profileKey);
  } catch {
    return null;
  }
}

function parseProfiles(raw: string | null): BirthProfile[] {
  try {
    const data: unknown = JSON.parse(raw ?? "[]");
    if (Array.isArray(data)) {
      return data.filter((item: unknown): item is BirthProfile =>
        item !== null && typeof item === "object" && "name" in item &&
        typeof item.name === "string" && Boolean(item.name.trim()) &&
        "birth" in item && validBirth(item.birth));
    }
  } catch {
    // Ignore malformed saved data.
  }
  return [];
}

function subscribeProfiles(refresh: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === profileKey || event.key === null) refresh();
  }
  window.addEventListener("storage", onStorage);
  window.addEventListener(profileKey, refresh);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(profileKey, refresh);
  };
}

export function useBirthProfiles() {
  return parseProfiles(useSyncExternalStore(subscribeProfiles, readProfiles, () => null));
}

export function getBirthProfiles() {
  return parseProfiles(readProfiles());
}

export function writeBirthProfiles(profiles: BirthProfile[]) {
  window.localStorage.setItem(profileKey, JSON.stringify(profiles));
  window.dispatchEvent(new Event(profileKey));
}

let temporaryBirth = "";

function readSelectedBirth() {
  let birth: string;
  try {
    birth = window.sessionStorage.getItem(birthKey) ?? "";
  } catch {
    birth = temporaryBirth;
  }
  return birthError(birth) ? "" : birth;
}

function subscribeBirth(refresh: () => void) {
  window.addEventListener(birthKey, refresh);
  return () => window.removeEventListener(birthKey, refresh);
}

export function useSelectedBirth() {
  return useSyncExternalStore(subscribeBirth, readSelectedBirth, () => "");
}

export function selectBirth(birth: string) {
  if (birthError(birth)) return;
  try {
    window.sessionStorage.setItem(birthKey, birth);
  } catch {
    temporaryBirth = birth;
  }
  window.dispatchEvent(new Event(birthKey));
}

function subscribeToday(refresh: () => void) {
  const timer = window.setInterval(refresh, 1000);
  window.addEventListener("focus", refresh);
  return () => {
    window.clearInterval(timer);
    window.removeEventListener("focus", refresh);
  };
}

export function useBaliToday() {
  return useSyncExternalStore(subscribeToday, todayInBali, () => "");
}
