// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import OtonanPage from "@/app/otonan/page";
import PustakaPage from "@/app/pustaka/page";

beforeEach(() => {
  document.documentElement.lang = "en";
  const storage = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
  });
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2100-04-08T16:00:00Z"));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  document.documentElement.lang = "";
  vi.restoreAllMocks();
  vi.useRealTimers();
});

function calculate(date: string) {
  fireEvent.change(screen.getByLabelText("Birth date"), { target: { value: date } });
  fireEvent.click(screen.getByRole("button", { name: "Calculate" }));
}

test("opens the native calendar from the formatted date display and preserves keyboard editing", () => {
  render(<OtonanPage />);
  const input = screen.getByLabelText<HTMLInputElement>("Birth date");
  const showPicker = vi.fn();
  Object.defineProperty(input, "showPicker", { value: showPicker });

  fireEvent.click(screen.getByText("DD/MM/YYYY"));
  expect(showPicker).toHaveBeenCalledOnce();
  fireEvent.focus(input);
  expect(screen.getByText("DD/MM/YYYY")).toBeTruthy();

  fireEvent.keyDown(input, { key: "1" });
  expect(screen.queryByText("DD/MM/YYYY")).toBeNull();
  fireEvent.blur(input);
  expect(screen.getByText("DD/MM/YYYY")).toBeTruthy();
});

test("calculates a historical leap-day profile and five future dates from the WITA civil day", () => {
  const { container } = render(<OtonanPage />);
  const input = screen.getByLabelText<HTMLInputElement>("Birth date");
  expect(input.type).toBe("date");
  expect(screen.getByText("DD/MM/YYYY")).toBeTruthy();
  calculate("1896-02-29");
  expect(input.value).toBe("1896-02-29");
  expect(screen.getByText("29/02/1896").getAttribute("aria-hidden")).toBe("true");
  expect(screen.getByRole("heading", { name: /^Wuku / })).toBeTruthy();
  expect(screen.getByText(/^Urip \d+$/)).toBeTruthy();
  expect(screen.getByText("In 1 day")).toBeTruthy();
  expect(screen.getByText("dasawara")).toBeTruthy();
  expect(screen.getByText("Pancasuda")).toBeTruthy();
  expect(Array.from(container.querySelectorAll("ol time"), (time) => time.getAttribute("datetime")))
    .toEqual(["2100-04-10", "2100-11-06", "2101-06-04", "2101-12-31", "2102-07-29"]);
});

test("rejects impossible and future birth dates and shows the next five leap-day cycles", () => {
  vi.setSystemTime(new Date("2024-02-29T01:00:00Z"));
  const { container } = render(<OtonanPage />);
  calculate("2023-02-29");
  expect(screen.getByText("Enter a valid birth date.")).toBeTruthy();
  calculate("2024-03-01");
  expect(screen.getByText("Birth date cannot be after today in Bali.")).toBeTruthy();
  calculate("2024-02-29");
  expect(Array.from(container.querySelectorAll("ol time"), (time) => time.getAttribute("datetime")))
    .toEqual(["2024-09-26", "2025-04-24", "2025-11-20", "2026-06-18", "2027-01-14"]);
});

test("persists family profiles, restores them after remount, and removes individual entries", () => {
  const view = render(<OtonanPage />);
  calculate("1896-02-29");
  fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Ayu" } });
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  calculate("2000-02-29");
  fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Made" } });
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  view.unmount();

  render(<OtonanPage />);
  fireEvent.click(screen.getByRole("button", { name: "Ayu · 29/02/1896" }));
  expect(screen.getByLabelText<HTMLInputElement>("Birth date").value).toBe("1896-02-29");
  expect(screen.getByText("In 1 day")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Remove Ayu" }));
  expect(screen.queryByRole("button", { name: /Ayu/ })).toBeNull();
  expect(screen.getByRole("button", { name: "Made · 29/02/2000" })).toBeTruthy();
});

test("downloads individual and bundled all-day dates and offers a copy fallback", async () => {
  const files: { name: string; content: string }[] = [];
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
    files.push({ name: this.download, content: decodeURIComponent(this.href.split(",")[1]) });
  });
  render(<OtonanPage />);
  calculate("1896-02-29");
  fireEvent.click(screen.getByRole("button", { name: /Download .ics for .*10 April 2100/ }));
  fireEvent.click(screen.getByRole("button", { name: "Export all" }));
  expect(files[0].name).toBe("otonan-1896-02-29-2100-04-10.ics");
  expect(files[0].content.match(/BEGIN:VEVENT/g)).toHaveLength(1);
  expect(files[1].content.match(/BEGIN:VEVENT/g)).toHaveLength(5);
  expect(files[1].content).toContain("DTSTART;VALUE=DATE:21000410");
  expect(files[1].content.match(/TRIGGER:-P1D/g)).toHaveLength(5);

  fireEvent.click(screen.getByRole("button", { name: "Copy summary" }));
  await waitFor(() => expect(screen.getByLabelText<HTMLTextAreaElement>("Pawukon summary").value).toContain("10 April 2100"));
});

test("searches the glossary within the selected category", () => {
  render(<PustakaPage />);
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "Pawukon" } });
  expect(screen.getByRole("heading", { name: "Pawukon" })).toBeTruthy();
  fireEvent.click(screen.getByRole("tab", { name: "Sasih" }));
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "no-such-term" } });
  expect(screen.getByRole("status").textContent).toBe("No matching terms.");
});
