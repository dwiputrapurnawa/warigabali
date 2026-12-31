"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { Button } from "./Button";

type ModalProps = Pick<ComponentProps<typeof Dialog.Root>, "open" | "onOpenChange" | "defaultOpen"> & {
  title: string;
  description?: string;
  closeLabel: string;
  trigger: ReactElement;
  children: ReactNode;
  variant?: "modal" | "drawer";
};

export function Modal({ title, description, closeLabel, trigger, children, variant = "modal", ...rootProps }: ModalProps) {
  return (
    <Dialog.Root {...rootProps}>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="ui-scrim" />
        <Dialog.Content
          className="ui-dialog"
          data-variant={variant}
          {...(description ? {} : { "aria-describedby": undefined })}
        >
          <div className="ui-dialog-heading">
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Close asChild>
              <Button aria-label={closeLabel}><X size={16} aria-hidden="true" /></Button>
            </Dialog.Close>
          </div>
          {description && <Dialog.Description>{description}</Dialog.Description>}
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function Drawer(props: Omit<ModalProps, "variant">) {
  return <Modal {...props} variant="drawer" />;
}
