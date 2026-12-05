import * as React from "react";
import { cn } from "@/lib/manage/cn";

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "rounded-[18px] border border-dashed border-black/[0.1] bg-white px-6 py-10 text-center flex flex-col items-center justify-center gap-3",
        className
      )}
    >
      {icon ? (
        <div className="h-9 w-9 rounded-full bg-[#F7F7F8] border border-black/[0.06] flex items-center justify-center text-[#6E6E73]">
          {icon}
        </div>
      ) : null}
      <div className="space-y-1 max-w-[340px]">
        <p className="text-[14px] font-medium text-[#1D1D1F]">{title}</p>
        <p className="text-[13px] text-[#6E6E73]">{description}</p>
      </div>
      {action ? <div className="pt-1">{action}</div> : null}
    </div>
  );
}
