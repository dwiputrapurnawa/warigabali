import type { Metadata } from "next";
import { PewacakanView } from "@/components/wariga/PewacakanView";

export const metadata: Metadata = {
  title: "Pewacakan",
  description: "Kenali Wuku, Lintang, dan Petemon dalam tradisi Wariga Bali.",
};

export default function PewacakanPage() {
  return <PewacakanView />;
}
