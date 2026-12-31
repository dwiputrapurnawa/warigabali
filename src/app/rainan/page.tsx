import type { Metadata } from "next";
import { connection } from "next/server";
import { SectionHeading } from "@/components/layout/SectionHeading";
import { RainanExplorer } from "@/components/wariga/RainanExplorer";
import { todayInBali } from "@/components/wariga/civil-date";

export const metadata: Metadata = {
  title: "Rainan",
  description: "Telusuri Galungan, Kuningan, Nyepi, dan Rainan lainnya dalam kalender Bali.",
};

export default async function RainanPage() {
  await connection();
  return (
    <div className="wariga-view">
      <SectionHeading
        eyebrow={{ id: "Hari Suci", en: "Holy Days" }}
        title={{ id: "Rainan", en: "Rainan" }}
        description={{ id: "Jelajahi hari suci dan fase bulan dalam Kalender Bali.", en: "Explore holy days and lunar phases in the Balinese calendar." }}
      />
      <RainanExplorer initialToday={todayInBali()} />
    </div>
  );
}
