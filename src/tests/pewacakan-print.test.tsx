// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import PewacakanPage from "@/app/pewacakan/page";
import { PewacakanPrintReport } from "@/components/wariga/PewacakanPrintReport";
import { civilDate } from "@/components/wariga/civil-date";
import { printPewacakan } from "@/components/wariga/print-pewacakan";
import { calculatePewacakanFromPaweton,calculatePewacakan } from "@/lib/wariga/pewacakan.engine";

const today = "2026-06-20";
const title = "Pewacakan | Wariga Bali";
const printLabel = "Print / Save as PDF";

beforeEach(() => {
  document.documentElement.lang = "en";
  document.title = title;
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => undefined });
});

afterEach(() => {
  cleanup();
  window.sessionStorage.clear();
  document.documentElement.lang = "";
  vi.unstubAllGlobals();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function chooseBirth() {
  fireEvent.change(screen.getByLabelText("Birth date"), { target: { value: "2024-06-21" } });
  fireEvent.click(screen.getByRole("button", { name: "Calculate" }));
}

function openPrint() {
  fireEvent.click(screen.getByRole("button", { name: printLabel }));
  return within(screen.getByRole("dialog", { name: printLabel }));
}

test("prints the compact report with an optional owner and restores the title after printing", async () => {
  const { container } = render(<PewacakanPage />);
  chooseBirth();
  const dialog = openPrint();
  const owner = dialog.getByLabelText<HTMLInputElement>("Profile owner name");
  expect(owner.value).toBe("");
  expect(dialog.getByRole<HTMLInputElement>("radio", { name: "Full (2 A4 pages)" }).checked).toBe(true);
  expect(dialog.getByRole<HTMLInputElement>("checkbox", { name: "Include Petemon analysis" }).disabled).toBe(true);

  fireEvent.change(owner, { target: { value: "  Made Élina  " } });
  fireEvent.click(dialog.getByRole("radio", { name: "Compact (1 A4 page)" }));
  const print = vi.spyOn(window, "print").mockImplementation(() => {
    const report = container.querySelector("[data-print-layout=compact]");
    expect(report?.querySelector(".print-report-owner")?.textContent).toBe("Made Élina");
    expect(report?.querySelector(".print-report-page-two")).toBeNull();
    expect(report?.textContent).toContain("Next Otonan");
    expect(document.title).toBe("Pewacakan-Made-Elina-Wayang");
  });
  fireEvent.click(dialog.getByRole("button", { name: printLabel }));
  await waitFor(() => expect(print).toHaveBeenCalledOnce());
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(document.title).toBe("Pewacakan-Made-Elina-Wayang");
  window.dispatchEvent(new Event("afterprint"));
  expect(document.title).toBe(title);
});

test("offers evaluated Petemon by default, permits opting out, and disables it after a date edit", async () => {
  const { container } = render(<PewacakanPage />);
  chooseBirth();
  fireEvent.click(screen.getByRole("tab", { name: "Petemon" }));
  const second = screen.getByLabelText("Second person");
  fireEvent.change(second, { target: { value: "2024-06-22" } });
  fireEvent.click(screen.getByRole("button", { name: "Calculate Petemon" }));
  fireEvent.click(screen.getByRole("tab", { name: "Overview" }));

  const print = vi.spyOn(window, "print").mockImplementation(() => window.dispatchEvent(new Event("afterprint")));
  let dialog = openPrint();
  const check = () => dialog.getByRole<HTMLInputElement>("checkbox", { name: "Include Petemon analysis" });
  expect(check().checked).toBe(true);
  expect(check().disabled).toBe(false);
  fireEvent.click(dialog.getByRole("radio", { name: "Compact (1 A4 page)" }));
  expect(check().disabled).toBe(true);
  fireEvent.click(dialog.getByRole("radio", { name: "Full (2 A4 pages)" }));
  expect(check().checked).toBe(true);
  fireEvent.click(dialog.getByRole("button", { name: printLabel }));
  await waitFor(() => expect(print).toHaveBeenCalledTimes(1));
  const report = () => container.querySelector(".pewacakan-print-report")?.textContent;
  expect(report()).toContain("Tri Premana");
  expect(report()).toContain("10–15 th");
  expect(report()).not.toContain("15–20 th");
  expect(report()).toContain("Ida Bagus Warsaka");
  expect(report()).toContain("Bagi 4");
  expect(report()).toContain("Bagi 5");

  dialog = openPrint();
  fireEvent.click(check());
  fireEvent.click(dialog.getByRole("button", { name: printLabel }));
  await waitFor(() => expect(print).toHaveBeenCalledTimes(2));
  expect(report()).not.toContain("Tri Premana");
  expect(report()).not.toContain("Bagi 4");

  fireEvent.click(screen.getByRole("tab", { name: "Petemon" }));
  fireEvent.change(second, { target: { value: "2024-06-23" } });
  dialog = openPrint();
  expect(check().disabled).toBe(true);
});

test.each([["2024-02-27", 7], ["2024-03-16", 18]] as const)("prints the %s full report with %i vector bars", (birth, count) => {
  const reading = calculatePewacakan(civilDate(birth), civilDate(today));
  const { container } = render(<PewacakanPrintReport reading={reading} today={today} lang="en"
    options={{ owner: "", mode: "full", includePetemon: false }} petemon={null} />);
  const report = container.querySelector(".pewacakan-print-report")!;
  expect(report.querySelectorAll(".print-pillars .print-card")).toHaveLength(8);
  expect(report.querySelectorAll("svg .print-score-bar")).toHaveLength(count);
  expect(report.querySelectorAll("[data-current-age]")).toHaveLength(1);
  expect(report.querySelectorAll(".print-wewaran tr")).toHaveLength(10);
  expect(report.querySelectorAll(".print-score-legend li")).toHaveLength(9);
  for (const text of ["Birth", "Ikonografi Wuku", "Palalintangan", "Base Elements", "Eight Classical Pillars",
    "Pal Sri Sedana", "Otonan & Bayuh Oton Indication", "Kanda Pat"]) {
    expect(report.textContent).toContain(text);
  }
});

test("prints the civil birth time and shifted Purnama on the correct pages", () => {
  const reading = calculatePewacakan(civilDate("2024-01-26"), civilDate(today), {}, "05:59");
  const options = { owner: "", mode: "full", includePetemon: false } as const;
  const { container } = render(<PewacakanPrintReport reading={reading} today={today} lang="id"
    options={options} petemon={null} />);
  const header = container.querySelector(".print-report-header")?.textContent;
  expect(header).toContain("05:59 WITA");
  expect(header).toContain("2024-01-25");
  const page = container.querySelector(".print-report-page-two")?.textContent;
  expect(page).toContain("Sesayut Kala Gra");
  expect(page).toContain(reading.bayuhOton.pancawaraPengelukatan.namaPuja);
});

test("prints Sapuh Leger and omits the second page and owner in compact mode", () => {
  const reading = calculatePewacakan(civilDate("2024-06-22"), civilDate(today), { isOtonMatemu: true, hasNeverDoneBayuhOton: true });
  const options = { owner: "", mode: "full", includePetemon: false } as const;
  const { container, rerender } = render(<PewacakanPrintReport reading={reading} today={today} lang="id"
    options={options} petemon={null} />);
  expect(reading.bayuhOton.level).toBe("SAPUH_LEGER");
  for (const text of ["Tumpek Wayang", "Oton Matemu", "Belum pernah melaksanakan Bayuh Oton", "Sesayut Kusuma Yuda", "Desa Kala Patra"]) {
    expect(container.querySelector(".print-report-page-two")?.textContent).toContain(text);
  }
  rerender(<PewacakanPrintReport reading={reading} today={today} lang="id"
    options={{ ...options, mode: "compact" }} petemon={null} />);
  expect(container.querySelector(".print-report-page-two")).toBeNull();
  expect(container.querySelector(".print-report-owner")).toBeNull();
  expect(container.textContent).toContain("Otonan berikutnya");
  expect(container.textContent).toContain(reading.bayuhOton.badgeLabel);
});

test("restores the birth-date filename after the fallback delay when afterprint is absent", () => {
  vi.useFakeTimers();
  vi.spyOn(window, "print").mockImplementation(() => {
    expect(document.title).toBe("Pewacakan-2024-06-21-Wayang");
  });
  printPewacakan("", "2024-06-21", "Wayang");
  vi.advanceTimersByTime(60_000);
  expect(document.title).toBe(title);
});

test("adds the Penebusan sheet only to opted-in full reports", () => {
  const reading = calculatePewacakan(civilDate("2024-06-22"), civilDate(today), { isKelahiranMelik: true });
  const report = (mode: "full" | "compact", includePenebusan = false) =>
    <PewacakanPrintReport reading={reading} today={today} lang="id" petemon={null}
      options={{ owner: "", mode, includePetemon: false, includePenebusan }} />;
  const { container, rerender } = render(report("full"));
  expect(container.textContent).not.toContain("Penebusan Pancawara");
  rerender(report("full", true));
  expect(container.textContent).toContain("Penebusan Pancawara");
  expect(container.textContent).toContain("Melik (8 Sarana)");
  rerender(report("compact", true));
  expect(container.textContent).not.toContain("Penebusan Pancawara");
});


test("partial Paweton report keeps missing calendar information explicit",()=>{
 const reading=calculatePewacakanFromPaweton({saptawara:"REDITE",pancawara:"UMANIS"})
 const {container}=render(<PewacakanPrintReport reading={reading} today="2026-02-01" lang="id" options={{owner:"",mode:"full",includePetemon:false}} petemon={null}/>)
 expect(container.textContent).toContain("Dasar Perhitungan: Paweton")
 expect(container.textContent).toContain("Butuh tgl. Masehi")
})
