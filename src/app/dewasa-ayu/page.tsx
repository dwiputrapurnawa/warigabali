import type { Metadata } from "next";
import { connection } from "next/server";
import { SectionHeading } from "@/components/layout/SectionHeading";
import { DewasaFinder } from "@/components/wariga/DewasaFinder";
import { todayInBali } from "@/components/wariga/civil-date";

export const metadata: Metadata = {
  title: "Dewasa Ayu",
  description: "Cari hari berdasarkan kategori kegiatan dan baca pertimbangan Ayu dan Ala.",
};

export default async function DewasaAyuPage() {
  await connection();
  return (
    <div className="wariga-view">
      <SectionHeading
      eyebrow={{ id: "Ala Ayuning Dewasa", en: "Ala Ayuning Dewasa" }}
      title={{ id: "Dewasa Ayu", en: "Dewasa Ayu" }}
      description={{ id: "Temukan hari yang sesuai dengan kegiatan Anda.", en: "Find days suited to your activities." }}
      />
      <DewasaFinder initialToday={todayInBali()} />
    </div>
  );
}
