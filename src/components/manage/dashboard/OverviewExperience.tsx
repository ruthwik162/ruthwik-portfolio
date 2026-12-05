"use client";

import * as React from "react";
import Link from "next/link";
import {
  Activity,
  ChevronDown,
  ChevronUp,
  Plus,
  IndianRupee,
  Clock,
  AlertCircle,
  Briefcase,
} from "@/components/manage/ui/Icons";
import { cn } from "@/lib/manage/cn";
import {
  gsap,
  useGSAP,
  ScrollTrigger,
  PRIME,
  PRIME_DURATION,
  CARD_EASE,
  MASK_EASE,
  ONCE,
  prefersReducedMotion,
} from "@/lib/manage/motion";
import { useManageShell } from "@/components/manage/shell/ManageShellContext";
import {
  Button,
  EnterpriseTable,
  EnterpriseTableBody,
  EnterpriseTableEmpty,
  EnterpriseTableHead,
  EnterpriseTableRow,
  KpiTile,
  MetricStrip,
  MetricStripItem,
  PrioritySpotlightCard,
  RecessedCardHeader,
  SectionHeader,
  SectionRaiser,
  SegmentedControl,
  StatusChip,
  StatusDot,
} from "@/components/manage/ui";
import type { ActionQueueCategory, ActionQueueItem } from "./ActionQueueCard";
import {
  FinancialConsoleCard,
  type AgeingBucketRow,
  type MonthlyConsolePoint,
} from "./FinancialConsoleCard";
import {
  DeliveryHealthCard,
  type DeliveryProjectRow,
  type UpcomingMilestoneRow,
} from "./DeliveryHealthCard";
import {
  PipelineClientsCard,
  type PipelineStageRow,
  type TopAccountRow,
} from "./PipelineClientsCard";

export interface OverviewKpiData {
  revenueThisMonth: string;
  revenueDelta: string;
  revenueDeltaNegative: boolean;
  lastMonthFormatted: string;
  revenueSparkline: number[];
  outstandingFormatted: string;
  openInvoiceCount: number;
  expenseSparkline: number[];
  collectionRatePct: number;
  overdueFormatted: string;
  overdueCount: number;
  currentBucketFormatted: string;
  activeProjectsCount: number;
  dueTasksCount: number;
  avgTasksPerProject: number;
  netProfit6mFormatted: string;
  netMargin6mPct: number;
  totalCollectedFormatted: string;
  totalBilledFormatted: string;
  hours7dLabel: string;
  billablePct7d: number;
  activeContractFormatted: string;
}

export interface OverviewExperienceProps {
  greeting: string;
  firstName: string;
  dateFull: string;
  dateShort: string;
  urgentSummaryHighlight: string;
  actionItems: ActionQueueItem[];
  counts: {
    tasks: number;
    invoices: number;
    clients: number;
    meetings: number;
  };
  kpis: OverviewKpiData;
  chartData: MonthlyConsolePoint[];
  ageingBuckets: AgeingBucketRow[];
  deliveryProjects: DeliveryProjectRow[];
  upcomingMilestones: UpcomingMilestoneRow[];
  pipelineStages: PipelineStageRow[];
  totalClients: number;
  winRatePct: number;
  topAccounts: TopAccountRow[];
  links: {
    newClient: string;
    newTask: string;
    newInvoice: string;
    payments: string;
    openInvoices: string;
    overdueInvoices: string;
    projects: string;
    reports: string;
    clients: string;
  };
}

const SECTION_LINKS = [
  { id: "studio-health", label: "Studio Health" },
  { id: "executive-metrics", label: "Executive Metrics" },
  { id: "financial-console", label: "Financial Console" },
  { id: "delivery-milestones", label: "Delivery & Pipeline" },
] as const;

type FilterTab = "all" | ActionQueueCategory;

