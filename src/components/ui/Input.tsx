import { useId, type ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

export type InputProps = ComponentProps<"input"> & {
  label: string;
  error?: string;
  displayValue?: string;
  onDisplayClick?: ComponentProps<"label">["onClick"];
};

export function Input({ id, label, error, displayValue, onDisplayClick, className, "aria-describedby": describedBy, ...props }: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = error ? `${inputId}-error` : undefined;
  return (
    <div className={cn("ui-field", displayValue && "ui-field-formatted")}>
      <label htmlFor={inputId}>{label}</label>
      <input
        {...props}
        id={inputId}
        className={cn("ui-input", className)}
        aria-invalid={error ? true : props["aria-invalid"]}
        aria-describedby={[describedBy, errorId].filter(Boolean).join(" ") || undefined}
      />
      {displayValue && (
        <label className="ui-input-display" htmlFor={inputId} aria-hidden="true" onClick={onDisplayClick}>
          {displayValue}
        </label>
      )}
      {error && <p id={errorId}>{error}</p>}
    </div>
  );
}
