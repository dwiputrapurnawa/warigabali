import { Badge } from "@/components/ui/Badge";
import type { WewaranItem } from "@/lib/wariga";

export function WewaranGrid({ entries }: { entries: [string, WewaranItem][] }) {
  return (
    <dl className="wariga-wewaran">
      {entries.map(([cycle, item]) => (
        <div className="wariga-wewaran-card" key={cycle}>
          <dt>{cycle}</dt>
          <dd>{item.name || "—"} <Badge className="ui-urip" aria-label={`Urip ${item.urip}`}>{item.urip}</Badge></dd>
        </div>
      ))}
    </dl>
  );
}
