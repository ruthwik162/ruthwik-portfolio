import * as React from "react";
import Link from "next/link";
import { CheckCircle2 } from "@/components/manage/ui/Icons";
import { cn } from "@/lib/manage/cn";
import { RecessedCard } from "./Card";

/**
 * Apple Enterprise inset-grouped table shell reusable across Manage workspaces.
 */
export function EnterpriseTable({
  className,
  nested = false,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { nested?: boolean }) {
  return (
    <RecessedCard nested={nested} className={className} {...props}>
      {children}
    </RecessedCard>
  );
}

/**
 * 12-column Apple uppercase subheader band.
 */
export function EnterpriseTableHead({
  className,
  hideOnMobile = true,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { hideOnMobile?: boolean }) {
  return (
    <div
      className={cn(
        hideOnMobile ? "hidden md:grid" : "grid",
        "grid-cols-12 items-center gap-2 bg-[#FBFBFD] border-b border-black/[0.05] px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.05em] text-[#86868B]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function EnterpriseTableBody({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("divide-y divide-black/[0.05] bg-white", className)} {...props}>
      {children}
    </div>
  );
}

interface EnterpriseTableRowProps extends React.HTMLAttributes<HTMLDivElement> {
  href?: string;
  padding?: "default" | "compact" | "none";
}

const ROW_PADDING = {
  default: "px-4 py-3",
  compact: "px-3.5 py-2.5",
  none: "",
} as const;

export function EnterpriseTableRow({
  href,
  padding = "default",
  className,
  children,
  ...props
}: EnterpriseTableRowProps) {
  const rowClasses = cn(
    "bg-white hover:bg-[#FAFAFC] transition-colors",
    ROW_PADDING[padding],
    className
  );

  if (href) {
    return (
      <Link href={href} className={cn("block", rowClasses)}>
        {children}
      </Link>
    );
  }

  return (
    <div className={rowClasses} {...props}>
      {children}
    </div>
  );
}

export function EnterpriseTableEmpty({
  title = "No items to show",
  subtitle,
  className,
}: {
  title?: string;
  subtitle?: string;
  className?: string;
}) {
  return (
    <div className={cn("px-4 py-8 text-center bg-white", className)}>
      <CheckCircle2 className="h-5 w-5 text-[#16A34A] mx-auto mb-1" />
      <p className="text-[12.5px] font-medium text-[#1D1D1F]">{title}</p>
      {subtitle ? <p className="text-[11.5px] text-[#86868B] mt-0.5">{subtitle}</p> : null}
    </div>
  );
}
