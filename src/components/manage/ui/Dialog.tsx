"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "@/components/manage/ui/Icons";
import { cn } from "@/lib/manage/cn";
import { useManagePortalContainer } from "./PortalContainer";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export function DialogContent({
  className,
  children,
  title,
  description,
  ...props
}: React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & {
  title: string;
  description?: string;
}) {
  const portalContainer = useManagePortalContainer();

  return (
    <DialogPrimitive.Portal container={portalContainer ?? undefined}>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[#1D1D1F]/25 backdrop-blur-[2px]" />
      <DialogPrimitive.Content
        aria-describedby={description ? undefined : undefined}
        className={cn(
          "fixed left-1/2 top-1/2 z-50 w-[calc(100vw-24px)] max-w-[560px] max-h-[90dvh] -translate-x-1/2 -translate-y-1/2 rounded-[18px] border border-black/[0.08] bg-white shadow-[var(--m-shadow-popover)] flex flex-col overflow-hidden",
          className
        )}
        {...props}
      >
        <div className="flex items-start justify-between gap-3 px-5 py-3.5 bg-[#F9F9FB] border-b border-black/[0.06] shrink-0">
          <div className="space-y-0.5 min-w-0">
            <DialogPrimitive.Title className="text-[14px] font-semibold text-[#1D1D1F]">
              {title}
            </DialogPrimitive.Title>
            {description ? (
              <DialogPrimitive.Description className="text-[12px] text-[#6E6E73]">
                {description}
              </DialogPrimitive.Description>
            ) : null}
          </div>
          <DialogPrimitive.Close
            aria-label="Close dialog"
            className="h-7 w-7 rounded-[8px] flex items-center justify-center text-[#6E6E73] hover:bg-black/[0.06] hover:text-[#1D1D1F] transition-colors cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" />
          </DialogPrimitive.Close>
        </div>
        <div className="p-5 overflow-y-auto flex-1">{children}</div>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
