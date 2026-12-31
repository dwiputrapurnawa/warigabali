import type { Metadata } from "next";
import { SectionHeading } from "@/components/layout/SectionHeading";
import { PustakaGlossary } from "@/components/wariga/PustakaGlossary";

export const metadata: Metadata = {
  title: "Pustaka",
  description: "Telusuri istilah Wewaran, Wuku, Sasih, dan Dewasa dalam pustaka Wariga.",
};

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