export function OverviewExperience({
  greeting,
  firstName,
  dateFull,
  dateShort,
  urgentSummaryHighlight,
  actionItems,
  counts,
  kpis,
  chartData,
  ageingBuckets,
  deliveryProjects,
  upcomingMilestones,
  pipelineStages,
  totalClients,
  winRatePct,
  topAccounts,
  links,
}: OverviewExperienceProps) {
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const needsBodyRef = React.useRef<HTMLDivElement | null>(null);

  const { scrollToTarget, mainScrollEl } = useManageShell();

  const [queueFilter, setQueueFilter] = React.useState<FilterTab>("all");
  const [needsExpanded, setNeedsExpanded] = React.useState(true);
  const [expandedRowId, setExpandedRowId] = React.useState<string | null>(null);
  const [activeSection, setActiveSection] = React.useState<string>("studio-health");

  const filteredQueue =
    queueFilter === "all"
      ? actionItems
      : actionItems.filter((item) => item.category === queueFilter);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      gsap.from("[data-hero-reveal]", {
        y: 14,
        opacity: 0,
        duration: PRIME_DURATION,
        stagger: 0.08,
        ease: PRIME,
        clearProps: "transform",
      });

      const scrollConfig = mainScrollEl ? { scroller: mainScrollEl } : {};

      gsap.from("[data-kpi-tile]", {
        y: 16,
        opacity: 0,
        duration: 0.55,
        stagger: 0.07,
        ease: CARD_EASE,
        clearProps: "transform",
        scrollTrigger: {
          trigger: "#executive-metrics",
          start: "top 86%",
          ...scrollConfig,
          ...ONCE,
        },
      });

      gsap.utils.toArray<HTMLElement>("[data-section-reveal]").forEach((section) => {
        gsap.from(section, {
          y: 16,
          opacity: 0,
          duration: 0.58,
          ease: PRIME,
          clearProps: "transform",
          scrollTrigger: {
            trigger: section,
            start: "top 88%",
            ...scrollConfig,
            ...ONCE,
          },
        });
      });

      ScrollTrigger.refresh();
    },
    { scope: rootRef, dependencies: [mainScrollEl] }
  );

  React.useEffect(() => {
    const elements = SECTION_LINKS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        root: mainScrollEl,
        rootMargin: "-15% 0px -60% 0px",
        threshold: 0.05,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [mainScrollEl]);

  const toggleNeedsExpanded = () => {
    setNeedsExpanded((prev) => {
      const next = !prev;
      if (next && !prefersReducedMotion() && needsBodyRef.current) {
        requestAnimationFrame(() => {
          if (needsBodyRef.current) {
            gsap.fromTo(
              needsBodyRef.current,
              { opacity: 0, y: -4 },
              { opacity: 1, y: 0, duration: 0.36, ease: MASK_EASE, clearProps: "transform" }
            );
          }
        });
      }
      return next;
    });
  };

  const queueTabs: { id: FilterTab; label: string; count: number }[] = [
    { id: "all", label: "All", count: actionItems.length },
    { id: "invoices", label: "Invoices", count: counts.invoices },
    { id: "tasks", label: "Tasks", count: counts.tasks },
    { id: "clients", label: "Clients", count: counts.clients },
    { id: "meetings", label: "Meetings", count: counts.meetings },
  ];

  return (
    <div ref={rootRef} className="w-full pb-14">
      {/* Top Manifest-Style Centered Greeting Hero */}
      <section className="pt-4 pb-8 md:pt-6 md:pb-10 flex flex-col items-center text-center">
        <div data-hero-reveal className="space-y-1.5 max-w-[540px]">
          <p className="text-[11px] font-medium text-[#86868B] tracking-[0.02em]">
            {dateFull}
          </p>
          <h1 className="text-[26px] md:text-[30px] font-semibold tracking-[-0.03em] text-[#1D1D1F] leading-tight">
            {greeting}, {firstName}!
          </h1>
          <p className="text-[13px] text-[#6E6E73] leading-relaxed">
            {actionItems.length > 0 ? (
              <>
                <span className="font-medium text-[#1D1D1F] tabular-nums">
                  {actionItems.length} item{actionItems.length === 1 ? "" : "s"}
                </span>{" "}
                need your attention today — including{" "}
                <span className="font-semibold text-[#1D1D1F]">{urgentSummaryHighlight}</span>.
              </>
            ) : (
              "Your studio queue is completely clear — all deliverables and invoices are on track."
            )}
          </p>
        </div>

        <div data-hero-reveal className="mt-4 flex items-center gap-2">
          <Button
            variant="primary"
            size="md"
            onClick={() => scrollToTarget("#studio-health")}
          >
            <span>Review Priorities</span>
            <span className="text-[10px] opacity-80">▸</span>
          </Button>
          <Link href={links.newInvoice}>
            <Button variant="secondary" size="md">
              <Plus className="h-3.5 w-3.5" />
              <span>Invoice</span>
            </Button>
          </Link>
        </div>

        {/* Reusable PrioritySpotlightCard */}
        <div data-hero-reveal className="mt-6 w-full flex justify-center">
          <PrioritySpotlightCard
            items={actionItems}
            emptyActionHref={links.newTask}
          />
        </div>
      </section>

      <SectionRaiser className="my-4 md:my-6" />

      {/* Scrollspy Two-Column Enterprise Workspace */}
      <div className="pt-4 flex flex-col lg:flex-row items-start gap-8">
        {/* Left Sticky Anchor Rail */}
        <aside
          aria-label="Overview sections"
          className="hidden lg:flex flex-col gap-2 w-[172px] shrink-0 sticky top-6 pt-1"
        >
          {SECTION_LINKS.map((sec) => {
            const isCurrent = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => scrollToTarget(`#${sec.id}`)}
                className={cn(
                  "group flex items-center gap-2.5 py-1 text-left text-[12px] transition-colors cursor-pointer",
                  isCurrent
                    ? "text-[#1D1D1F] font-medium"
                    : "text-[#86868B] hover:text-[#1D1D1F]"
                )}
              >
                <span
                  className={cn(
                    "h-[1.5px] rounded-full transition-all duration-300 [transition-timing-function:cubic-bezier(0.87,0,0.13,1)]",
                    isCurrent
                      ? "w-3.5 bg-[#16A34A]"
                      : "w-2 bg-[#D8D8D5] group-hover:w-3 group-hover:bg-[#86868B]"
                  )}
                />
                <span>{sec.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Right Enterprise Content Stack */}
        <div className="flex-1 min-w-0 w-full space-y-10">
          {/* SECTION 1: Studio Health & Needs Attention */}
          <section id="studio-health" data-section-reveal className="space-y-4">
            <SectionHeader
              title="Studio Health"
              icon={<Activity className="h-3.5 w-3.5" />}
              info="Unified triage feed across overdue invoices, pending tasks, client follow-ups, and scheduled meetings."
              actions={
                <>
                  <Link href={links.newClient}>
                    <Button variant="secondary" size="sm">
                      <Plus className="h-3 w-3" />
                      <span>Client</span>
                    </Button>
                  </Link>
                  <Link href={links.newTask}>
                    <Button variant="secondary" size="sm">
                      <Plus className="h-3 w-3" />
                      <span>Task</span>
                    </Button>
                  </Link>
                </>
              }
            />

            <div>
              <SegmentedControl
                value={queueFilter}
                onChange={setQueueFilter}
                options={queueTabs}
              />
            </div>

            {/* Reusable EnterpriseTable with exact flush RecessedCardHeader */}
            <EnterpriseTable>
              <RecessedCardHeader unpadded>
                <button
                  type="button"
                  onClick={toggleNeedsExpanded}
                  className="w-full px-4 py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer hover:bg-[#F4F4F7] transition-colors"
                >
                  <span className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[#1D1D1F]">
                    <StatusDot tone={filteredQueue.length > 0 ? "rose" : "mint"} />
                    <span>
                      {filteredQueue.length > 0 ? "Needs attention" : "Everything healthy"}
                    </span>
                    <span className="text-[11px] text-[#86868B] tabular-nums">
                      ({filteredQueue.length})
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-2 text-[11px] text-[#86868B]">
                    <span>{dateShort}</span>
                    {needsExpanded ? (
                      <ChevronUp className="h-3.5 w-3.5 text-[#6E6E73]" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5 text-[#6E6E73]" />
                    )}
                  </span>
                </button>
              </RecessedCardHeader>

              {needsExpanded ? (
                <div ref={needsBodyRef}>
                  {filteredQueue.length > 0 ? (
                    <>
                      <EnterpriseTableHead>
                        <span className="col-span-6">Item &amp; Account</span>
                        <span className="col-span-2">Stream</span>
                        <span className="col-span-2">Timeline</span>
                        <span className="col-span-2 text-right">Action</span>
                      </EnterpriseTableHead>
                      <EnterpriseTableBody>
                        {filteredQueue.slice(0, 6).map((item) => {
                          const isRowOpen = expandedRowId === item.id;
                          return (
                            <EnterpriseTableRow key={item.id} padding="none">
                              <div className="px-4 py-3 grid grid-cols-1 md:grid-cols-12 items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setExpandedRowId(isRowOpen ? null : item.id)}
                                  className="md:col-span-6 min-w-0 text-left cursor-pointer"
                                >
                                  <div className="flex items-center gap-2">
                                    <StatusDot tone={item.badgeTone} />
                                    <p className="text-[13px] font-medium text-[#1D1D1F] truncate">
                                      {item.title}
                                    </p>
                                  </div>
                                  <p className="text-[11px] text-[#86868B] truncate pl-4 mt-0.5">
                                    {item.subtitle}
                                  </p>
                                </button>

                                <span className="hidden md:inline-block md:col-span-2 text-[11px] capitalize text-[#6E6E73]">
                                  {item.category}
                                </span>

                                <div className="md:col-span-2 flex items-center">
                                  <StatusChip tone={item.badgeTone}>{item.badge}</StatusChip>
                                </div>

                                <div className="md:col-span-2 flex items-center justify-end">
                                  <Link href={item.href}>
                                    <Button variant="subtle" size="sm">
                                      <span>Review</span>
                                      <span className="text-[9px]">▸</span>
                                    </Button>
                                  </Link>
                                </div>
                              </div>

                              {isRowOpen ? (
                                <div className="px-4 pb-3 pl-8 flex items-center justify-between gap-3 text-[11.5px] text-[#6E6E73] bg-[#F9F9FB]/70 border-t border-black/[0.04] pt-2">
                                  <span>
                                    Category:{" "}
                                    <strong className="text-[#1D1D1F] capitalize">
                                      {item.category}
                                    </strong>{" "}
                                    · {item.subtitle}
                                  </span>
                                  <Link
                                    href={item.href}
                                    className="font-medium text-[#1D1D1F] hover:underline shrink-0"
                                  >
                                    Go to record ▸
                                  </Link>
                                </div>
                              ) : null}
                            </EnterpriseTableRow>
                          );
                        })}
                      </EnterpriseTableBody>
                    </>
                  ) : (
                    <EnterpriseTableEmpty title="No items in this view" />
                  )}
                </div>
              ) : null}
            </EnterpriseTable>
          </section>

          <SectionRaiser />

          {/* SECTION 2: Executive Pulse Strip + 4/5 Ratio KPI Tiles */}
          <section id="executive-metrics" className="space-y-5">
            <SectionHeader
              title="Executive Metrics"
              info="Studio unit economics, collection efficiency, tracked hours, and 4/5 KPI cards."
              actions={
                <Link
                  href={links.reports}
                  className="text-[11.5px] font-medium text-[#6E6E73] hover:text-[#1D1D1F] transition-colors"
                >
                  Full analytics ▸
                </Link>
              }
            />

            <MetricStrip columns={4}>
              <MetricStripItem
                label="Net Profit (6m)"
                info="Collected payments minus expenses over the last 6 months."
                value={kpis.netProfit6mFormatted}
                badge={<StatusChip tone="mint">{kpis.netMargin6mPct}%</StatusChip>}
              />
              <MetricStripItem
                label="Collection Rate"
                info="Share of non-draft billed revenue collected."
                value={`${kpis.collectionRatePct}%`}
                trailing={`${kpis.totalCollectedFormatted} / ${kpis.totalBilledFormatted}`}
              />
              <MetricStripItem
                label="Time Logged (7d)"
                info="Tracked hours across studio projects over 7 days."
                value={kpis.hours7dLabel}
                badge={<StatusChip tone="sky">{kpis.billablePct7d}% billable</StatusChip>}
              />
              <MetricStripItem
                label="Contract Value"
                info="Total budgets across currently active projects."
                value={kpis.activeContractFormatted}
                badge={<StatusChip tone="lilac">{kpis.activeProjectsCount} active</StatusChip>}
              />
            </MetricStrip>

            {/* 4/5 Ratio KPI Tiles */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div data-kpi-tile>
                <KpiTile
                  label="Revenue this month"
                  info="Total payments received since the 1st of this month."
                  accent="emerald"
                  value={kpis.revenueThisMonth}
                  delta={kpis.revenueDelta}
                  deltaTone={kpis.revenueDeltaNegative ? "rose" : "mint"}
                  sublabel="vs last month"
                  sparkline={kpis.revenueSparkline}
                  metaLeft="Last month"
                  metaRight={kpis.lastMonthFormatted}
                  icon={<IndianRupee className="h-4 w-4" />}
                  href={links.payments}
                />
              </div>

              <div data-kpi-tile>
                <KpiTile
                  label="Outstanding"
                  info="Unpaid balance across open, viewed, and overdue invoices."
                  accent="sky"
                  value={kpis.outstandingFormatted}
                  delta={`${kpis.openInvoiceCount} open`}
                  deltaTone="sky"
                  sublabel="Receivable balance"
                  sparkline={kpis.expenseSparkline}
                  metaLeft="Collection rate"
                  metaRight={`${kpis.collectionRatePct}%`}
                  icon={<Clock className="h-4 w-4" />}
                  href={links.openInvoices}
                />
              </div>

              <div data-kpi-tile>
                <KpiTile
                  label="Overdue"
                  info="Balance on invoices past their payment due date."
                  accent="rose"
                  value={kpis.overdueFormatted}
                  delta={kpis.overdueCount > 0 ? `${kpis.overdueCount} overdue` : "Clear"}
                  deltaTone={kpis.overdueCount > 0 ? "rose" : "mint"}
                  sublabel="Past due date"
                  metaLeft="Current bucket"
                  metaRight={kpis.currentBucketFormatted}
                  icon={<AlertCircle className="h-4 w-4" />}
                  href={links.overdueInvoices}
                />
              </div>

              <div data-kpi-tile>
                <KpiTile
                  label="Active projects"
                  info="Projects currently in ACTIVE delivery status."
                  accent="violet"
                  value={String(kpis.activeProjectsCount)}
                  delta={`${kpis.dueTasksCount} due`}
                  deltaTone="lilac"
                  sublabel="In active delivery"
                  metaLeft="Avg tasks / proj"
                  metaRight={String(kpis.avgTasksPerProject)}
                  icon={<Briefcase className="h-4 w-4" />}
                  href={links.projects}
                />
              </div>
            </div>
          </section>

          <SectionRaiser />

          {/* SECTION 3: Interactive Financial Console */}
          <section id="financial-console" data-section-reveal className="space-y-4">
            <SectionHeader
              title="Financial Console"
              info="Monthly revenue vs expenses, net cashflow trend, and invoice receivables ageing breakdown."
            />

            <FinancialConsoleCard
              data={chartData}
              ageingBuckets={ageingBuckets}
              totalReceivableFormatted={kpis.outstandingFormatted}
              reportsHref={links.reports}
              paymentsHref={links.payments}
            />
          </section>

          <SectionRaiser />

          {/* SECTION 4: Delivery & Vertical Stepper Milestones + Pipeline & Accounts */}
          <section id="delivery-milestones" data-section-reveal className="space-y-4">
            <SectionHeader
              title="Delivery & Pipeline"
              info="Project health, logged hours, vertical milestone roadmap, and client conversion funnel."
            />

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
              <DeliveryHealthCard
                projects={deliveryProjects}
                milestones={upcomingMilestones}
                allProjectsHref={links.projects}
                className="xl:col-span-8"
              />

              <PipelineClientsCard
                stages={pipelineStages}
                totalClients={totalClients}
                winRatePct={winRatePct}
                topAccounts={topAccounts}
                clientsHref={links.clients}
                className="xl:col-span-4"
              />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
