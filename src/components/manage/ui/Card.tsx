import * as React from "react";
import Link from "next/link";
import { ArrowUpRight } from "@/components/manage/ui/Icons";
import { cn } from "@/lib/manage/cn";
import { InfoHint } from "./InfoHint";
import { StatusChip, type StatusTone } from "./StatusChip";

export function Card({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-[20px] border border-black/[0.07] bg-white p-5 md:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03),0_12px_32px_-16px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.95)] transition-[border-color,box-shadow] duration-200",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/**
 * Flush Apple surface container for inset-grouped headers, footers, and tables.
 */
export function RecessedCard({
  className,
  nested = false,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { nested?: boolean }) {
  return (
    <div
      className={cn(
        nested
          ? "rounded-[14px] border border-black/[0.06] bg-white overflow-hidden"
          : "rounded-[20px] border border-black/[0.07] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03),0_12px_32px_-16px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.95)] overflow-hidden",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function RecessedCardHeader({
  className,
  unpadded = false,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { unpadded?: boolean }) {
  return (
    <div
      className={cn(
        "bg-[#F9F9FB] border-b border-black/[0.06]",
        !unpadded && "px-4 py-2.5 flex items-center justify-between gap-2 text-[12px]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function RecessedCardFooter({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "bg-[#F9F9FB] border-t border-black/[0.05] px-4 md:px-5 py-2.5 flex items-center justify-between gap-2 text-[11px]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/**
 * 4-column (or 3-column) hairline-divided horizontal executive pulse strip.
 */
export function MetricStrip({
  columns = 4,
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { columns?: 2 | 3 | 4 }) {
  const colsClass =
    columns === 2
      ? "grid-cols-1 sm:grid-cols-2 md:divide-x"
      : columns === 3
        ? "grid-cols-1 md:grid-cols-3 md:divide-x"
        : "grid-cols-2 md:grid-cols-4 md:divide-x";

  return (
    <div
      className={cn(
        "grid divide-y md:divide-y-0 divide-black/[0.06] rounded-[20px] border border-black/[0.07] bg-gradient-to-b from-white to-[#FBFBFD] shadow-[0_1px_2px_rgba(0,0,0,0.03),0_12px_32px_-16px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.95)] overflow-hidden",
        colsClass,
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export interface MetricStripItemProps {
  label: string;
  value: string;
  info?: string;
  badge?: React.ReactNode;
  trailing?: React.ReactNode;
  className?: string;
}

export function MetricStripItem({
  label,
  value,
  info,
  badge,
  trailing,
  className,
}: MetricStripItemProps) {
  return (
    <div className={cn("px-4 py-3 flex items-center justify-between gap-2", className)}>
      <div className="min-w-0">
        <div className="flex items-center gap-1">
          <p className="text-[11px] font-medium text-[#86868B] truncate">{label}</p>
          {info ? <InfoHint text={info} /> : null}
        </div>
        <p className="text-[15px] font-semibold tracking-[-0.02em] text-[#1D1D1F] tabular-nums mt-0.5 truncate">
          {value}
        </p>
      </div>
      {badge ? <div className="shrink-0">{badge}</div> : null}
      {trailing ? (
        <div className="text-[11px] text-[#6E6E73] tabular-nums text-right shrink-0">
          {trailing}
        </div>
      ) : null}
    </div>
  );
}

export interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  info?: string;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

export function SectionHeader({
  title,
  subtitle,
  info,
  icon,
  actions,
  className,
}: SectionHeaderProps) {
  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-3", className)}>
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          {icon ? (
            <span className="h-6 w-6 rounded-full bg-[#F7F7F7] border border-black/[0.06] flex items-center justify-center text-[#1D1D1F] shrink-0">
              {icon}
            </span>
          ) : null}
          <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[#1D1D1F] truncate">
            {title}
          </h2>
          {info ? <InfoHint text={info} /> : null}
        </div>
        {subtitle ? (
          <p className="text-[12px] text-[#86868B] mt-0.5">{subtitle}</p>
        ) : null}
      </div>
      {actions ? <div className="flex items-center gap-1.5 flex-wrap">{actions}</div> : null}
    </div>
  );
}

export function SectionRaiser({ className }: { className?: string }) {
  return <div className={cn("manage-raiser", className)} />;
}

export type KpiAccent = "emerald" | "sky" | "rose" | "violet" | "amber" | "neutral";

const ACCENT_WELL: Record<KpiAccent, string> = {
  emerald: "bg-[#ECFDF5] border-[#D1FAE5] text-[#059669]",
  sky: "bg-[#EFF6FF] border-[#DBEAFE] text-[#2563EB]",
  rose: "bg-[#FFF1F2] border-[#FFE4E6] text-[#E11D48]",
  violet: "bg-[#F5F3FF] border-[#EDE9FE] text-[#7C3AED]",
  amber: "bg-[#FFFBEB] border-[#FEF3C7] text-[#D97706]",
  neutral: "bg-[#F7F7F7] border-[#EAEAEA] text-[#252525]",
};

export interface KpiTileProps {
  label: string;
  info?: string;
  value: string;
  sublabel?: string;
  delta?: string;
  deltaTone?: StatusTone;
  accent?: KpiAccent;
  icon?: React.ReactNode;
  href?: string;
  sparkline?: number[];
  metaLeft?: string;
  metaRight?: string;
  className?: string;
}

/**
 * KPI / metric tile locked to 4/5 aspect ratio per workspace design rule.
 */
export function KpiTile({
  label,
  info,
  value,
  sublabel,
  delta,
  deltaTone = "mint",
  accent = "neutral",
  icon,
  href,
  sparkline,
  metaLeft,
  metaRight,
  className,
}: KpiTileProps) {
  const maxSpark = sparkline && sparkline.length > 0 ? Math.max(...sparkline, 1) : 1;

  const inner = (
    <div
      className={cn(
        "group aspect-[4/5] w-full rounded-[20px] border border-black/[0.07] bg-gradient-to-b from-white to-[#FBFBFD] flex flex-col justify-between overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.03),0_12px_32px_-16px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.95)] transition-all duration-300 [transition-timing-function:cubic-bezier(0.87,0,0.13,1)]",
        href &&
          "hover:-translate-y-0.5 hover:border-black/[0.13] hover:shadow-[0_6px_16px_rgba(0,0,0,0.05),0_20px_40px_-16px_rgba(0,0,0,0.12)]",
        className
      )}
    >
      {/* Top & Body on crisp Apple surface */}
      <div className="p-4 md:p-5 flex-1 flex flex-col justify-between">
        <div className="flex items-start justify-between gap-2">
          <div
            className={cn(
              "h-8 w-8 rounded-full border ring-2 ring-white flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105",
              ACCENT_WELL[accent]
            )}
          >
            {icon}
          </div>
          <div className="flex items-center gap-1">
            {delta ? <StatusChip tone={deltaTone}>{delta}</StatusChip> : null}
            {href ? (
              <ArrowUpRight className="h-3.5 w-3.5 text-[#86868B] opacity-0 -translate-x-0.5 transition-all duration-150 group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-[#1D1D1F]" />
            ) : null}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-1.5">
            <p className="text-[12px] font-medium text-[#6E6E73] leading-snug">{label}</p>
            {info ? <InfoHint text={info} /> : null}
          </div>

          <p className="text-[30px] xl:text-[38px] font-semibold tracking-[-0.035em] leading-[1.02] text-[#1D1D1F] tabular-nums">
            {value}
          </p>

          {sublabel ? (
            <p className="text-[11px] text-[#86868B] leading-tight">{sublabel}</p>
          ) : null}

          {sparkline && sparkline.length > 0 ? (
            <div className="flex items-end gap-1 h-5 pt-1" aria-hidden="true">
              {sparkline.map((pt, idx) => {
                const pct = Math.max(14, Math.round((pt / maxSpark) * 100));
                const isLast = idx === sparkline.length - 1;
                return (
                  <span
                    key={idx}
                    className={cn(
                      "flex-1 rounded-t-[3px] rounded-b-[1px] transition-all duration-200",
                      isLast ? "bg-[#1D1D1F]" : "bg-[#E5E5EA] group-hover:bg-[#D1D1D6]"
                    )}
                    style={{ height: `${pct}%` }}
                  />
                );
              })}
            </div>
          ) : null}
        </div>
      </div>

      {/* Seamless Apple #F9F9FB recessed footer bar */}
      {metaLeft || metaRight ? (
        <div className="border-t border-black/[0.05] bg-[#F9F9FB] px-4 md:px-5 py-2.5 flex items-center justify-between gap-2 text-[11px] tabular-nums">
          <span className="text-[#6E6E73] truncate">{metaLeft}</span>
          <span className="font-semibold text-[#1D1D1F] shrink-0">{metaRight}</span>
        </div>
      ) : null}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block rounded-[20px]">
        {inner}
      </Link>
    );
  }
  return inner;
}
