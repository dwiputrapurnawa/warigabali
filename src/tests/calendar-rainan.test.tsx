// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { CalendarGrid } from "@/components/wariga/CalendarGrid";
import { RainanExplorer } from "@/components/wariga/RainanExplorer";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  document.documentElement.lang = "";
});

test("calendar browses across years, jumps to a chosen month, and uses WITA for Today", async () => {
  vi.setSystemTime(new Date("2026-03-18T16:10:00Z"));
  render(<CalendarGrid initialToday="2026-03-19" initialDate="2024-12-31" />);

  fireEvent.click(screen.getByRole("button", { name: "Bulan berikutnya" }));
  const january = await screen.findByRole("button", { name: "Januari 2025" });
  fireEvent.click(january);
  fireEvent.change(screen.getByLabelText("Bulan"), { target: { value: "1" } });
  fireEvent.change(screen.getByLabelText("Tahun"), { target: { value: "2024" } });
  fireEvent.click(screen.getByRole("button", { name: "Tampilkan" }));

  const leapMonth = await screen.findByRole("group", { name: "Februari 2024" });
  expect(within(leapMonth).getByRole("button", { name: /29 Februari 2024/ })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: /Ke hari ini/ }));
  const march = await screen.findByRole("group", { name: "Maret 2026" });
  const nyepi = within(march).getByRole("button", { name: /19 Maret 2026.*Nyepi/ });
  expect(nyepi.getAttribute("aria-current")).toBe("date");
  expect(nyepi.getAttribute("aria-pressed")).toBe("true");
});

test("selecting Galungan opens the inspector, exposes ten cycles, and restores focus on Escape", async () => {
  render(<CalendarGrid initialToday="2024-02-24" />);
  const day = screen.getByRole("button", { name: /28 Kliwon.*28 Februari 2024.*Dungulan.*Galungan/ });
  fireEvent.click(day);

  const dialog = screen.getByRole("dialog", { name: "Detail Hari" });
  expect(within(dialog).getByText("28 Februari 2024")).toBeTruthy();
  expect(within(dialog).getByText("Ingkel")).toBeTruthy();
  expect(within(dialog).getByText("Urip / Neptu")).toBeTruthy();
  expect(within(dialog).getByText(/kemenangan dharma/)).toBeTruthy();

  fireEvent.click(within(dialog).getByRole("button", { name: "Lihat semua wewaran" }));
  const panel = within(dialog).getByRole("tabpanel", { name: "Wewaran" });
  for (const cycle of ["ekawara", "dwiwara", "triwara", "caturwara", "pancawara", "sadwara", "saptawara", "astawara", "sangawara", "dasawara"]) {
    expect(within(panel).getByText(cycle)).toBeTruthy();
  }
  fireEvent.keyDown(document.activeElement ?? dialog, { key: "Escape" });
  await waitFor(() => {
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(day);
    expect(day.getAttribute("aria-pressed")).toBe("true");
  });
});

test("Rainan filters individual occurrences, shows WITA countdowns, and links the selected result", () => {
  render(<RainanExplorer initialToday="2024-02-24" />);
  const categories = screen.getByRole("group", { name: "Kategori Rainan" });
  const results = screen.getByRole("list", { name: "Daftar Rainan" });

  fireEvent.click(within(categories).getByRole("button", { name: "Hari raya" }));
  expect(within(results).getAllByRole("button")).toHaveLength(1);
  expect(within(results).getByRole("button", { name: /Galungan.*4 hari lagi/ })).toBeTruthy();
  expect(screen.getByRole("link", { name: "Buka di kalender" }).getAttribute("href")).toBe("/calendar?date=2024-02-28");

  for (const category of ["Purnama", "Tilem", "Kajeng Kliwon"]) {
    fireEvent.click(within(categories).getByRole("button", { name: category }));
    expect(within(results).getAllByRole("button").every((row) => row.textContent?.includes(category))).toBe(true);
    expect(within(results).queryByText("Galungan")).toBeNull();
  }
});

test("Rainan can browse a whole year and select a different event", async () => {
  render(<RainanExplorer initialToday="2024-02-24" />);
  fireEvent.click(screen.getByRole("button", { name: "Februari 2024" }));
  fireEvent.change(screen.getByLabelText("Bulan"), { target: { value: "all" } });
  fireEvent.click(screen.getByRole("button", { name: "Tampilkan" }));
  await screen.findByRole("button", { name: "2024" });

  const categories = screen.getByRole("group", { name: "Kategori Rainan" });
  fireEvent.click(within(categories).getByRole("button", { name: "Tumpek" }));
  const results = screen.getByRole("list", { name: "Daftar Rainan" });
  expect(within(results).getAllByRole("button").length).toBeGreaterThan(5);
  fireEvent.click(within(results).getAllByRole("button", { name: /Tumpek Wayang/ })[0]);
  const preview = screen.getByRole("region", { name: "Rainan terpilih" });
  expect(within(preview).getByRole("heading", { name: "Tumpek Wayang" })).toBeTruthy();
});
