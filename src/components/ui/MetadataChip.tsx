import type { ReactNode } from "react";
import { Badge } from "./Badge";

type MetadataChipProps =
  | { kind: "ayu" | "ala" }
  | { kind: "rainan" | "wuku" | "urip" | "wewaran"; children: ReactNode };

export function MetadataChip(props: MetadataChipProps) {
  switch (props.kind) {
    case "ayu":
      return <Badge tone="palm">Ayu</Badge>;
    case "ala":
      return <Badge tone="terracotta">Ala</Badge>;
    case "rainan":
      return <Badge tone="terracotta">{props.children}</Badge>;
    case "wuku":
      return <Badge tone="gold">{props.children}</Badge>;
    case "urip":
      return <Badge className="ui-urip"><span className="sr-only">Urip </span>{props.children}</Badge>;
    case "wewaran":
      return <Badge>{props.children}</Badge>;
  }
}
