// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { Button } from "@/components/ui/Button";
import { DatePicker } from "@/components/ui/DatePicker";
import { Drawer } from "@/components/ui/Modal";
import { Tab, TabList, TabPanel, Tabs } from "@/components/ui/Tabs";

afterEach(cleanup);

test("the drawer takes focus, closes with Escape, and restores focus to its trigger", async () => {
  render(
    <Drawer title="Detail Hari" closeLabel="Tutup" trigger={<Button>Detail hari</Button>}>
      <p>Ringkasan</p>
    </Drawer>,
  );
  const trigger = screen.getByRole("button", { name: "Detail hari" });
  trigger.focus();
  fireEvent.click(trigger);
  const dialog = screen.getByRole("dialog", { name: "Detail Hari" });
  const close = screen.getByRole("button", { name: "Tutup" });
  expect(dialog.contains(document.activeElement)).toBe(true);
  expect(document.activeElement).toBe(close);
  fireEvent.keyDown(close, { key: "Escape" });

  await waitFor(() => {
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });
});

test("arrow keys move focus and select the next tab", async () => {
  render(
    <Tabs defaultValue="summary">
      <TabList aria-label="Detail Hari">
        <Tab value="summary">Ringkasan</Tab>
        <Tab value="cycles">Wewaran</Tab>
      </TabList>
      <TabPanel value="summary">Detail</TabPanel>
      <TabPanel value="cycles">Siklus harian</TabPanel>
    </Tabs>,
  );
  const summary = screen.getByRole("tab", { name: "Ringkasan" });
  const cycles = screen.getByRole("tab", { name: "Wewaran" });
  summary.focus();
  fireEvent.keyDown(summary, { key: "ArrowRight" });
  await waitFor(() => {
    expect(document.activeElement).toBe(cycles);
    expect(cycles.getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tabpanel").textContent).toBe("Siklus harian");
  });
});

test("the date picker retains a native date input with a label and associated error", () => {
  render(<DatePicker label="Tanggal lahir" error="Pilih tanggal." max="2026-12-31" />);
  const date = screen.getByLabelText("Tanggal lahir");
  expect(date.getAttribute("type")).toBe("date");
  expect(date.getAttribute("max")).toBe("2026-12-31");
  expect(date.getAttribute("aria-invalid")).toBe("true");
  expect(date.getAttribute("aria-describedby")).toBe(screen.getByText("Pilih tanggal.").id);
});
