import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

type ButtonProps = ComponentProps<"button"> & {
  variant?: "primary" | "secondary" | "ghost";
};

export function Button({ variant = "secondary", type = "button", className, ...props }: ButtonProps) {
  return <button {...props} type={type} data-variant={variant} className={cn("ui-button", className)} />;
}
