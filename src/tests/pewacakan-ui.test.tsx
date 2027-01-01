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

test("updates Dauh across sunrise and exposes Kalpa and Melik references", () => {
  render(<PewacakanPage />);
  enterDate("Birth date", "2024-03-01");
  fireEvent.click(screen.getByRole("button", { name: "Calculate" }));
  const time = screen.getByLabelText(/Birth time/);
  fireEvent.change(time, { target: { value: "05:59" } });
  expect(screen.getByText(/previous day/).textContent).toContain("2024-02-29");
  fireEvent.change(time, { target: { value: "06:00" } });
  expect(screen.queryByText(/previous day/)).toBeNull();
  expect(screen.getByText(/Dauh 1 Rahina/)).toBeTruthy();
  fireEvent.click(screen.getByRole("tab", { name: "Character & Symbols" }));
  expect(screen.getByText("Pawatekan Wrhaspati Kalpa")).toBeTruthy();
  fireEvent.click(screen.getByRole("tab", { name: "Otonan & Bayuh" }));
  const details = screen.getByText(/16 Sarana/).closest("details");
  expect(details?.open).toBe(false);
  expect(details?.querySelectorAll("li")).toHaveLength(16);
  fireEvent.click(screen.getByRole("checkbox", { name: /Kelahiran Melik/ }));
  expect(screen.getByText(/Banten Paweweh Penglukatan Melik \(8/)).toBeTruthy();
});

test("renders the Wuku, Lintang, classical attributes, and cultural context for a birth date", () => {
  render(<PewacakanPage />);
  expect(screen.getByRole("heading", { name: "Pewacakan" })).toBeTruthy();
  expect(screen.getByRole("complementary", { name: "Cultural context" })).toBeTruthy();
  enterDate("Birth date", "2024-02-28");
  fireEvent.click(screen.getByRole("button", { name: "Calculate" }));
  expect(screen.getByRole("heading", { name: "Dungulan" })).toBeTruthy();
  expect(screen.getByRole("heading", { name: "Tiwa-tiwa" })).toBeTruthy();
  const attrs = within(screen.getByRole("region", { name: "Wariga attributes" }));
  for (const label of ["Pararasan", "Pancasuda", "Rakam", "Ekajalaresi", "Watek Alit", "Watek Madya", "Ingkel", "Pratiti"]) {
    expect(attrs.getByText(label)).toBeTruthy();
  }
});

test("renders live scores for a valid birth date", () => {
  render(<PewacakanPage />);
  enterDate("Birth date", "2024-02-28");
  fireEvent.click(screen.getByRole("button", { name: "Calculate" }));
  fireEvent.click(screen.getByRole("button", { name: "View full cycle" }));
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
  fireEvent.click(screen.getByRole("tab", { name: "Petemon" }));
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
  expect(screen.getByText(/Buda \(7\) \+ Kliwon \(8\)/i)).toBeTruthy();
  expect(screen.getByText(/Wraspati \(8\) \+ Umanis \(5\)/i)).toBeTruthy();
  expect(screen.getByText(/Tenung Tri Premana/)).toBeTruthy();
  expect(screen.getByText(/Siklus 5 Tahunan/)).toBeTruthy();
  expect(screen.getByText("15 + 13 = 28 Urip")).toBeTruthy();
  for (const name of ["Tenung Urip Bagi 4", "Tenung Urip Bagi 5", "Pengider-ider Pancawara Harmony"]) {
    expect(screen.getByRole("heading", { name })).toBeTruthy();
  }
  expect(screen.getByText("Pati")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Swap dates" }));
  expect(screen.getByLabelText<HTMLInputElement>("First person").value).toBe("2024-02-29");
  expect(screen.getByLabelText<HTMLInputElement>("Second person").value).toBe("2024-02-28");
  expect(screen.getByText("13 + 15 = 28 Urip")).toBeTruthy();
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
  fireEvent.click(screen.getByRole("button", { name: "Copy full summary" }));
  const summary = await screen.findByLabelText<HTMLTextAreaElement>("Pewacakan summary");
  expect(summary.value).toContain("Wuku Dungulan");
  for (const heading of ["Identitas Kelahiran", "Wuku & Lintang", "Atribut Klasik", "Skor Pal Sri Sedana usia aktif", "Catatan Tradisi Khusus"]) {
    expect(summary.value).toContain(heading);
  }
  expect(screen.getByText("Select the summary text to copy it.").getAttribute("role")).toBe("status");
});

test("switches five linked panels while keeping the profile header available", () => {
  const errors = vi.spyOn(console, "error");
  const warnings = vi.spyOn(console, "warn");
  render(<PewacakanPage />);
  enterDate("Birth date", "2024-06-22");
  fireEvent.click(screen.getByRole("button", { name: "Calculate" }));
  for (const [tabName, content] of [
    ["Overview", "Wayang"],
    ["Character & Symbols", "Wuku iconography · Wayang"],
    ["Fortune & Life", "Score legend"],
    ["Otonan & Bayuh", "Terdeteksi Kelahiran Wuku Wayang — Tradisi Sapuh Leger"],
    ["Petemon", "Compare two profiles"],
  ]) {
    const tab = screen.getByRole("tab", { name: tabName });
    fireEvent.click(tab);
    const panel = screen.getByRole("tabpanel", { name: tabName });
    expect(tab.getAttribute("aria-controls")).toBe(panel.id);
    expect(within(panel).getByRole("heading", { name: content })).toBeTruthy();
    expect(screen.getByLabelText<HTMLInputElement>("Birth date").value).toBe("2024-06-22");
  }
  expect(screen.getByLabelText<HTMLInputElement>("First person").value).toBe("2024-06-22");
  expect(errors).not.toHaveBeenCalled();
  expect(warnings).not.toHaveBeenCalled();
});

test.each([["2024-02-27", 7], ["2024-03-16", 18]] as const)("renders the full Urip cycle for %s", (birth, urip) => {
  const reading = calculatePewacakan(new Date(birth), new Date("2200-01-01"));
  render(<PalSriSedanaChart reading={reading} lang="en" />);
  expect(within(screen.getByRole("group", { name: "Scores by age bracket" })).getAllByRole("button")).toHaveLength(urip);
  expect(screen.getByRole("heading", { name: "Score legend" })).toBeTruthy();
  expect(screen.getByText("Cycle repeats")).toBeTruthy();
  expect(screen.queryByText(/Scores unavailable|Skor belum tersedia/)).toBeNull();
});

test("updates Bayuh context live and copies the active reading", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  const originalNavigator = window.navigator;
  const clipboard = vi.spyOn(window, "navigator", "get");
  clipboard.mockReturnValue(Object.assign(Object.create(originalNavigator), { clipboard: { writeText } }));
  render(<PewacakanPage />);
  enterDate("Birth date", "2023-12-17");
  fireEvent.click(screen.getByRole("button", { name: "Calculate" }));
  fireEvent.click(screen.getByRole("tab", { name: "Otonan & Bayuh" }));
  const panel = within(screen.getByRole("tabpanel", { name: "Otonan & Bayuh" }));
  expect(panel.getAllByRole("checkbox")).toHaveLength(5);
  const melik = panel.getByRole("checkbox", { name: /Kelahiran Melik/ });
  expect(panel.queryByText(/Melik \(8 Sarana/)).toBeNull();
  fireEvent.click(melik);
  fireEvent.click(panel.getByText(/Melik \(8 Sarana/));
  await act(async () => fireEvent.click(panel.getByRole("button", { name: /Salin Daftar Penebusan/ })));
  expect(writeText).toHaveBeenCalledWith(expect.stringMatching(/Penebusan Pancawara[\s\S]*Santun Krepa[\s\S]*Toya mumbul = \d+ mata air[\s\S]*Melik \(8 Sarana\)[\s\S]*Desa Kala Patra/));
  fireEvent.click(melik);
  expect(panel.getByText("Otonan Reguler")).toBeTruthy();
  expect(panel.queryByText("Byakala & Prayascita")).toBeNull();

  const matemu = panel.getByRole("checkbox", { name: /Otonan bertemu/ });
  fireEvent.click(matemu);
  expect(panel.getByText("Indikasi Bayuh Oton & Pengelukatan")).toBeTruthy();
  expect(panel.getByText(/Faktor Konteks: Otonan Bertemu/)).toBeTruthy();
  expect(panel.getByText("Byakala & Prayascita")).toBeTruthy();
  expect(panel.getAllByRole("link", { name: /View in Balinese Calendar/ })[0].getAttribute("href"))
    .toMatch(/^\/calendar\?date=\d{4}-\d{2}-\d{2}$/);

  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Copy full summary" })));
  expect(writeText).toHaveBeenCalledWith(expect.stringContaining("Indikasi Bayuh Oton & Pengelukatan"));
  expect(writeText).toHaveBeenCalledWith(expect.stringContaining("Faktor Konteks: Otonan Bertemu"));
  expect(writeText).toHaveBeenCalledWith(expect.stringContaining("Desa Kala Patra"));
  fireEvent.click(matemu);
  expect(panel.getByText("Otonan Reguler")).toBeTruthy();
  for (const name of [/Lahir saat gerhana/, /Kelahiran khusus keluarga/]) {
    const checkbox = panel.getByRole("checkbox", { name });
    fireEvent.click(checkbox);
    expect(panel.getByText("Indikasi Bayuh Oton & Pengelukatan")).toBeTruthy();
    expect(panel.getByText("Byakala & Prayascita")).toBeTruthy();
    fireEvent.click(checkbox);
    expect(panel.getByText("Otonan Reguler")).toBeTruthy();
  }
  fireEvent.click(matemu);
  const adult = panel.getByRole("checkbox", { name: /Belum pernah melaksanakan Bayuh Oton/ });
  fireEvent.click(adult);
  expect(within(panel.getByRole("status")).getByText(/usia dewasa/)).toBeTruthy();
  fireEvent.click(adult);
  expect(within(panel.getByRole("status")).queryByText(/usia dewasa/)).toBeNull();
});


test("Paweton narrows Wuku, supports profile reuse and adopts a candidate",()=>{
 const view=render(<PewacakanPage/>)
 fireEvent.click(screen.getAllByText(/Forgot the date|Lupa Tanggal/)[0])
 const wuku=screen.getAllByLabelText("Wuku",{selector:"select"})[0] as HTMLSelectElement
 expect(wuku.options.length).toBe(7)
 fireEvent.change(screen.getAllByLabelText("Saptawara",{selector:"select"})[0],{target:{value:"BUDA"}})
 fireEvent.click(screen.getByRole("button",{name:wuku.options[1].text}))
 fireEvent.change(screen.getByLabelText(/Paweton profile name|Nama profil Paweton/),{target:{value:"Ibu"}})
 fireEvent.click(screen.getByText(/Save Paweton|Simpan Paweton/))
 fireEvent.click(screen.getByText(/Find possible birth dates|Bantu Lacak/))
 fireEvent.click(screen.getAllByText(/Use this date|Pakai Tanggal Ini/)[0])
 expect(screen.queryByLabelText("Wuku",{selector:"select"})).toBeNull()
 view.unmount()
 render(<OtonanPage/>)
 fireEvent.click(screen.getByText(/Ibu —/))
 expect(screen.getAllByLabelText("Wuku",{selector:"select"})[0]).toHaveProperty("options.length",7)
})


test("Petemon computes pair methods and waits for both Wukus",()=>{
 render(<PewacakanPage/>)
 fireEvent.click(screen.getByRole("tab",{name:"Petemon"}))
 const panel=within(screen.getByRole("tabpanel",{name:"Petemon"}))
 for(const button of panel.getAllByText(/Forgot the date/))fireEvent.click(button)
 const submit=panel.getByRole("button",{name:"Calculate Petemon"})
 fireEvent.click(submit)
 expect(panel.getByText(/Tri Premana · Pilih/)).toBeTruthy()
 for(const w of panel.getAllByLabelText("Wuku",{selector:"select"})){
 fireEvent.change(w,{target:{value:(w as HTMLSelectElement).options[1].value}})
 }
 fireEvent.click(submit)
 expect(panel.getByText(/Tenung Tri Premana/)).toBeTruthy()
})
