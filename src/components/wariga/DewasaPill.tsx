import { Badge } from "@/components/ui/Badge";
import type { DewasaItem } from "@/lib/wariga";

export function DewasaPill({ type, count }: { type: DewasaItem["type"]; count?: number }) {
  return (
    <Badge tone={type === "AYU" ? "palm" : "terracotta"}>
      {type === "AYU" ? "Ayu" : "Ala"}{count === undefined ? null : ` · ${count}`}
    </Badge>
  );
}
