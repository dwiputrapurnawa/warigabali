import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

export function Badge({ tone = "neutral", className, ...props }: ComponentProps<"span"> & {
  tone?: "neutral" | "gold" | "palm" | "terracotta";
}) {
  return <span {...props} data-tone={tone} className={cn("ui-badge", className)} />;
}
