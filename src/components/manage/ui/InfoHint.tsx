"use client";

import * as React from "react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { Info } from "@/components/manage/ui/Icons";
import { cn } from "@/lib/manage/cn";
import { useManagePortalContainer } from "./PortalContainer";

interface InfoHintProps {
  text: string;
  className?: string;
}

export function InfoHint({ text, className }: InfoHintProps) {
  const portalContainer = useManagePortalContainer();

  return (
    <Tooltip.Provider delayDuration={150}>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <button
            type="button"
            aria-label={text}
            className={cn(
              "inline-flex h-4 w-4 items-center justify-center rounded-full text-[#B0B0AC] hover:text-[#6B6B68] hover:bg-[#F3F3F1] transition-colors cursor-help shrink-0",
              className
            )}
          >
            <Info className="h-3.5 w-3.5" />
          </button>
        </Tooltip.Trigger>
        <Tooltip.Portal container={portalContainer ?? undefined}>
          <Tooltip.Content
            sideOffset={6}
            className="z-50 max-w-[240px] rounded-[10px] border border-[#EAEAEA] bg-white px-2.5 py-1.5 text-[11.5px] leading-snug text-[#4A4A47] shadow-[var(--m-shadow-popover)]"
          >
            {text}
            <Tooltip.Arrow className="fill-white" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}
