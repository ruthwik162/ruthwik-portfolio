"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight } from "@/components/manage/ui/Icons";
import { cn } from "@/lib/manage/cn";
import {
  Card,
  EnterpriseTable,
  EnterpriseTableBody,
  EnterpriseTableHead,
  EnterpriseTableRow,
  InfoHint,
  SegmentedControl,
  StatusChip,
  type StatusTone,
} from "@/components/manage/ui";

export interface PipelineStageRow {
  key: string;
  label: string;
  tone: StatusTone;
  count: number;
}

export interface TopAccountRow {
  id: string;
  name: string;
  collectedFormatted: string;
  openFormatted: string;
  projectCount: number;
  href: string;
}

interface PipelineClientsCardProps {
  stages: PipelineStageRow[];
  totalClients: number;
  winRatePct: number;
  topAccounts: TopAccountRow[];
  clientsHref: string;
  className?: string;
}

export function PipelineClientsCard({
  stages,
  totalClients,
  winRatePct,
  topAccounts,
  clientsHref,
  className,
}: PipelineClientsCardProps) {
  const [tab, setTab] = React.useState<"funnel" | "accounts">("funnel");
  const maxCount = Math.max(...stages.map((s) => s.count), 1);

  return (
    <Card className={cn("flex flex-col justify-between space-y-4", className)}>
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <SegmentedControl
              value={tab}
              onChange={setTab}
              options={[
                { id: "funnel", label: "Pipeline" },
                { id: "accounts", label: "Top Accounts" },
              ]}
            />
            <InfoHint text="Client lead conversion funnel across stages and top revenue-generating accounts." />
          </div>

          <Link
            href={clientsHref}
            className="inline-flex items-center gap-1 rounded-[7px] bg-[#F2F2F5] px-2 py-1 text-[11px] font-medium text-[#1D1D1F] hover:bg-[#E7E7EC] transition-colors"
          >
            <span>Clients</span>
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>

        {tab === "funnel" ? (
          <EnterpriseTable nested>
            <EnterpriseTableHead hideOnMobile={false} className="bg-[#F9F9FB] px-3.5 py-2">
              <span className="col-span-5">Stage</span>
              <span className="col-span-5">Share</span>
              <span className="col-span-2 text-right">Qty</span>
            </EnterpriseTableHead>
            <EnterpriseTableBody>
              {stages.map((stage) => {
                const barPct =
                  stage.count > 0 ? Math.max(8, Math.round((stage.count / maxCount) * 100)) : 0;
                return (
                  <EnterpriseTableRow
                    key={stage.key}
                    href={clientsHref}
                    padding="compact"
                    className="grid grid-cols-12 items-center gap-2"
                  >
                    <div className="col-span-5">
                      <StatusChip tone={stage.tone}>{stage.label}</StatusChip>
                    </div>
                    <div className="col-span-5">
                      <div className="h-1.5 rounded-full bg-[#EFEFF2] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#1D1D1F] transition-all duration-300"
                          style={{ width: `${barPct}%` }}
                        />
                      </div>
                    </div>
                    <span className="col-span-2 text-right text-[12.5px] font-semibold text-[#1D1D1F] tabular-nums">
                      {stage.count}
                    </span>
                  </EnterpriseTableRow>
                );
              })}
            </EnterpriseTableBody>
          </EnterpriseTable>
        ) : topAccounts.length > 0 ? (
          <EnterpriseTable nested>
            <EnterpriseTableHead hideOnMobile={false} className="bg-[#F9F9FB] px-3.5 py-2">
              <span className="col-span-6">Account</span>
              <span className="col-span-3 text-right">Open</span>
              <span className="col-span-3 text-right">Collected</span>
            </EnterpriseTableHead>
            <EnterpriseTableBody>
              {topAccounts.map((acc) => (
                <EnterpriseTableRow
                  key={acc.id}
                  href={acc.href}
                  padding="compact"
                  className="group grid grid-cols-12 items-center gap-2"
                >
                  <div className="col-span-6 min-w-0">
                    <p className="text-[12.5px] font-medium text-[#1D1D1F] truncate">{acc.name}</p>
                    <p className="text-[10.5px] text-[#86868B]">
                      {acc.projectCount} project{acc.projectCount === 1 ? "" : "s"}
                    </p>
                  </div>
                  <span className="col-span-3 text-right text-[11.5px] text-[#6E6E73] tabular-nums">
                    {acc.openFormatted}
                  </span>
                  <div className="col-span-3 flex items-center justify-end gap-1">
                    <span className="text-[12.5px] font-semibold text-[#1D1D1F] tabular-nums">
                      {acc.collectedFormatted}
                    </span>
                    <ArrowUpRight className="h-3 w-3 text-[#86868B] opacity-0 group-hover:opacity-100 group-hover:text-[#1D1D1F]" />
                  </div>
                </EnterpriseTableRow>
              ))}
            </EnterpriseTableBody>
          </EnterpriseTable>
        ) : (
          <div className="rounded-[14px] border border-black/[0.06] bg-[#F9F9FB] px-4 py-7 text-center">
            <p className="text-[12px] text-[#86868B]">No client revenue recorded yet.</p>
          </div>
        )}
      </div>

      <div className="pt-2.5 border-t border-black/[0.05] flex items-center justify-between text-[11px] tabular-nums">
        <span className="text-[#86868B]">{totalClients} total accounts</span>
        <span className="font-semibold text-[#1D1D1F]">Win rate {winRatePct}%</span>
      </div>
    </Card>
  );
}
