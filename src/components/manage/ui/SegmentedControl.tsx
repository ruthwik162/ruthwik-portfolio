"use client";

import * as React from "react";
import { cn } from "@/lib/manage/cn";
import { gsap, PRIME, prefersReducedMotion } from "@/lib/manage/motion";

export interface SegmentedOption<T extends string> {
  id: T;
  label: string;
  count?: number;
  icon?: React.ReactNode;
}

interface SegmentedControlProps<T extends string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: "sm" | "xs";
  variant?: "capsule" | "pill" | "underline";
  className?: string;
}

/**
 * White hairline capsule switcher with a GSAP PRIME-animated obsidian pill slider ("capsule", default),
 * compact range micro-toggle ("pill") for 3M / 6M controls, or minimal editorial underline ("underline").
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  size = "sm",
  variant = "capsule",
  className,
}: SegmentedControlProps<T>) {
  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const indicatorRef = React.useRef<HTMLSpanElement | null>(null);
  const initializedRef = React.useRef(false);

  const syncIndicator = React.useCallback((animate: boolean) => {
    const track = trackRef.current;
    const indicator = indicatorRef.current;
    if (!track || !indicator) return;

    const activeBtn = track.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
    if (!activeBtn) {
      gsap.set(indicator, { opacity: 0 });
      return;
    }

    const targetX = activeBtn.offsetLeft;
    const targetW = activeBtn.offsetWidth;

    if (!animate || !initializedRef.current || prefersReducedMotion()) {
      gsap.set(indicator, { x: targetX, width: targetW, opacity: 1 });
      initializedRef.current = true;
      return;
    }

    gsap.to(indicator, {
      x: targetX,
      width: targetW,
      opacity: 1,
      duration: 0.42,
      ease: PRIME,
      overwrite: "auto",
    });
  }, []);

  React.useLayoutEffect(() => {
    if (variant !== "capsule") return;
    syncIndicator(initializedRef.current);
  }, [value, options.length, size, variant, syncIndicator]);

  React.useEffect(() => {
    if (variant !== "capsule" || !trackRef.current) return;
    const ro = new ResizeObserver(() => syncIndicator(false));
    ro.observe(trackRef.current);
    return () => ro.disconnect();
  }, [variant, syncIndicator]);

  if (variant === "pill") {
    return (
      <div
        role="tablist"
        className={cn(
          "inline-flex items-center gap-0.5 rounded-full border border-black/[0.08] bg-white p-[2.5px] shadow-[0_1px_2px_rgba(0,0,0,0.03)]",
          className
        )}
      >
        {options.map((opt) => {
          const active = value === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(opt.id)}
              className={cn(
                "inline-flex items-center gap-1 rounded-full font-medium transition-all duration-200 [transition-timing-function:cubic-bezier(0.87,0,0.13,1)] cursor-pointer select-none whitespace-nowrap",
                size === "xs" ? "h-[22px] px-2 text-[10.5px]" : "h-6 px-2.5 text-[11.5px]",
                active
                  ? "bg-[#1D1D1F] text-white shadow-[0_1px_2px_rgba(0,0,0,0.16)]"
                  : "text-[#6E6E73] hover:text-[#1D1D1F]"
              )}
            >
              {opt.icon ? <span className="shrink-0">{opt.icon}</span> : null}
              <span>{opt.label}</span>
              {opt.count !== undefined ? (
                <span
                  className={cn(
                    "tabular-nums text-[10px]",
                    active ? "text-white/75" : "text-[#86868B]"
                  )}
                >
                  {opt.count}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    );
  }

  if (variant === "underline") {
    return (
      <div
        role="tablist"
        className={cn(
          "inline-flex items-center border-b border-black/[0.06] max-w-full overflow-x-auto",
          size === "xs" ? "gap-3.5" : "gap-5",
          className
        )}
      >
        {options.map((opt) => {
          const active = value === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(opt.id)}
              className={cn(
                "relative inline-flex items-center gap-1.5 font-medium transition-colors duration-200 cursor-pointer select-none whitespace-nowrap pb-2",
                size === "xs" ? "text-[11px]" : "text-[12px]",
                active ? "text-[#1D1D1F]" : "text-[#86868B] hover:text-[#1D1D1F]"
              )}
            >
              {opt.icon ? <span className="shrink-0">{opt.icon}</span> : null}
              <span>{opt.label}</span>
              {opt.count !== undefined ? (
                <span
                  className={cn(
                    "inline-flex items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] leading-none tabular-nums transition-colors",
                    active ? "bg-[#1D1D1F] text-white" : "bg-[#F2F2F5] text-[#6E6E73]"
                  )}
                >
                  {opt.count}
                </span>
              ) : null}
              <span
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-[#1D1D1F] transition-all duration-300 [transition-timing-function:cubic-bezier(0.87,0,0.13,1)]",
                  active ? "opacity-100 scale-x-100" : "opacity-0 scale-x-50"
                )}
              />
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      ref={trackRef}
      role="tablist"
      className={cn(
        "relative inline-flex items-center gap-0.5 rounded-full border border-black/[0.08] bg-white p-[3px] shadow-[0_1px_2px_rgba(0,0,0,0.03),0_2px_8px_-4px_rgba(0,0,0,0.05)] max-w-full overflow-x-auto",
        className
      )}
    >
      <span
        ref={indicatorRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-[3px] bottom-[3px] left-0 rounded-full bg-[#1D1D1F] shadow-[0_1px_3px_rgba(0,0,0,0.18),inset_0_1px_0_rgba(255,255,255,0.14)] opacity-0"
      />
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className={cn(
              "relative z-10 inline-flex items-center gap-1.5 rounded-full font-medium transition-colors duration-200 cursor-pointer select-none whitespace-nowrap",
              size === "xs"
                ? "h-6 px-2.5 text-[11px]"
                : "h-[26px] px-3 text-[12px]",
              active ? "text-white" : "text-[#6E6E73] hover:text-[#1D1D1F]"
            )}
          >
            {opt.icon ? (
              <span
                className={cn(
                  "shrink-0 transition-colors duration-200",
                  active ? "text-[#4ADE80]" : "text-[#86868B]"
                )}
              >
                {opt.icon}
              </span>
            ) : null}
            <span>{opt.label}</span>
            {opt.count !== undefined ? (
              <span
                className={cn(
                  "inline-flex items-center justify-center rounded-full px-1.5 py-0.5 text-[9.5px] leading-none tabular-nums transition-colors duration-200",
                  active
                    ? "bg-white/[0.18] text-white"
                    : "bg-[#F3F3F5] text-[#6E6E73]"
                )}
              >
                {opt.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
