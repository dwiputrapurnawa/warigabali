import { SectionHeading } from "@/components/layout/SectionHeading";
import { PustakaGlossary } from "@/components/wariga/PustakaGlossary";

import { pageMetadata } from "@/lib/app";

export const metadata = pageMetadata("/pustaka");

export default function PustakaPage() {
  return (
    <div className="wariga-view">
      <SectionHeading
        eyebrow={{ id: "Pustaka Wariga", en: "Wariga Library" }}
        title={{ id: "Pustaka", en: "Pustaka" }}
        description={{ id: "Telusuri istilah Kalender Bali dan Wariga.", en: "Explore Balinese calendar and Wariga terms." }}
      />
      <PustakaGlossary />
    </div>
  );
}
