"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { format } from "date-fns";
import { ArrowUpRight, Briefcase, LayoutGrid, List, Plus, Search } from "@/components/manage/ui/Icons";
import { formatMoney } from "@/lib/manage/money";
import { useManageShell } from "@/components/manage/shell/ManageShellContext";
import { TopBarViewSwitcher } from "@/components/manage/shell/RightPanelSync";
import {
  Button,
  EmptyState,
  EnterpriseTable,
  EnterpriseTableBody,
  EnterpriseTableEmpty,
  EnterpriseTableHead,
  EnterpriseTableRow,
  Input,
  MetricStrip,
  MetricStripItem,
  RecessedCardHeader,
  SectionHeader,
  SectionRaiser,
  SegmentedControl,
  StatusChip,
  StatusDot,
  type StatusTone,
} from "@/components/manage/ui";
import { ProjectCreateStepper, type ClientOption } from "./ProjectCreateStepper";

export interface ProjectListItem {
  id: string;
  name: string;
  code: string | null;
  clientId: string;
  clientName: string;
  type: string;
  stage: string;
  status: string;
  priority: string;
  billingType: string;
  budgetMinor: number;
  invoicedMinor: number;
  paidMinor: number;
  currency: string;
  color: string;
  deadline: string | null;
  completedChecklist: number;
  totalChecklist: number;
}

const STATUS_TONE: Record<string, StatusTone> = {
  ACTIVE: "mint",
  PAUSED: "peach",
  COMPLETED: "sky",
  ARCHIVED: "neutral",
};

type ProjectStatusTab = "ALL" | "ACTIVE" | "PAUSED" | "COMPLETED" | "ARCHIVED";

