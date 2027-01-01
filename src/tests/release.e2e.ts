import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

const routes = ["/", "/calendar?date=2024-02-28", "/rainan", "/dewasa-ayu", "/otonan", "/pustaka"];
const viewports = [
  { width: 375, height: 812 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
];

function browserProblems(page: Page) {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") problems.push(message.text());
  });
  return problems;
}

async function accessibilityProblems(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags([
    "wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa",
  ]).analyze();
  return violations.map(({ id, nodes }) => ({
    id,
    targets: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
  }));
}

for (const viewport of viewports) {
  for (const route of routes) {
    test(`${viewport.width}px ${route} · Rahina/ID and Wengi/EN`, async ({ page }, testInfo) => {
      const problems = browserProblems(page);
      await page.setViewportSize(viewport);
      expect((await page.goto(route))?.status()).toBe(200);
      const skipLink = page.getByRole("link", { name: "Lewati ke konten" });
      await expect(skipLink).toHaveCSS("clip-path", "inset(50%)");
      await page.keyboard.press("Tab");
      await expect(skipLink).toBeFocused();
      await expect(skipLink).toHaveCSS("clip-path", "none");
      await page.keyboard.press("Enter");
      await expect(page.getByRole("main")).toBeFocused();

      for (const [theme, lang] of [["rahina", "id"], ["wengi", "en"]] as const) {
        if (lang === "en") {
          await page.getByRole("button", { name: /Mode gelap/ }).click();
          await page.getByRole("button", { name: /Ganti bahasa ke Inggris/ }).click();
          await page.reload();
          await expect(page.getByRole("button", { name: /Dark mode/ })).toHaveAttribute("aria-pressed", "true");
        }
        await expect(page.locator("html")).toHaveAttribute("lang", lang);
        await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        await page.evaluate(async () => {
          await document.fonts.ready;
          if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
          window.scrollTo(0, 0);
        });
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
        const nav = page.getByRole("navigation", { name: lang === "id" ? "Navigasi utama" : "Primary navigation" });
        const links = nav.getByRole("link");
        await expect(links).toHaveCount(viewport.width < 768 ? 5 : 6);
        expect(await links.evaluateAll((items) => items.every((item) => {
          const bounds = item.getBoundingClientRect();
          const label = [...item.querySelectorAll("span")].find((span) => span.getClientRects().length);
          const text = label?.getBoundingClientRect();
          return bounds.left >= 0 && bounds.right <= window.innerWidth
            && text && text.left >= bounds.left && text.right <= bounds.right;
        }))).toBe(true);
        await page.screenshot({ path: testInfo.outputPath(`${theme}.png`), animations: "disabled" });
        expect.soft(await accessibilityProblems(page), theme).toEqual([]);
        if (route.startsWith("/calendar")) {
          await page.locator(".wariga-day[aria-pressed=true]").click();
          await expect(page.getByRole("dialog")).toBeVisible();
          expect.soft(await accessibilityProblems(page), `${theme} drawer`).toEqual([]);
          await page.screenshot({ path: testInfo.outputPath(`${theme}-drawer.png`), animations: "disabled" });
          await page.keyboard.press("Escape");
          await expect(page.getByRole("dialog")).toBeHidden();
        }
        if (route === "/otonan") {
          await page.getByLabel(lang === "id" ? "Tanggal lahir" : "Birth date").fill("2024-02-28");
          await page.getByRole("button", { name: lang === "id" ? "Hitung" : "Calculate", exact: true }).click();
          await expect(page.locator("ol time")).toHaveCount(5);
          expect.soft(await accessibilityProblems(page), `${theme} birth profile`).toEqual([]);
          await page.screenshot({ path: testInfo.outputPath(`${theme}-profile.png`), animations: "disabled" });
        }
      }
      expect(problems).toEqual([]);
    });
  }
}

