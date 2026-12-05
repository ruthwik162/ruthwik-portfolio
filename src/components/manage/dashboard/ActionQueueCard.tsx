"use client";

import * as React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Loader,
  CalendarDays,
  ArrowUpRight,
} from "@/components/manage/ui/Icons";
import { cn } from "@/lib/manage/cn";
import { Card } from "@/components/manage/ui/Card";
import { InfoHint } from "@/components/manage/ui/InfoHint";
import { StatusChip, type StatusTone } from "@/components/manage/ui/StatusChip";

export type ActionQueueCategory = "tasks" | "invoices" | "clients" | "meetings";

export interface ActionQueueItem {
  id: string;
  category: ActionQueueCategory;
  title: string;
  subtitle: string;
  badge: string;
  badgeTone: StatusTone;
  href: string;
  accentColor?: string;
}

interface ActionQueueCardProps {
  items: ActionQueueItem[];
  counts: {
    tasks: number;
    invoices: number;
    clients: number;
    meetings: number;
  };
  dateLabel: string;
}

type FilterTab = "all" | ActionQueueCategory;

function RowStatusIcon({ tone, category }: { tone: StatusTone; category: ActionQueueCategory }) {
  if (tone === "mint") {
    return <CheckCircle2 className="h-4 w-4 text-[#10B981] shrink-0" />;
  }
  if (tone === "rose") {
    return <AlertCircle className="h-4 w-4 text-[#E11D48] shrink-0" />;
  }
  if (tone === "peach") {
    return <Loader className="h-4 w-4 text-[#D97706] shrink-0" />;
  }
  if (category === "meetings" || tone === "sky") {
    return <CalendarDays className="h-4 w-4 text-[#2563EB] shrink-0" />;
  }
  return <Loader className="h-4 w-4 text-[#9A9A96] shrink-0" />;
}

export function ActionQueueCard({ items, counts, dateLabel }: ActionQueueCardProps) {
  const [filter, setFilter] = React.useState<FilterTab>("all");
  const [expandedId, setExpandedId] = React.useState<string | null>(items[0]?.id ?? null);

  const filtered = filter === "all" ? items : items.filter((i) => i.category === filter);

  const tabs: { id: FilterTab; label: string; count: number }[] = [
    { id: "all", label: "All", count: items.length },
    { id: "invoices", label: "Invoices", count: counts.invoices },
    { id: "tasks", label: "Tasks", count: counts.tasks },
    { id: "clients", label: "Clients", count: counts.clients },
    { id: "meetings", label: "Meetings", count: counts.meetings },
  ];

  return (
    <Card className="lg:col-span-5 p-0 overflow-hidden flex flex-col justify-between">
      <div>
        {/* Card Header */}
        <div className="px-5 pt-5 pb-3.5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <h2 className="text-[14.5px] font-semibold tracking-[-0.015em] text-[#252525]">
                Action Queue
              </h2>
              <InfoHint text="Live items due today or overdue across invoices, workflow tasks, client follow-ups, and calendar meetings." />
            </div>
            <span className="rounded-full bg-[#F7F7F7] border border-[#EAEAEA] px-2.5 py-0.5 text-[11px] font-medium text-[#6B6B68]">
              {dateLabel}
            </span>
          </div>

          {/* Tiny Segmented Filter Pills */}
          <div className="flex items-center gap-1 flex-wrap">
            {tabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setFilter(tab.id);
                    const nextList = tab.id === "all" ? items : items.filter((i) => i.category === tab.id);
                    setExpandedId(nextList[0]?.id ?? null);
                  }}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium border transition-all duration-150 cursor-pointer",
                    active
                      ? "bg-[#252525] text-white border-[#252525]"
                      : "bg-[#FAFAFA] text-[#6B6B68] border-[#EAEAEA] hover:text-[#252525] hover:border-[#D4D4CE]"
                  )}
                >
                  <span>{tab.label}</span>
                  <span
                    className={cn(
                      "tabular-nums text-[10px]",
                      active ? "text-white/75" : "text-[#9A9A96]"
                    )}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* AlignUI-style Expandable Accordion Rows */}
        {filtered.length > 0 ? (
          <div className="border-t border-[#EFEFEF] divide-y divide-[#EFEFEF]">
            {filtered.slice(0, 6).map((item) => {
              const isOpen = expandedId === item.id;
              return (
                <div
                  key={item.id}
                  className={cn(
                    "transition-colors",
                    isOpen ? "bg-[#FFFFFF]" : "bg-[#FAFAFA]/60 hover:bg-[#FFFFFF]"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : item.id)}
                    className="w-full px-5 py-3 flex items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <RowStatusIcon tone={item.badgeTone} category={item.category} />
                      <span className="text-[13px] font-medium text-[#252525] truncate">
                        {item.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <StatusChip tone={item.badgeTone}>{item.badge}</StatusChip>
                      {isOpen ? (
                        <ChevronUp className="h-3.5 w-3.5 text-[#9A9A96]" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5 text-[#9A9A96]" />
                      )}
                    </div>
                  </button>

                  {isOpen ? (
                    <div className="px-5 pb-3.5 pl-11.5 flex items-center justify-between gap-3">
                      <p className="text-[12px] text-[#6B6B68] leading-snug">{item.subtitle}</p>
                      <Link
                        href={item.href}
                        className="inline-flex items-center gap-1 rounded-[7px] border border-[#EAEAEA] bg-[#FAFAFA] px-2 py-0.5 text-[11px] font-medium text-[#252525] hover:bg-[#252525] hover:text-white hover:border-[#252525] transition-colors shrink-0"
                      >
                        <span>Open</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="border-t border-[#EFEFEF] bg-[#FAFAFA] px-5 py-8 text-center">
            <CheckCircle2 className="h-5 w-5 text-[#10B981] mx-auto mb-1.5" />
            <p className="text-[12.5px] font-medium text-[#252525]">All clear</p>
            <p className="text-[11.5px] text-[#9A9A96] mt-0.5">
              Nothing pending for this queue filter.
            </p>
          </div>
        )}
      </div>

      {/* Recessed Footer */}
      <div className="border-t border-[#EFEFEF] bg-[#FAFAFA] px-5 py-2.5 flex items-center justify-between text-[11px] text-[#9A9A96]">
        <span>Showing {Math.min(filtered.length, 6)} of {filtered.length}</span>
        <span className="text-[#6B6B68]">Click row to expand</span>
      </div>
    </Card>
  );
}
