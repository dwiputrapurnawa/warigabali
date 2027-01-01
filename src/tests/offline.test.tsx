// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { OfflineControls } from "@/components/layout/Offline";
import { exportProfiles, importProfiles } from "@/components/wariga/profile-backup";

beforeEach(() => {
  const data = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
    clear: () => data.clear(),
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test("offline status opens from the printable-safe pill and reconnects", () => {
  render(<OfflineControls />);
  fireEvent(window, new Event("offline"));
  expect(screen.getByText("Status Offline")).toBeTruthy();
  const pill = screen.getByText(/Mode Offline/);
  expect(pill.classList.contains("print:hidden")).toBe(true);
  fireEvent.click(pill);
  expect(screen.getByRole("dialog").classList.contains("print:hidden")).toBe(true);
  fireEvent.keyDown(document, { key: "Escape" });
  expect(screen.queryByRole("dialog")).toBeNull();
  fireEvent(window, new Event("online"));
  expect(screen.getByText("Status Online")).toBeTruthy();
  expect(screen.getByText("Kembali online").classList.contains("print:hidden")).toBe(true);
});

test("native install event is prompted once on request", () => {
  render(<OfflineControls />);
  const prompt = vi.fn().mockResolvedValue(undefined);
  fireEvent(window, Object.assign(new Event("beforeinstallprompt"), { prompt }));
  const button = screen.getByText("Pasang Aplikasi");
  expect(button.classList.contains("print:hidden")).toBe(true);
  fireEvent.click(button);
  expect(prompt).toHaveBeenCalledOnce();
  expect(screen.queryByText("Pasang Aplikasi")).toBeNull();
});

test("Safari guide opens on request and hides in standalone", async () => {
  vi.spyOn(navigator, "userAgent", "get").mockReturnValue("iPhone Version/18 Safari");
  const view = render(<OfflineControls />);
  fireEvent.click(await screen.findByText("Pasang Aplikasi"));
  expect(screen.getByText(/Add to Home Screen/)).toBeTruthy();
  view.unmount();
  Object.defineProperty(navigator, "standalone", { configurable: true, value: true });
  try {
    render(<OfflineControls />);
    await screen.findByText("Status Online");
    expect(screen.queryByText("Pasang Aplikasi")).toBeNull();
  } finally {
    Reflect.deleteProperty(navigator, "standalone");
  }
});

test("backup merges unique profiles and rejects the whole invalid file", () => {
  const first = { name: "Made", birth: "2000-02-29" };
  const second = { name: "Ayu", birth: "2001-03-01" };
  importProfiles(JSON.stringify([first]));
  const backup = exportProfiles();
  localStorage.clear();
  importProfiles(backup);
  importProfiles(JSON.stringify([first, second]));
  expect(JSON.parse(exportProfiles())).toEqual([first, second]);
  for (const bad of ["{", "{}", "null", '[{"name":"A","birth":"2023-02-29"}]',
    JSON.stringify([{ name: "Extra", birth: first.birth }, { ...first, extra: true }])]) {
    expect(() => importProfiles(bad)).toThrow();
    expect(JSON.parse(exportProfiles())).toEqual([first, second]);
  }
});

test("announces cache readiness only once and checks for updates", async () => {
  const registration = Object.assign(new EventTarget(), { update: vi.fn().mockResolvedValue(undefined) });
  const service = Object.assign(new EventTarget(), {
    register: vi.fn().mockResolvedValue(registration),
    ready: Promise.resolve(registration),
  });
  Object.defineProperty(navigator, "serviceWorker", { configurable: true, value: service });
  try {
    const first = render(<OfflineControls />);
    expect(await screen.findByText(/siap diakses tanpa internet/)).toBeTruthy();
    first.unmount();
    render(<OfflineControls />);
    fireEvent.click(screen.getByText("Status Online"));
    await screen.findByText(/Siap offline/);
    expect(screen.queryByText(/siap diakses tanpa internet/)).toBeNull();
    fireEvent.click(screen.getByText("Cek Pembaruan"));
    expect(await screen.findByText("Versi sudah terbaru")).toBeTruthy();
    expect(registration.update).toHaveBeenCalledOnce();
  } finally {
    Reflect.deleteProperty(navigator, "serviceWorker");
  }
});

test("restores online status after resuming without an online event", async () => {
  const connection = vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
  render(<OfflineControls />);
  fireEvent.click(await screen.findByText("Status Offline"));
  connection.mockReturnValue(true);
  fireEvent(window, new Event("pageshow"));
  expect(screen.getByText(/^Online/)).toBeTruthy();
  expect(screen.queryByText(/Mode Offline/)).toBeNull();
  expect(screen.getByText("Kembali online")).toBeTruthy();
});

test("retries while offline even when the phone never reports online", async () => {
  vi.useFakeTimers();
  const fetchMock = vi.fn().mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValue(new Response(null, { headers: { "Content-Type": "image/svg+xml" } }));
  vi.stubGlobal("fetch", fetchMock);
  try {
    render(<OfflineControls />);
    await vi.advanceTimersByTimeAsync(0);
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    fireEvent(window, new Event("offline"));
    await act(async () => { await vi.advanceTimersByTimeAsync(5000); });
    expect(screen.getByText("Status Offline")).toBeTruthy();
    await act(async () => { await vi.advanceTimersByTimeAsync(5000); });
    expect(screen.getByText("Kembali online")).toBeTruthy();
    fireEvent(window, new Event("focus"));
    expect(screen.getByText("Status Online")).toBeTruthy();
    await vi.advanceTimersByTimeAsync(10000);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  } finally {
    vi.useRealTimers();
  }
});
