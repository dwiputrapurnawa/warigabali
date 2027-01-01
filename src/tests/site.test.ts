import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import manifest from "@/app/manifest";
import sitemap from "@/app/sitemap";
import { modules, pageMetadata, resolveSiteUrl, SITE_AUTHOR, SITE_URL } from "@/lib/app";

test("publishes the author and a secure public origin", () => {
  expect(SITE_AUTHOR).toBe("Ida Bagus Dwi Putra Purnawa");
  expect(new URL(SITE_URL).protocol).toBe("https:");
  expect(resolveSiteUrl("https://example.org/path")).toBe("https://example.org");
  for (const value of ["invalid", "http://localhost:3000", "https://127.0.0.1"]) {
    expect(resolveSiteUrl(value)).toBe(resolveSiteUrl());
  }
});

test("each main module has unique copy and a matching canonical URL", () => {
  const paths = ["/", "/rainan", "/dewasa-ayu", "/otonan", "/pewacakan"];
  expect(sitemap().map(({ url }) => new URL(url).pathname)).toEqual(paths);
  for (const field of ["title", "description"] as const) {
    expect(new Set(Object.values(modules).map(page => page[field])).size).toBe(5);
  }
  for (const path of Object.keys(modules) as (keyof typeof modules)[]) {
    const meta = pageMetadata(path);
    expect(meta.alternates?.canonical).toBe(SITE_URL + path);
    expect(meta.openGraph).toMatchObject({ url: SITE_URL + path, description: modules[path].description });
    expect(meta.twitter).toMatchObject({ card: "summary_large_image" });
  }
});

test("standalone manifest has correctly sized PNGs", () => {
  const app = manifest();
  expect(app).toMatchObject({ display: "standalone", start_url: "/", scope: "/", lang: "id" });
  expect(app.icons?.map(icon => icon.purpose)).toEqual(["any", "any", "maskable"]);
  for (const icon of app.icons ?? []) {
    const png = readFileSync("public" + icon.src);
    expect(png.readUInt32BE(16) + "x" + png.readUInt32BE(20)).toBe(icon.sizes);
  }
});
