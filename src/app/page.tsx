import { connection } from "next/server";
import { SectionHeading } from "@/components/layout/SectionHeading";
import { todayInBali } from "@/components/wariga/civil-date";
import { TodayDashboard } from "@/components/wariga/TodayDashboard";

import { pageMetadata } from "@/lib/app";

export const metadata = pageMetadata("/");

export default async function Home() {
  await connection();

  return (
    <div className="wariga-view wariga-dashboard">
      <SectionHeading
        eyebrow={{ id: "Wariga Hari Ini", en: "Today's Wariga" }}
        title={{ id: "Wariga Hari Ini", en: "Today's Wariga" }}
        description={{ id: "Pawukon, Rainan, dan panduan hari dalam WITA.", en: "Pawukon, Rainan, and daily guidance in WITA." }}
      />
      <TodayDashboard initialToday={todayInBali()} />
    </div>
  );
}
