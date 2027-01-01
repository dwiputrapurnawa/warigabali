// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import OtonanPage from "@/app/otonan/page";
import PewacakanPage from "@/app/pewacakan/page";
import { PalSriSedanaChart } from "@/components/wariga/PalSriSedanaChart";
import { calculatePewacakan } from "@/lib/wariga/pewacakan.engine";

beforeEach(() => {
  document.documentElement.lang = "en";
  const storage = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
  });
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-02-27T16:00:00Z"));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  sessionStorage.clear();
  document.documentElement.lang = "";
  vi.restoreAllMocks();
  vi.useRealTimers();
});

function enterDate(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

test("renders the Wuku, Lintang, classical attributes, and cultural context for a birth date", () => {
  render(<PewacakanPage />);
  expect(screen.getByRole("heading", { name: "Pewacakan" })).toBeTruthy();
  expect(screen.getByRole("complementary", { name: "Cultural context" })).toBeTruthy();
  enterDate("Birth date", "2024-02-28");
  fireEvent.click(screen.getByRole("button", { name: "Calculate" }));
  expect(screen.getByRole("heading", { name: "Dungulan" })).toBeTruthy();
  expect(screen.getByRole("heading", { name: "Tiwa-tiwa" })).toBeTruthy();
  const attrs = within(screen.getByRole("region", { name: "Wariga attributes" }));
  for (const label of ["Pararasan", "Pancasuda", "Rakam", "Ekajalaresi", "Pewatekan Alit", "Pewatekan Madya"]) {
    expect(attrs.getByText(label)).toBeTruthy();
  }
});

test("renders live scores for a valid birth date", () => {
  render(<PewacakanPage />);
  enterDate("Birth date", "2024-02-28");
  fireEvent.click(screen.getByRole("button", { name: "Calculate" }));
  expect(screen.queryByText(/Scores unavailable|Skor belum tersedia/)).toBeNull();
  const chart = screen.getByRole("group", { name: "Scores by age bracket" });
  expect(within(chart).getAllByRole("button")).toHaveLength(15);
  const active = within(chart).getByRole("button", { name: "Age 0–6 yr, score 2" });
  expect(active.getAttribute("aria-current")).toBe("true");
  expect(active.querySelector("rect")?.getAttribute("height")).toBe("20");
  expect(within(chart).getByRole("button", { name: "Age 7–12 yr, score 0" }).querySelector("circle")).toBeTruthy();
});

test("exposes verified scores on focus and tap and retains the current bracket marker", () => {
  const reading = calculatePewacakan(new Date("2024-02-28"), new Date());
  render(<PalSriSedanaChart reading={reading} lang="en" />);
  const active = screen.getByRole("button", { name: "Age 0–6 yr, score 2" });
  expect(screen.getByRole("status").textContent).toBe("Age 0–6 yr · Score 2/8 · Low");
  fireEvent.focus(screen.getByRole("button", { name: "Age 7–12 yr, score 0" }));
  expect(screen.getByRole("status").textContent).toBe("Age 7–12 yr · Score 0/8 · Very low");
  fireEvent.click(screen.getByRole("button", { name: "Age 25–30 yr, score 5" }));
  expect(screen.getByRole("status").textContent).toBe("Age 25–30 yr · Score 5/8 · Moderate");
  fireEvent.mouseEnter(active);
  expect(screen.getByRole("status").textContent).toBe("Age 0–6 yr · Score 2/8 · Low");
  expect(active.getAttribute("aria-current")).toBe("true");
});

test("validates both Petemon dates against WITA today and reveals each Urip contribution", () => {
  render(<PewacakanPage />);
  fireEvent.click(screen.getByRole("tab", { name: "Petemon (Compatibility)" }));
  const compare = screen.getByRole("button", { name: "Calculate Petemon" });
  fireEvent.click(compare);
  expect(screen.getAllByText("Enter a valid birth date.")).toHaveLength(2);
  enterDate("First person", "2024-02-28");
  enterDate("Second person", "2026-03-01");
  fireEvent.click(compare);
  expect(screen.getByText("Birth date cannot be after today in Bali.")).toBeTruthy();
  expect(screen.queryByRole("heading", { name: "Urip breakdown" })).toBeNull();
  enterDate("Second person", "2024-02-29");
  fireEvent.click(compare);
  expect(screen.getByRole("heading", { name: "Urip breakdown" })).toBeTruthy();
  expect(screen.getByText(/Buda \(7\) \+ Kliwon \(8\)/)).toBeTruthy();
  expect(screen.getByText(/Wraspati \(8\) \+ Umanis \(5\)/)).toBeTruthy();
  expect(screen.getByText("15 + 13 = 28 · Remainder after dividing by 4 = 0")).toBeTruthy();
  expect(screen.getByText("Pati")).toBeTruthy();
  enterDate("Second person", "");
  expect(screen.queryByRole("heading", { name: "Urip breakdown" })).toBeNull();
});

test("shares the selected birth both ways and observes saved Otonan changes across tabs", () => {
  const otonan = render(<OtonanPage />);
  enterDate("Birth date", "2024-02-28");
  fireEvent.click(screen.getByRole("button", { name: "Calculate" }));
  enterDate("Name", "Ayu");
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  expect(screen.getByRole("link", { name: "View Pewacakan" }).getAttribute("href")).toBe("/pewacakan");
  otonan.unmount();

  const pewacakan = render(<PewacakanPage />);
  expect(screen.getByLabelText<HTMLInputElement>("Birth date").value).toBe("2024-02-28");
  expect(screen.getByRole("heading", { name: "Dungulan" })).toBeTruthy();
  const profiles = screen.getByRole<HTMLSelectElement>("combobox", { name: "Saved Otonan profile" });
  expect(within(profiles).getByRole("option", { name: /Ayu/ })).toBeTruthy();
  act(() => {
    localStorage.setItem("wariga.otonan.profiles", JSON.stringify([{ name: "Made", birth: "2000-02-29" }]));
    window.dispatchEvent(new StorageEvent("storage", { key: "wariga.otonan.profiles" }));
  });
  const made = within(profiles).getByRole<HTMLOptionElement>("option", { name: /Made/ });
  fireEvent.change(profiles, { target: { value: made.value } });
  expect(screen.getByLabelText<HTMLInputElement>("Birth date").value).toBe("2000-02-29");
  expect(screen.getByRole("link", { name: "View Otonan schedule" }).getAttribute("href")).toBe("/otonan");
  pewacakan.unmount();

  render(<OtonanPage />);
  expect(screen.getByLabelText<HTMLInputElement>("Birth date").value).toBe("2000-02-29");
  expect(screen.getByRole("heading", { name: "Upcoming Otonan" })).toBeTruthy();
});

test("offers a manual summary when clipboard access fails", async () => {
  render(<PewacakanPage />);
  enterDate("Birth date", "2024-02-28");
  fireEvent.click(screen.getByRole("button", { name: "Calculate" }));
  fireEvent.click(screen.getByRole("button", { name: "Copy summary" }));
  const summary = await screen.findByLabelText<HTMLTextAreaElement>("Pewacakan summary");
  expect(summary.value).toContain("Wuku Dungulan");
  expect(screen.getByText("Select the summary text to copy it.").getAttribute("role")).toBe("status");
});
