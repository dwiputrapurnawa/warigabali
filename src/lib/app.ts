import type { Metadata } from "next";

export const SITE_NAME = "Wariga Bali";
export const SITE_SHORT_NAME = SITE_NAME;
export const SITE_TAGLINE = "Kalender Bali, Rainan, Dewasa Ayu, Otonan & Pewacakan";
export const SITE_DESCRIPTION = "Jelajahi Kalender Bali berbasis Tahun Saka dan Pawukon, cek Rainan, cari Dewasa Ayu, serta hitung Otonan, Pewacakan, Petemon, dan Indikasi Bayuh Oton.";
export const SITE_AUTHOR = "Ida Bagus Dwi Putra Purnawa";
export const SITE_AUTHOR_URL = "https://dwiputra.my.id";
export const SITE_LOCALE = "id_ID";
export const RAHINA = "#FAF7F2";
export const WENGI = "#121110";

export function resolveSiteUrl(value?: string) {
  const fallback = "https://wariga.dwiputra.my.id";
  if (!value || !URL.canParse(value)) return fallback;
  const url = new URL(value);
  if (url.protocol !== "https:" || url.username || url.password ||
      /(^|\.)localhost\.?$|^127\.|^\[::1\]$|^0\.0\.0\.0$/i.test(url.hostname)) {
    return fallback;
  }
  return url.origin;
}

export const SITE_URL = resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL || process.env.WARIGA_SITE_URL);
export const SOCIAL_IMAGE = {
  url: SITE_URL + "/opengraph-image",
  width: 1200,
  height: 630,
  alt: SITE_NAME + " — " + SITE_TAGLINE,
};

export const modules = {
  "/": { title: "Kalender Bali Hari Ini dan Pawukon", description: SITE_DESCRIPTION },
  "/rainan": {
    title: "Rainan dan Jadwal Hari Suci Hindu Bali",
    description: "Temukan tanggal Galungan, Kuningan, Nyepi, Purnama, Tilem, dan hari suci lainnya dalam kalender Bali.",
  },
  "/dewasa-ayu": {
    title: "Dewasa Ayu untuk Memilih Hari Baik",
    description: "Pilih jenis kegiatan dan rentang tanggal untuk membandingkan pertimbangan Ayu dan Ala dalam tradisi Wariga Bali.",
  },
  "/otonan": {
    title: "Kalkulator Otonan dan Pawukon Kelahiran",
    description: "Masukkan tanggal lahir untuk melihat Wuku, menghitung jadwal Otonan setiap 210 hari, dan mengunduh pengingat kalender.",
  },
  "/pewacakan": {
    title: "Pewacakan Kelahiran dan Petemon",
    description: "Kenali Wuku dan Lintang kelahiran, telusuri siklus Pal Sri Sedana, serta baca Petemon dan Indikasi Bayuh Oton.",
  },
};

const pages = {
  ...modules,
  "/calendar": {
    title: "Kalender Bali",
    description: "Lihat kalender bulanan Bali dengan Pawukon, Wewaran, Purnama, Tilem, dan hari raya.",
  },
  "/pustaka": {
    title: "Pustaka",
    description: "Telusuri istilah Wewaran, Wuku, Sasih, dan Dewasa dalam pustaka Wariga.",
  },
};

export function pageMetadata(path: keyof typeof pages): Metadata {
  const { title, description } = pages[path];
  const url = new URL(path, SITE_URL).href;
  const socialTitle = title + " | " + SITE_NAME;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website", locale: SITE_LOCALE, siteName: SITE_NAME,
      title: socialTitle, description, url, images: [SOCIAL_IMAGE],
    },
    twitter: {
      card: "summary_large_image", title: socialTitle, description, images: [SOCIAL_IMAGE],
    },
  };
}
