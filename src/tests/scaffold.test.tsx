// @vitest-environment jsdom

import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import Home from "@/app/page";
import { TodayDashboard } from "@/components/wariga/TodayDashboard";

vi.mock("next/server", () => ({ connection: vi.fn(async () => {}) }));

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

test("the home route renders the WITA date, Rainan, and ten Wewaran", async () => {
  vi.setSystemTime(new Date("2024-02-27T16:05:00Z"));
  render(await Home());

  expect(screen.getByRole("heading", { level: 1, name: /Wariga Hari Ini/ })).toBeTruthy();
  expect(screen.getByText(/28 Februari 2024/i).getAttribute("datetime")).toBe("2024-02-28");
  const hero = screen.getByRole("region", { name: "Wuku Dungulan" });
  expect(within(hero).getByText("Buda Kliwon")).toBeTruthy();
  expect(within(hero).getByText("Galungan")).toBeTruthy();
  const cycles = screen.getByRole("region", { name: "Wewaran" });
  expect(within(cycles).getAllByRole("term")).toHaveLength(10);
  expect(within(cycles).getByText("Urip 15", { selector: ".dashboard-total-urip" })).toBeTruthy();
});

test("shows a countdown to the next major Rainan on an ordinary day", () => {
  render(<TodayDashboard initialToday="2024-02-20" />);
  expect(screen.getByText("Galungan · 8 hari lagi")).toBeTruthy();
});

test("shows the lunar observance and both Dewasa statuses when they apply", () => {
  render(<TodayDashboard initialToday="2024-09-17" />);
  expect(screen.getByText("Penanggal 15 · Purnama")).toBeTruthy();
  const guidance = screen.getByRole("region", { name: "Ala Ayuning Dewasa" });
  expect(within(guidance).getByText(/^Ayu · \d+$/)).toBeTruthy();
  expect(within(guidance).getByText(/^Ala · \d+$/)).toBeTruthy();
});
