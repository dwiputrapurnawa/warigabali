import type { MetadataRoute } from "next";
import { modules, SITE_URL } from "@/lib/app";

export default function sitemap(): MetadataRoute.Sitemap {
  return Object.keys(modules).map((path) => ({ url: new URL(path, SITE_URL).href }));
}
