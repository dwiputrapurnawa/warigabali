import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

export function Skeleton({ className, ...props }: ComponentProps<"span">) {
  return <span {...props} className={cn("ui-skeleton", className)} aria-hidden="true" />;
}
