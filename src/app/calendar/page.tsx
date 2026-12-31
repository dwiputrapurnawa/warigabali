import type { Metadata } from "next";
import { SectionHeading } from "@/components/layout/SectionHeading";
import { CalendarGrid } from "@/components/wariga/CalendarGrid";
import { supportedDate, todayInBali } from "@/components/wariga/civil-date";

export const metadata: Metadata = {
  title: "Kalender Bali",
  description: "Lihat kalender bulanan Bali dengan Pawukon, Wewaran, Purnama, Tilem, dan hari raya.",
};

export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ date?: string | string[] }> }) {
  const { date } = await searchParams;
  const initialDate = supportedDate(date) ? date : undefined;

  return (
    <div className="wariga-view">
      <SectionHeading
        eyebrow={{ id: "Pawukon & Saka", en: "Pawukon & Saka" }}
        title={{ id: "Kalender Bali", en: "Balinese Calendar" }}
        description={{ id: "Kalender bulanan · WITA", en: "Monthly calendar · WITA" }}
      />
      <CalendarGrid key={initialDate} initialToday={todayInBali()} initialDate={initialDate} />
    </div>
  );
}

