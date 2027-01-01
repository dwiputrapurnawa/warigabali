import type { MetadataRoute } from "next";
import { RAHINA, SITE_DESCRIPTION, SITE_NAME, SITE_SHORT_NAME, WENGI } from "@/lib/app";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME + " — Kalender & Pewacakan",
    short_name: SITE_SHORT_NAME,
    description: SITE_DESCRIPTION,
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    lang: "id",
    background_color: RAHINA,
    theme_color: WENGI,
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
