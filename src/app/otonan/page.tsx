import { SectionHeading } from "@/components/layout/SectionHeading";
import { OtonanCard } from "@/components/wariga/OtonanCard";

import { pageMetadata } from "@/lib/app";

export const metadata = pageMetadata("/otonan");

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
