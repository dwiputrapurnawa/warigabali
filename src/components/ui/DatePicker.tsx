import { useState } from "react";
import { Input, type InputProps } from "./Input";

export function DatePicker({ displayValue, onBlur, onKeyDown, ...props }: Omit<InputProps, "type" | "onDisplayClick">) {
  const [editing, setEditing] = useState(false);

  return (
    <Input
      {...props}
      type="date"
      displayValue={editing ? undefined : displayValue}
      onDisplayClick={(event) => {
        const input = event.currentTarget.control;
        if (!(input instanceof HTMLInputElement)) return;
        try {
          input.showPicker();
          event.preventDefault();
        } catch {
          setEditing(true);
          input.focus();
        }
      }}
      onKeyDown={(event) => {
        if (displayValue && (/^[0-9]$/.test(event.key) || ["ArrowUp", "ArrowDown", "Backspace", "Delete"].includes(event.key))) {
          setEditing(true);
        }
        onKeyDown?.(event);
      }}
      onBlur={(event) => {
        setEditing(false);
        onBlur?.(event);
      }}
    />
  );
}
