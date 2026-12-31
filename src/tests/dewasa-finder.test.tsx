// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import CalendarPage from "@/app/calendar/page";
import { DewasaFinder } from "@/components/wariga/DewasaFinder";

afterEach(() => {
  cleanup();
  document.documentElement.lang = "";
});

test("opens a WITA-based 30-day range and filters categories with named, explained date matches", async () => {
  document.documentElement.lang = "en";
  render(<DewasaFinder initialToday="2024-02-24" />);
  expect(screen.getByRole("status").textContent).toContain("24 Feb 2024 – 24 Mar 2024");
  const filter = screen.getByRole("button", { name: "Business / Travel" });
  fireEvent.click(filter);
  expect(filter.getAttribute("aria-pressed")).toBe("true");
  const cards = screen.getAllByRole("article");
  const kalaMangap = cards.find((card) => card.textContent?.includes("Kala Mangap"));
  expect(kalaMangap).toBeDefined();
  if (!kalaMangap) throw new Error("Expected Kala Mangap in this range");
  const card = within(kalaMangap);
  expect(card.getByText("Redite · Umanis")).toBeTruthy();
  expect(card.getByText("Tradition advises postponing purchases.")).toBeTruthy();
  const href = card.getByRole("link", { name: /Open in calendar/ }).getAttribute("href");
  const selectedDate = new URL(href ?? "", "https://wariga.example").searchParams.get("date");
  expect(selectedDate).toMatch(/^2024-/);
  cleanup();

  render(await CalendarPage({ searchParams: Promise.resolve({ date: selectedDate ?? undefined }) }));
  expect(screen.getByRole("button", { pressed: true, name: /Umanis/ })).toBeTruthy();
});

test("validates drafts, preserves the applied results on error, and shows an empty search", () => {
  render(<DewasaFinder initialToday="2024-02-24" />);
  fireEvent.click(screen.getByRole("button", { name: "Rsi Yadnya" }));
  const previous = screen.getByRole("status").textContent;
  fireEvent.click(screen.getByRole("button", { name: "Ubah tanggal" }));
  const start = screen.getByLabelText("Tanggal awal");
  const end = screen.getByLabelText("Tanggal akhir");
  expect(start.getAttribute("type")).toBe("date");
  expect(end.getAttribute("type")).toBe("date");
  const openStart = vi.fn();
  const openEnd = vi.fn();
  Object.defineProperty(start, "showPicker", { value: openStart });
  Object.defineProperty(end, "showPicker", { value: openEnd });
  fireEvent.click(screen.getByText("24/02/2024"));
  fireEvent.click(screen.getByText("24/03/2024"));
  expect(openStart).toHaveBeenCalledOnce();
  expect(openEnd).toHaveBeenCalledOnce();
  fireEvent.change(start, { target: { value: "2024-03-30" } });
  expect(screen.getByText("30/03/2024")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Cari" }));
  expect(screen.getByRole("alert").textContent).toContain("Tanggal akhir");
  expect(screen.getByRole("status").textContent).toBe(previous);
  fireEvent.change(start, { target: { value: "2024-02-29" } });
  fireEvent.change(end, { target: { value: "2024-02-29" } });
  fireEvent.click(screen.getByRole("button", { name: "Cari" }));
  expect(screen.queryByRole("alert")).toBeNull();
  expect(screen.getByText("Tidak ada aturan yang cocok dalam rentang ini.")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "30 hari ke depan" }));
  expect(screen.getByRole("status").textContent).toBe(previous);
});
