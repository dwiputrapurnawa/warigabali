import { PewacakanView } from "@/components/wariga/PewacakanView";

import { pageMetadata } from "@/lib/app";

export const metadata = pageMetadata("/pewacakan");

export default function PewacakanPage() {
  return <PewacakanView />;
}
