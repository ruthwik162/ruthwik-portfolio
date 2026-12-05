"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, CheckCircle2 } from "@/components/manage/ui/Icons";
import { cn } from "@/lib/manage/cn";
import { gsap, CARD_EASE, prefersReducedMotion } from "@/lib/manage/motion";
import { Button } from "./Button";
import { StatusChip, StatusDot, type StatusTone } from "./StatusChip";

export interface SpotlightItem {
  id: string;
  category: string;
  title: string;
  subtitle: string;
  badge: string;
  badgeTone: StatusTone;
  href: string;
}

interface PrioritySpotlightCardProps {
  headerTitle?: string;
  items: SpotlightItem[];
  emptyTitle?: string;
  emptySubtitle?: string;
  emptyActionLabel?: string;
  emptyActionHref?: string;
  ctaLabel?: string;
  className?: string;
}

/**
 * Reusable Manifest-style floating deck ("Your checklist | Task 1 of N") with GSAP slide animation.
 */
export function PrioritySpotlightCard({
  headerTitle = "Your checklist",
  items,
  emptyTitle = "All tasks up to date",
  emptySubtitle = "No urgent deadlines today.",
  emptyActionLabel = "Add task",
  emptyActionHref,
  ctaLabel = "Review & resolve",
  className,
}: PrioritySpotlightCardProps) {
  const cardBodyRef = React.useRef<HTMLDivElement | null>(null);
  const [index, setIndex] = React.useState(0);

  const safeIndex = items.length > 0 ? index % items.length : 0;
  const current = items[safeIndex] ?? null;

  const step = (delta: number) => {
    if (items.length <= 1) return;
    setIndex((prev) => (prev + delta + items.length) % items.length);
    if (!prefersReducedMotion() && cardBodyRef.current) {
      gsap.fromTo(
        cardBodyRef.current,
        { opacity: 0.35, y: delta > 0 ? 6 : -6 },
        { opacity: 1, y: 0, duration: 0.38, ease: CARD_EASE, clearProps: "transform" }
      );
    }
  };

  return (
    <div
      className={cn(
        "w-full max-w-[480px] rounded-[20px] border border-black/[0.07] ring-1 ring-black/[0.02] bg-white shadow-[0_2px_10px_rgba(0,0,0,0.04),0_20px_44px_-16px_rgba(0,0,0,0.1),inset_0_1px_0_rgba(255,255,255,0.96)] overflow-hidden text-left",
        className
      )}
    >
      <div className="bg-[#F9F9FB] border-b border-black/[0.05] px-4 py-2.5 flex items-center justify-between gap-2 text-[11px]">
        <span className="font-medium text-[#6E6E73]">{headerTitle}</span>
        <div className="flex items-center gap-1.5">
          <span className="text-[#86868B] tabular-nums">
            {items.length > 0 ? `Task ${safeIndex + 1} of ${items.length}` : "All clear"}
          </span>
          {items.length > 1 ? (
            <div className="inline-flex items-center gap-0.5 ml-1">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous checklist item"
                className="h-5 w-5 rounded-[6px] border border-black/[0.08] bg-white shadow-[0_1px_1px_rgba(0,0,0,0.03)] flex items-center justify-center text-[#6E6E73] hover:text-[#1D1D1F] cursor-pointer transition-colors"
              >
                <ChevronLeft className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next checklist item"
                className="h-5 w-5 rounded-[6px] border border-black/[0.08] bg-white shadow-[0_1px_1px_rgba(0,0,0,0.03)] flex items-center justify-center text-[#6E6E73] hover:text-[#1D1D1F] cursor-pointer transition-colors"
              >
                <ChevronRight className="h-3 w-3" />
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {items.length > 1 ? (
        <div className="h-[1.5px] w-full bg-[#EFEFEC]">
          <div
            className="h-full bg-[#1D1D1F] transition-[width] duration-400 [transition-timing-function:cubic-bezier(0.87,0,0.13,1)]"
            style={{ width: `${Math.round(((safeIndex + 1) / items.length) * 100)}%` }}
          />
        </div>
      ) : null}

      <div ref={cardBodyRef} className="p-4 bg-white">
        {current ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <StatusChip tone={current.badgeTone}>
                <StatusDot tone={current.badgeTone} />
                <span>{current.badge}</span>
              </StatusChip>
              <span className="text-[10.5px] uppercase tracking-[0.04em] text-[#86868B]">
                {current.category}
              </span>
            </div>

            <div className="flex items-end justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <p className="text-[14px] font-semibold text-[#1D1D1F] leading-snug truncate">
                  {current.title}
                </p>
                <p className="text-[12px] text-[#6E6E73] leading-snug line-clamp-2">
                  {current.subtitle}
                </p>
              </div>

              <Link href={current.href} className="shrink-0">
                <Button variant="subtle" size="sm">
                  <span>{ctaLabel}</span>
                  <span className="text-[9px]">▸</span>
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0" />
              <div>
                <p className="text-[13px] font-medium text-[#1D1D1F]">{emptyTitle}</p>
                <p className="text-[11.5px] text-[#86868B]">{emptySubtitle}</p>
              </div>
            </div>
            {emptyActionHref ? (
              <Link href={emptyActionHref}>
                <Button variant="subtle" size="sm">
                  <span>{emptyActionLabel}</span>
                  <span className="text-[9px]">▸</span>
                </Button>
              </Link>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