for (const viewport of viewports) {
  for (const theme of ["rahina", "wengi"]) {
    test(`${viewport.width}px Pewacakan · ${theme} · ID and EN`, async ({ page }, testInfo) => {
      const problems = browserProblems(page);
      await page.setViewportSize(viewport);
      await page.clock.setFixedTime(new Date("2026-02-27T16:00:00Z"));
      await page.addInitScript((value) => localStorage.setItem("wariga.theme", value), theme);
      expect((await page.goto("/pewacakan"))?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);

      for (const lang of ["id", "en"]) {
        const t = (id: string, en: string) => lang === "id" ? id : en;
        if (lang === "en") await page.getByRole("button", { name: /Ganti bahasa ke Inggris/ }).click();
        await expect(page.locator("html")).toHaveAttribute("lang", lang);
        const overview = page.getByRole("tab", { name: t("Ringkasan", "Overview") });
        await overview.click();
        const birthInput = page.getByLabel(t("Tanggal lahir", "Birth date"));
        await birthInput.fill(theme === "rahina" ? "2024-03-15" : "2024-02-27");
        await page.getByRole("button", { name: t("Hitung", "Calculate"), exact: true }).click();
        const swatch = page.locator(".pewacakan-direction-chip", {
          hasText: theme === "rahina" ? "Putih" : "Hitam",
        }).first().locator(".pewacakan-swatch");
        await expect(swatch).toHaveCSS("border-top-width", "1px");
        await expect(swatch).toHaveCSS("border-top-color", theme === "rahina" ? "rgb(87, 83, 78)" : viewport.width >= 768 ? "rgb(190, 198, 209)" : "rgb(168, 162, 158)");
        await page.getByLabel(t("Tanggal lahir", "Birth date")).fill("2024-03-16");
        await page.getByRole("button", { name: t("Hitung", "Calculate"), exact: true }).click();
        expect.soft(await accessibilityProblems(page), `${lang} overview`).toEqual([]);
        await overview.focus();
        await page.keyboard.press("ArrowRight");
        const symbols = page.getByRole("tab", { name: t("Watak & Simbol", "Character & Symbols") });
        await expect(symbols).toBeFocused();
        await expect(symbols).toHaveAttribute("aria-selected", "true");
        await page.keyboard.press("Tab");
        await expect(page.getByRole("tabpanel")).toBeFocused();
        await expect(page.getByRole("table")).toBeHidden();
        await page.getByText("Wewaran 1–10", { exact: true }).click();
        await expect(page.getByRole("table")).toBeVisible();
        expect.soft(await accessibilityProblems(page), `${lang} symbols`).toEqual([]);
        await symbols.focus();
        await page.keyboard.press("ArrowRight");
        await expect(page.getByRole("tab", { name: t("Rejeki & Hidup", "Fortune & Life") })).toBeFocused();
        const chart = page.getByRole("group", { name: t("Skor menurut rentang usia", "Scores by age bracket") });
        const brackets = chart.getByRole("button");
        await expect(brackets).toHaveCount(18);
        await expect(chart.locator("[aria-current]")).toContainText("0–6");
        await expect(page.getByText(t("Skor belum tersedia", "Scores unavailable"))).toHaveCount(0);
        await page.evaluate(() => document.fonts.ready.then(() => undefined));
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
        expect(await brackets.evaluateAll((items) => items.every((item) => {
          const text = item.querySelector("span")!.getBoundingClientRect();
          const cell = item.getBoundingClientRect();
          return text.left >= cell.left && text.right <= cell.right;
        }))).toBe(true);
        await brackets.last().click();
        await expect(page.getByRole("status").filter({ hasText: "103–108" })).toContainText(t("Skor 0/8", "Score 0/8"));
        await page.screenshot({ path: testInfo.outputPath(`${lang}-birth.png`), fullPage: true, animations: "disabled" });
        expect.soft(await accessibilityProblems(page), `${lang} birth reading`).toEqual([]);

        await page.getByLabel(t("Tanggal lahir", "Birth date")).fill("2024-02-27");
        await page.getByRole("button", { name: t("Hitung", "Calculate"), exact: true }).click();
        await expect(brackets).toHaveCount(7);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
        await expect(page.getByRole("status").filter({ hasText: "0–6" })).toContainText(t("Sedang", "Moderate"));
        const earlierCycle = new Date(Date.UTC(2024, 1, 27 - 90 * 210)).toISOString().slice(0, 10);
        await birthInput.fill(earlierCycle);
        await page.getByRole("button", { name: t("Hitung", "Calculate"), exact: true }).click();
        await expect(brackets).toHaveCount(7);
        await expect(page.getByText(t("Siklus berulang", "Cycle repeats"), { exact: true })).toBeVisible();

        await page.getByLabel(t("Tanggal lahir", "Birth date")).fill("2024-06-22");
        await page.getByRole("button", { name: t("Hitung", "Calculate"), exact: true }).click();
        await page.getByRole("tab", { name: "Otonan & Bayuh" }).click();
        await expect(page.getByRole("heading", { name: /Wuku Wayang.*Sapuh Leger/ })).toBeVisible();
        expect.soft(await accessibilityProblems(page), `${lang} traditions`).toEqual([]);
        const recommendation = page.getByRole("link", { name: new RegExp(t("Lihat di Kalender Bali", "View in Balinese Calendar")) }).nth(1);
        const destination = await recommendation.getAttribute("href");
        expect(destination).toMatch(/^\/calendar\?date=\d{4}-\d{2}-\d{2}$/);
        await recommendation.click();
        await expect(page).toHaveURL(destination!);
        const selectedDay = page.locator(".wariga-day[aria-pressed=true]");
        await expect(selectedDay).toContainText(String(Number(destination!.slice(-2))));
        await selectedDay.click();
        await expect(page.getByRole("dialog")).toBeVisible();
        await page.goBack();

        await page.getByRole("tab", { name: /Petemon/ }).click();
        await page.getByLabel(t("Orang A", "First person"), { exact: true }).fill("2024-02-28");
        await page.getByLabel(t("Orang B", "Second person"), { exact: true }).fill("2024-02-28");
        await page.getByRole("button", { name: t("Hitung Petemon", "Calculate Petemon") }).click();
        await expect(page.getByText("Dana", { exact: true })).toBeVisible();
        await expect(page.getByText(/15 \+ 15 = 30/)).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
        await page.screenshot({ path: testInfo.outputPath(`${lang}-petemon.png`), fullPage: true, animations: "disabled" });
        expect.soft(await accessibilityProblems(page), `${lang} Petemon`).toEqual([]);
        await page.getByRole("link", { name: t("Lihat Otonan", "View Otonan schedule"), exact: true }).click();
        await expect(page).toHaveURL(/\/otonan$/);
        await expect(page.getByLabel(t("Tanggal lahir", "Birth date"))).toHaveValue("2024-06-22");
        await page.getByRole("link", { name: t("Lihat Pewacakan", "View Pewacakan") }).click();
        await expect(page).toHaveURL(/\/pewacakan$/);
        await expect(page.getByLabel(t("Tanggal lahir", "Birth date"))).toHaveValue("2024-06-22");
      }
      expect(problems).toEqual([]);
    });
  }
}

