import type { Metadata } from "next";
import { SectionHeading } from "@/components/layout/SectionHeading";
import { OtonanCard } from "@/components/wariga/OtonanCard";

export const metadata: Metadata = {
  title: "Otonan",
  description: "Hitung Otonan, lihat profil Pawukon kelahiran, dan unduh pengingat kalender.",
};

export default function OtonanPage() {
  return (
    <div className="wariga-view">
      <SectionHeading
        eyebrow={{ id: "Siklus 210 Hari", en: "210-Day Cycle" }}
        title={{ id: "Otonan", en: "Otonan" }}
        description={{ id: "Hitung Otonan dan kenali profil Pawukon kelahiran.", en: "Calculate Otonan and explore your Pawukon birth profile." }}
      />
      <OtonanCard />
    </div>
  );
}
