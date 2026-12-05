import * as React from "react";
import { cn } from "@/lib/manage/cn";

export type StatusTone = "peach" | "mint" | "sky" | "rose" | "lilac" | "neutral";

const TONE_CLASSES: Record<StatusTone, string> = {
  peach: "bg-[#FFF4EB] text-[#9A4218] ring-1 ring-inset ring-[#F5D0B5]/70",
  mint: "bg-[#ECFDF5] text-[#116B43] ring-1 ring-inset ring-[#A7F3D0]/80",
  sky: "bg-[#EFF6FF] text-[#1D4ED8] ring-1 ring-inset ring-[#BFDBFE]/80",
  rose: "bg-[#FFF1F2] text-[#BE123C] ring-1 ring-inset ring-[#FECDD3]/80",
  lilac: "bg-[#F5F3FF] text-[#5B21B6] ring-1 ring-inset ring-[#DDD6FE]/80",
  neutral: "bg-[#F4F4F6] text-[#515154] ring-1 ring-inset ring-black/[0.06]",
};

const DOT_CLASSES: Record<StatusTone, string> = {
  peach: "bg-[#D97706]",
  mint: "bg-[#16A34A]",
  sky: "bg-[#2563EB]",
  rose: "bg-[#E11D48]",
  lilac: "bg-[#7C3AED]",
  neutral: "bg-[#86868B]",
};

export interface StatusDotProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: StatusTone;
}

export function StatusDot({ tone = "neutral", className, ...props }: StatusDotProps) {
  return (
    <span
      className={cn("inline-block h-2 w-2 rounded-full shrink-0", DOT_CLASSES[tone], className)}
      {...props}
    />
  );
}

export interface StatusChipProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: StatusTone;
}

export function StatusChip({ tone = "neutral", className, children, ...props }: StatusChipProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium leading-none whitespace-nowrap",
        TONE_CLASSES[tone],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