test("Calendar and Rainan agree on Galungan and the drawer restores keyboard focus", async ({ page }) => {
  const problems = browserProblems(page);
  await page.goto("/rainan");
  await page.locator(".wariga-period-title").click();
  await page.getByLabel("Bulan", { exact: true }).selectOption("1");
  await page.getByLabel("Tahun", { exact: true }).fill("2024");
  await page.getByRole("button", { name: "Tampilkan" }).click();
  await page.getByRole("button", { name: "Hari raya", exact: true }).click();
  await expect(page.getByRole("list", { name: "Daftar Rainan" }).getByRole("button", { name: /28 Feb 2024.*Galungan/ })).toBeVisible();
  await page.getByRole("link", { name: "Buka di kalender" }).click();
  const day = page.getByRole("button", { name: /28 Kliwon.*28 Februari 2024.*Dungulan.*Galungan/ });
  await expect(day).toHaveAttribute("aria-pressed", "true");
  await day.focus();
  await page.keyboard.press("Enter");
  const drawer = page.getByRole("dialog", { name: "Detail Hari" });
  await expect(drawer).toBeVisible();
  await drawer.getByRole("tab", { name: "Wewaran" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(drawer.getByRole("tab", { name: "Dewasa" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(day).toBeFocused();
  expect(problems).toEqual([]);
});

test("Dewasa Ayu filters a reference range and links to the matching calendar day", async ({ page }) => {
  const problems = browserProblems(page);
  await page.goto("/dewasa-ayu");
  await page.getByRole("button", { name: /Ganti bahasa ke Inggris/ }).click();
  await page.getByRole("button", { name: "Business / Travel" }).click();
  await page.getByRole("button", { name: "Change dates" }).click();
  await page.getByLabel("Start date").fill("2024-02-24");
  await page.getByLabel("End date").fill("2024-03-24");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  const result = page.getByRole("article").filter({ hasText: "Kala Mangap" }).first();
  await expect(result.getByText("Tradition advises postponing purchases.")).toBeVisible();
  const date = await result.locator("time").getAttribute("datetime");
  await result.getByRole("link", { name: /Open in calendar/ }).click();
  await expect(page).toHaveURL(`/calendar?date=${date}`);
  await expect(page.locator(".wariga-day[aria-pressed=true]")).toHaveAccessibleName(/Umanis/);
  expect(problems).toEqual([]);
});

test("Otonan calculates five WITA dates, exports them and restores a saved profile", async ({ page }) => {
  const problems = browserProblems(page);
  await page.clock.setFixedTime(new Date("2024-02-28T16:01:00Z"));
  await page.goto("/otonan");
  await page.getByRole("button", { name: /Ganti bahasa ke Inggris/ }).click();
  await page.getByLabel("Birth date").fill("2024-02-29");
  await page.getByRole("button", { name: "Calculate" }).click();
  const dates = page.locator("ol time");
  await expect(dates).toHaveCount(5);
  expect(await dates.evaluateAll((items) => items.map((item) => item.getAttribute("datetime")))).toEqual([
    "2024-09-26", "2025-04-24", "2025-11-20", "2026-06-18", "2027-01-14",
  ]);
  await page.getByLabel("Name", { exact: true }).fill("Ayu");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export all" }).click();
  const download = await downloadPromise;
  const content = await readFile(await download.path(), "utf8");
  expect(content.match(/BEGIN:VEVENT/g)).toHaveLength(5);
  expect(content).toContain("DTSTART;VALUE=DATE:20240926");
  await page.reload();
  await page.getByRole("button", { name: "Ayu · 29/02/2024" }).click();
  await expect(page.getByLabel("Birth date")).toHaveValue("2024-02-29");
  expect(problems).toEqual([]);
});

test("Pustaka supports keyboard tabs and search", async ({ page }) => {
  const problems = browserProblems(page);
  await page.goto("/pustaka");
  await page.getByRole("tab", { name: "Wuku" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Sasih" })).toHaveAttribute("aria-selected", "true");
  await page.getByRole("searchbox").fill("Sasih");
  await expect(page.getByRole("heading", { name: "Sasih", exact: true })).toBeVisible();
  expect(problems).toEqual([]);
});

test("production serves page metadata, social artwork and the favicon", async ({ page, request }) => {
  await page.goto("/calendar");
  await expect(page).toHaveTitle("Kalender Bali | Wariga Bali");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /kalender bulanan Bali/);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", "Kalender Bali | Wariga Bali");
  const socialImage = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect(socialImage).toBeTruthy();
  const socialURL = new URL(socialImage!, page.url());
  const image = await request.get(socialURL.pathname + socialURL.search);
  expect(image.ok()).toBe(true);
  expect(image.headers()["content-type"]).toContain("image/png");
  const png = await image.body();
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  const manifestURL = await page.locator('link[rel="manifest"]').getAttribute("href");
  const manifest = await request.get(manifestURL!);
  expect(manifest.ok()).toBe(true);
  const app: { icons: { src: string }[] } = await manifest.json();
  const icons = await page.locator('link[rel="icon"], link[rel="apple-touch-icon"]').evaluateAll(
    links => links.map(link => link.getAttribute("href")),
  );
  expect(icons).toEqual(expect.arrayContaining(["/favicon.svg", "/favicon-32.png", "/apple-touch-icon.png"]));
  for (const path of new Set([...icons, ...app.icons.map(icon => icon.src)])) {
    const asset = await request.get(path!);
    expect(asset.ok()).toBe(true);
    expect(asset.headers()["content-type"]).toContain(path?.endsWith(".svg") ? "image/svg+xml" : "image/png");
  }
});

for (const { theme, birth, urip, wuku } of [
  { theme: "rahina", birth: "2024-06-22", urip: 17, wuku: "Wayang" },
  { theme: "wengi", birth: "2024-06-22", urip: 17, wuku: "Wayang" },
  { theme: "wengi", birth: "2024-02-27", urip: 7, wuku: "Dungulan" },
  { theme: "wengi", birth: "2024-03-16", urip: 18, wuku: "Langkir" },
]) {
  test(`Pewacakan A4 pagination in ${theme}, Urip ${urip}`, async ({ page }, testInfo) => {
    const problems = browserProblems(page);
    await page.setViewportSize({ width: 375, height: 812 });
    await page.clock.setFixedTime(new Date("2026-02-27T16:00:00Z"));
    await page.addInitScript((value) => {
      localStorage.setItem("wariga.theme", value);
      window.print = () => {
        document.body.dataset.printTitle = document.title;
        window.dispatchEvent(new Event("afterprint"));
      };
    }, theme);
    await page.goto("/pewacakan");
    await page.getByLabel("Tanggal lahir", { exact: true }).fill(birth);
    await page.getByRole("button", { name: "Hitung", exact: true }).click();
    await page.getByRole("tab", { name: "Otonan & Bayuh" }).click();
    await page.getByRole("checkbox", { name: /Otonan bertemu/ }).check();
    await page.getByRole("tab", { name: "Petemon" }).click();
    await page.getByLabel("Orang B", { exact: true }).fill("2024-06-21");
    await page.getByRole("button", { name: "Hitung Petemon" }).click();
    const originalTitle = await page.title();
    const year = await page.evaluate(() => new Intl.DateTimeFormat("en", {
      year: "numeric", timeZone: "Asia/Makassar",
    }).format());
    const webFooter = page.locator(".shell-footer > span");
    await expect(webFooter).toHaveText(`© ${year} Wariga Bali · Dibuat oleh Ida Bagus Dwi Putra Purnawa`);
    const report = page.locator(".pewacakan-print-report");

    for (const [mode, pages] of [["Lengkap", 2], ["Ringkas", 1]] as const) {
      await page.getByRole("button", { name: "Cetak / Simpan PDF" }).click();
      const dialog = page.getByRole("dialog", { name: "Cetak / Simpan PDF" });
      await expect(dialog).toHaveCSS("background-color", theme === "rahina" ? "rgb(255, 255, 255)" : "rgb(28, 26, 24)");
      const box = await dialog.boundingBox();
      expect(box?.x).toBeGreaterThanOrEqual(0);
      expect(box && box.x + box.width).toBeLessThanOrEqual(375);
      expect(await accessibilityProblems(page)).toEqual([]);
      await dialog.getByLabel("Nama Pemilik Profil").fill("Made Élina");
      await dialog.getByRole("radio", { name: new RegExp(mode) }).check();
      await dialog.getByRole("button", { name: "Cetak / Simpan PDF" }).click();
      await expect(page.locator("body")).toHaveAttribute("data-print-title", "Pewacakan-Made-Elina-" + wuku);
      await page.evaluate(() => delete document.body.dataset.printTitle);
      await expect(page).toHaveTitle(originalTitle);
      await expect(report).toBeHidden();
      await page.emulateMedia({ media: "print" });
      await expect(report).toBeVisible();
      await expect(webFooter).toBeHidden();
      await expect(report.locator(".print-report-footer div")).toHaveText(
        `© ${year} Wariga Bali · Ida Bagus Dwi Putra Purnawa`,
      );
      await expect(report).toHaveCSS("background-color", "rgb(255, 255, 255)");
      await expect(report).toHaveCSS("color", "rgb(30, 41, 59)");
      await expect(report.getByText(wuku === "Wayang" ? "Indikasi Bayuh Khusus (Sapuh Leger)" : "Indikasi Bayuh Oton & Pengelukatan", { exact: true })).toBeVisible();
      const svg = report.getByRole("img", { name: "Pal Sri Sedana" });
      await expect(svg.locator(".print-score-bar")).toHaveCount(pages === 2 ? urip : 0);
      if (pages === 2) {
        expect((await svg.boundingBox())?.width).toBeGreaterThan(0);
        await page.evaluate(() => document.fonts.ready.then(() => undefined));
        const ageLabels = await svg.locator(".print-score-age").evaluateAll((labels) =>
          labels.map((label) => (label as SVGTextElement).getBBox()).map(({ x, width }) => ({ x, width })));
        expect(ageLabels).toHaveLength(urip);
        expect(ageLabels.every(({ x }, index) => index === 0 ||
          ageLabels[index - 1].x + ageLabels[index - 1].width < x)).toBe(true);
        await expect(report.getByText(/Faktor Konteks: Otonan Bertemu/)).toBeVisible();
        if (wuku === "Wayang") await expect(report.getByText(/Kelahiran Tumpek Wayang/, { exact: false })).toBeVisible();
      }
      await expect(report.getByRole("heading", { name: "Petemon", exact: true })).toHaveCount(pages === 2 ? 1 : 0);
      await expect(page.locator(".shell-header")).toBeHidden();
      await expect(page.getByRole("tablist")).toBeHidden();

      const pdf = await page.pdf({ path: testInfo.outputPath(mode + ".pdf"), preferCSSPageSize: true, printBackground: true });
      const structure = pdf.toString("latin1");
      expect([...structure.matchAll(/\/Type\s*\/Page\b/g)]).toHaveLength(pages);
      const dimensions = [...structure.matchAll(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/g)];
      expect(dimensions).toHaveLength(pages);
      for (const [, width, height] of dimensions) {
        expect(Math.abs(Number(width) - 595.28)).toBeLessThan(1);
        expect(Math.abs(Number(height) - 841.89)).toBeLessThan(1);
      }
      await page.emulateMedia({ media: "screen" });
    }
    expect(problems).toEqual([]);
  });
}
