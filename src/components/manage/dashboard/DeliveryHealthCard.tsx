"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, CircleDot } from "@/components/manage/ui/Icons";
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
} from "@/components/manage/ui";

export interface DeliveryProjectRow {
  id: string;
  name: string;
  clientLabel: string;
  color: string;
  stageLabel: string;
  budgetFormatted: string;
  loggedHoursLabel: string;
  doneTasks: number;
  totalTasks: number;
  pct: number;
  nextMilestoneTitle: string | null;
  daysLeft: number | null;
  href: string;
}

export interface UpcomingMilestoneRow {
  id: string;
  title: string;
  projectName: string;
  projectColor: string;
  dueLabel: string;
  amountFormatted: string;
  statusLabel: string;
  overdue: boolean;
  href: string;
}

interface DeliveryHealthCardProps {
  projects: DeliveryProjectRow[];
  milestones: UpcomingMilestoneRow[];
  allProjectsHref: string;
  className?: string;
}

type DeliveryTab = "active" | "at_risk" | "milestones";

export function DeliveryHealthCard({
  projects,
  milestones,
  allProjectsHref,
  className,
}: DeliveryHealthCardProps) {
  const [tab, setTab] = React.useState<DeliveryTab>("active");

  const atRiskProjects = projects.filter(
    (p) => p.daysLeft !== null && p.daysLeft <= 7
  );
  const displayedProjects = tab === "at_risk" ? atRiskProjects : projects;

  return (
    <Card className={cn("flex flex-col justify-between space-y-4", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="text-[14.5px] font-semibold tracking-[-0.015em] text-[#252525]">
                Delivery &amp; Milestones
              </h2>
              <InfoHint text="Track contract budgets, logged hours, task completion velocity, and upcoming milestone dates." />
            </div>
            <p className="text-[12px] text-[#9A9A96]">
              Budget, hours, task velocity &amp; upcoming deliverables
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <SegmentedControl
            value={tab}
            onChange={setTab}
            options={[
              { id: "active", label: "Active", count: projects.length },
              { id: "at_risk", label: "At Risk", count: atRiskProjects.length },
              { id: "milestones", label: "Milestones", count: milestones.length },
            ]}
          />

          <Link
            href={allProjectsHref}
            className="inline-flex items-center gap-1 rounded-[7px] bg-[#F2F2F5] px-2 py-1 text-[11px] font-medium text-[#1D1D1F] hover:bg-[#E7E7EC] transition-colors"
          >
            <span>All projects</span>
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      </div>

      {tab !== "milestones" ? (
        displayedProjects.length > 0 ? (
          <EnterpriseTable nested>
            <EnterpriseTableHead className="bg-[#F9F9FB] py-2">
              <span className="col-span-5">Project &amp; Client</span>
              <span className="col-span-2">Budget / Time</span>
              <span className="col-span-3">Progress</span>
              <span className="col-span-2 text-right">Timeline</span>
            </EnterpriseTableHead>

            <EnterpriseTableBody>
              {displayedProjects.map((p) => (
                <EnterpriseTableRow
                  key={p.id}
                  href={p.href}
                  className="group grid grid-cols-1 md:grid-cols-12 items-center gap-2.5 md:gap-2"
                >
                  {/* Project & Client */}
                  <div className="md:col-span-5 flex items-center gap-2.5 min-w-0">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: p.color }}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[13px] font-medium text-[#1D1D1F] truncate">
                          {p.name}
                        </span>
                        <span className="hidden sm:inline-flex rounded-full bg-[#F2F2F5] px-1.5 py-0.5 text-[9.5px] font-medium text-[#6E6E73] shrink-0">
                          {p.stageLabel}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#86868B] truncate">
                        {p.clientLabel}
                        {p.nextMilestoneTitle ? ` · Next: ${p.nextMilestoneTitle}` : ""}
                      </p>
                    </div>
                  </div>

                  {/* Budget & Logged Time */}
                  <div className="md:col-span-2 flex md:flex-col items-center md:items-start gap-2 md:gap-0 text-[11.5px] tabular-nums">
                    <span className="font-medium text-[#1D1D1F]">{p.budgetFormatted}</span>
                    <span className="text-[#86868B]">{p.loggedHoursLabel}</span>
                  </div>

                  {/* Velocity & Slim Progress Bar */}
                  <div className="md:col-span-3 flex items-center gap-2.5">
                    <div className="flex-1 h-1.5 rounded-full bg-[#EFEFF2] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#1D1D1F] transition-all duration-300"
                        style={{ width: `${p.pct}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-medium text-[#1D1D1F] tabular-nums shrink-0">
                      {p.doneTasks}/{p.totalTasks}
                    </span>
                  </div>

                  {/* Timeline Chip & Chevron */}
                  <div className="md:col-span-2 flex items-center justify-between md:justify-end gap-1.5 shrink-0">
                    {p.daysLeft !== null ? (
                      <StatusChip
                        tone={p.daysLeft < 0 ? "rose" : p.daysLeft <= 7 ? "peach" : "neutral"}
                      >
                        {p.daysLeft < 0 ? `${Math.abs(p.daysLeft)}d overdue` : `${p.daysLeft}d left`}
                      </StatusChip>
                    ) : (
                      <span className="text-[11px] text-[#86868B]">Ongoing</span>
                    )}
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#86868B] opacity-0 group-hover:opacity-100 group-hover:text-[#1D1D1F] transition-opacity" />
                  </div>
                </EnterpriseTableRow>
              ))}
            </EnterpriseTableBody>
          </EnterpriseTable>
        ) : (
          <div className="rounded-[14px] border border-black/[0.06] bg-[#F9F9FB] px-4 py-8 text-center">
            <p className="text-[12.5px] font-medium text-[#1D1D1F]">No projects at risk</p>
            <p className="text-[11.5px] text-[#86868B] mt-0.5">
              All active project deadlines are more than 7 days away.
            </p>
          </div>
        )
      ) : milestones.length > 0 ? (
        <div className="relative pl-5 space-y-1">
          {/* Vertical stepper connector line matching Image 1 */}
          <div
            aria-hidden="true"
            className="absolute left-[11px] top-3 bottom-3 w-px bg-[#EAEAEA]"
          />
          {milestones.map((m, idx) => (
            <Link
              key={m.id}
              href={m.href}
              className="group relative flex items-center justify-between gap-3 py-2.5 px-2.5 rounded-[10px] hover:bg-[#FAFAFA] transition-colors"
            >
              <span
                aria-hidden="true"
                className="absolute -left-[18px] top-1/2 -translate-y-1/2 h-5 w-5 rounded-full bg-white border border-[#EAEAEA] flex items-center justify-center"
              >
                {idx === 0 ? (
                  <CircleDot className="h-3.5 w-3.5 text-[#D97706]" />
                ) : m.overdue ? (
                  <CircleDot className="h-3.5 w-3.5 text-[#E11D48]" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#9A9A96]" />
                )}
              </span>

              <div className="min-w-0">
                <p className="text-[13px] font-medium text-[#252525] truncate">{m.title}</p>
                <p className="text-[11.5px] text-[#9A9A96] truncate">
                  {m.projectName} · {m.dueLabel}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[12.5px] font-semibold text-[#252525] tabular-nums">
                  {m.amountFormatted}
                </span>
                <StatusChip tone={m.overdue ? "rose" : "neutral"}>{m.statusLabel}</StatusChip>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-[12px] border border-[#EBEBE8] bg-[#F5F5F3]/50 px-4 py-8 text-center">
          <p className="text-[12.5px] font-medium text-[#252525]">No upcoming milestones</p>
        </div>
      )}
    </Card>
  );
}