export function ProjectsWorkspace({
  projects,
  clients,
}: {
  projects: ProjectListItem[];
  clients: ClientOption[];
}) {
  const searchParams = useSearchParams();
  const { href } = useManageShell();

  const [view, setView] = React.useState<"tiles" | "table">("tiles");
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<ProjectStatusTab>("ALL");
  const [createOpen, setCreateOpen] = React.useState(searchParams.get("new") === "1");
  const defaultClientId = searchParams.get("clientId");

  const activeProjects = projects.filter((p) => p.status === "ACTIVE");
  const totalBudgetMinor = projects.reduce((s, p) => s + p.budgetMinor, 0);
  const totalPaidMinor = projects.reduce((s, p) => s + p.paidMinor, 0);
  const totalOutstandingMinor = Math.max(0, totalBudgetMinor - totalPaidMinor);

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.clientName.toLowerCase().includes(q) ||
        (p.code?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [projects, search, statusFilter]);

  const viewPill = (
    <SegmentedControl
      size="xs"
      value={view}
      onChange={setView}
      options={[
        { id: "tiles", label: "Tiles", icon: <LayoutGrid className="h-3 w-3" /> },
        { id: "table", label: "List", icon: <List className="h-3 w-3" /> },
      ]}
    />
  );

  return (
    <div className="space-y-5 w-full">
      <TopBarViewSwitcher>{viewPill}</TopBarViewSwitcher>

      <SectionHeader
        title="Projects"
        subtitle="Delivery stages, onboarding checklists, milestones, and profitability."
        info="Portfolio of active retainers, product sprints, and fixed-scope engagements."
        icon={<Briefcase className="h-3.5 w-3.5" />}
        actions={
          <>
            <div className="lg:hidden">{viewPill}</div>
            <Button variant="primary" size="md" onClick={() => setCreateOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              <span>New project</span>
            </Button>
          </>
        }
      />

      <MetricStrip columns={4}>
        <MetricStripItem
          label="Active Projects"
          value={String(activeProjects.length)}
          info="Engagements currently in active delivery."
          badge={<StatusChip tone="mint">{projects.length} total</StatusChip>}
        />
        <MetricStripItem
          label="Total Contract Value"
          value={formatMoney(totalBudgetMinor, "INR", { compact: true })}
          info="Combined budgeted value across all studio projects."
        />
        <MetricStripItem
          label="Collected Revenue"
          value={formatMoney(totalPaidMinor, "INR", { compact: true })}
          info="Payments received and allocated across projects."
          badge={
            <StatusChip tone="sky">
              {totalBudgetMinor > 0 ? Math.round((totalPaidMinor / totalBudgetMinor) * 100) : 0}%
            </StatusChip>
          }
        />
        <MetricStripItem
          label="Remaining Scope"
          value={formatMoney(totalOutstandingMinor, "INR", { compact: true })}
          info="Remaining uncollected contract budget across projects."
        />
      </MetricStrip>

      <SectionRaiser />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { id: "ALL", label: "All", count: projects.length },
            { id: "ACTIVE", label: "Active", count: activeProjects.length },
            {
              id: "PAUSED",
              label: "Paused",
              count: projects.filter((p) => p.status === "PAUSED").length,
            },
            {
              id: "COMPLETED",
              label: "Completed",
              count: projects.filter((p) => p.status === "COMPLETED").length,
            },
          ]}
        />

        <div className="relative flex-1 min-w-[200px] max-w-[300px]">
          <Search className="h-3.5 w-3.5 text-[#9A9A96] absolute left-2.5 top-1/2 -translate-y-1/2" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter projects or clients..."
            className="pl-7"
          />
        </div>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={<Briefcase className="h-4 w-4" />}
          title="No projects yet"
          description="Create your first project to track stages, onboarding setup, milestones, and profitability."
          action={
            <Button variant="primary" size="md" onClick={() => setCreateOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              <span>Create project</span>
            </Button>
          }
        />
      ) : view === "tiles" ? (
        /* 4/5 ratio Overview-matched Apple elevated tiles */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {filtered.map((p) => {
            const pct =
              p.budgetMinor > 0 ? Math.min(100, Math.round((p.paidMinor / p.budgetMinor) * 100)) : 0;
            return (
              <Link
                key={p.id}
                href={href(`/manage/projects/${p.id}`)}
                className="group aspect-[4/5] rounded-[20px] border border-black/[0.07] bg-gradient-to-b from-white to-[#FBFBFD] flex flex-col justify-between overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.03),0_12px_32px_-16px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.95)] hover:-translate-y-0.5 hover:border-black/[0.13] hover:shadow-[0_6px_16px_rgba(0,0,0,0.05),0_20px_40px_-16px_rgba(0,0,0,0.12)] transition-all duration-300 [transition-timing-function:cubic-bezier(0.87,0,0.13,1)]"
              >
                <div className="p-4 md:p-5 flex-1 flex flex-col justify-between">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#6E6E73]">
                        <span
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: p.color }}
                        />
                        <span className="truncate">{p.code || p.type}</span>
                      </span>
                      <div className="flex items-center gap-1">
                        <StatusChip tone={STATUS_TONE[p.status] ?? "neutral"}>{p.status}</StatusChip>
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#86868B] opacity-0 -translate-x-0.5 transition-all duration-150 group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-[#1D1D1F]" />
                      </div>
                    </div>

                    <div>
                      <h2 className="text-[14.5px] font-semibold tracking-[-0.015em] text-[#1D1D1F] leading-snug line-clamp-2">
                        {p.name}
                      </h2>
                      <p className="text-[12px] text-[#6E6E73] mt-0.5 truncate">{p.clientName}</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <p className="text-[11px] font-medium text-[#86868B]">Budget</p>
                      <p className="text-[26px] font-semibold tracking-[-0.03em] text-[#1D1D1F] tabular-nums leading-tight">
                        {formatMoney(p.budgetMinor, p.currency, { compact: true })}
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] text-[#6E6E73]">
                        <span>{p.stage.replaceAll("_", " ")}</span>
                        <span className="tabular-nums font-medium text-[#1D1D1F]">
                          {pct}% paid
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#ECECF0] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#1D1D1F]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-black/[0.05] bg-[#F9F9FB] px-4 md:px-5 py-2.5 flex items-center justify-between gap-2 text-[11px] tabular-nums">
                  <span className="text-[#6E6E73] truncate">
                    {p.totalChecklist > 0
                      ? `${p.completedChecklist}/${p.totalChecklist} setup`
                      : p.billingType}
                  </span>
                  <span className="font-semibold text-[#1D1D1F] shrink-0">
                    {p.deadline ? format(new Date(p.deadline), "dd MMM") : "No deadline"}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <EnterpriseTable>
          <RecessedCardHeader>
            <span className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[#1D1D1F]">
              <StatusDot tone="mint" />
              <span>Studio Projects</span>
              <span className="text-[11px] text-[#86868B] tabular-nums">({filtered.length})</span>
            </span>
            <span className="text-[11px] text-[#86868B]">Click a row to inspect project</span>
          </RecessedCardHeader>

          {filtered.length === 0 ? (
            <EnterpriseTableEmpty title="No matching projects" />
          ) : (
            <>
              <EnterpriseTableHead>
                <span className="col-span-4">Project &amp; Client</span>
                <span className="col-span-2">Stage</span>
                <span className="col-span-2">Status</span>
                <span className="col-span-2 text-right">Budget</span>
                <span className="col-span-1 text-right">Paid</span>
                <span className="col-span-1 text-right">Due</span>
              </EnterpriseTableHead>
              <EnterpriseTableBody>
                {filtered.map((p) => (
                  <EnterpriseTableRow key={p.id} href={href(`/manage/projects/${p.id}`)}>
                    <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-2">
                      <div className="md:col-span-4 min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-2 w-2 rounded-full shrink-0"
                            style={{ backgroundColor: p.color }}
                          />
                          <p className="text-[13px] font-medium text-[#1D1D1F] truncate">
                            {p.name}
                          </p>
                        </div>
                        <p className="text-[11px] text-[#86868B] pl-4 truncate">{p.clientName}</p>
                      </div>

                      <div className="md:col-span-2">
                        <StatusChip tone="lilac">{p.stage.replaceAll("_", " ")}</StatusChip>
                      </div>

                      <div className="md:col-span-2">
                        <StatusChip tone={STATUS_TONE[p.status] ?? "neutral"}>{p.status}</StatusChip>
                      </div>

                      <span className="md:col-span-2 md:text-right text-[12.5px] font-semibold tabular-nums text-[#1D1D1F]">
                        {formatMoney(p.budgetMinor, p.currency)}
                      </span>

                      <span className="md:col-span-1 md:text-right text-[12px] tabular-nums text-[#6E6E73]">
                        {formatMoney(p.paidMinor, p.currency, { compact: true })}
                      </span>

                      <span className="md:col-span-1 md:text-right text-[11px] text-[#86868B] tabular-nums">
                        {p.deadline ? format(new Date(p.deadline), "dd MMM") : "—"}
                      </span>
                    </div>
                  </EnterpriseTableRow>
                ))}
              </EnterpriseTableBody>
            </>
          )}
        </EnterpriseTable>
      )}

      <ProjectCreateStepper
        open={createOpen}
        onOpenChange={setCreateOpen}
        clients={clients}
        defaultClientId={defaultClientId}
      />
    </div>
  );
}
