import { headers } from "next/headers";
import { differenceInCalendarDays, format, startOfMonth, subDays, subMonths } from "date-fns";
import { db, isDatabaseConfigured } from "@/lib/manage/db";
import { requireOwner } from "@/lib/manage/auth";
import { formatMoney } from "@/lib/manage/money";
import { isManageSubdomainHost, resolveManageHref } from "@/lib/manage/host";
import { Card } from "@/components/manage/ui/Card";
import {
  type AgeingBucketRow,
  type MonthlyConsolePoint,
} from "@/components/manage/dashboard/FinancialConsoleCard";
import { type ActionQueueItem } from "@/components/manage/dashboard/ActionQueueCard";
import {
  type DeliveryProjectRow,
  type UpcomingMilestoneRow,
} from "@/components/manage/dashboard/DeliveryHealthCard";
import {
  type PipelineStageRow,
  type TopAccountRow,
} from "@/components/manage/dashboard/PipelineClientsCard";
import { OverviewExperience } from "@/components/manage/dashboard/OverviewExperience";

export const dynamic = "force-dynamic";

export default async function ManageOverviewPage() {
  const owner = await requireOwner();
  const headerList = await headers();
  const isSubdomain = isManageSubdomainHost(
    headerList.get("x-forwarded-host") || headerList.get("host")
  );
  const href = (path: string) => resolveManageHref(path, isSubdomain);

  if (!isDatabaseConfigured()) {
    return (
      <Card>
        <p className="text-[13px] text-[#6B6B68]">Database not configured.</p>
      </Card>
    );
  }

  const now = new Date();
  const monthStart = startOfMonth(now);
  const lastMonthStart = startOfMonth(subMonths(now, 1));
  const sixMonthsStart = startOfMonth(subMonths(now, 5));
  const sevenDaysAgo = subDays(now, 7);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

  const [
    payments6m,
    expenses6m,
    allInvoices,
    activeProjects,
    dueTasks,
    meetingsToday,
    followUpsDue,
    timeEntries7d,
    clientsList,
  ] = await Promise.all([
    db.payment.findMany({
      where: { paidAt: { gte: sixMonthsStart } },
      select: { amountMinor: true, paidAt: true },
    }),
    db.expense.findMany({
      where: { date: { gte: sixMonthsStart } },
      select: { amountMinor: true, date: true },
    }),
    db.invoice.findMany({
      where: { deletedAt: null, kind: "INVOICE", status: { not: "VOID" } },
      select: {
        id: true,
        number: true,
        status: true,
        totalMinor: true,
        paidMinor: true,
        balanceMinor: true,
        dueDate: true,
        client: { select: { name: true, company: true } },
      },
      orderBy: { dueDate: "asc" },
    }),
    db.project.findMany({
      where: { deletedAt: null, status: "ACTIVE" },
      include: {
        client: { select: { name: true, company: true } },
        milestones: { orderBy: { dueDate: "asc" } },
        tasks: { select: { status: true } },
        timeEntries: { select: { durationMinutes: true } },
      },
      orderBy: { deadline: "asc" },
    }),
    db.task.findMany({
      where: { status: { not: "DONE" }, dueDate: { lte: endOfToday } },
      include: { project: { select: { name: true, color: true } } },
      orderBy: { dueDate: "asc" },
      take: 8,
    }),
    db.calendarEvent.findMany({
      where: { startsAt: { gte: startOfToday, lte: endOfToday } },
      orderBy: { startsAt: "asc" },
      take: 6,
    }),
    db.client.findMany({
      where: { deletedAt: null, nextFollowUpAt: { lte: endOfToday } },
      select: { id: true, name: true, company: true, nextFollowUpAt: true },
      take: 6,
    }),
    db.timeEntry.findMany({
      where: { startedAt: { gte: sevenDaysAgo } },
      select: { durationMinutes: true, billable: true },
    }),
    db.client.findMany({
      where: { deletedAt: null },
      select: {
        id: true,
        name: true,
        company: true,
        leadStage: true,
        payments: { select: { amountMinor: true } },
        invoices: {
          where: { deletedAt: null, kind: "INVOICE", status: { not: "VOID" } },
          select: { balanceMinor: true },
        },
        _count: { select: { projects: true } },
      },
    }),
  ]);

  // Revenue & Expenses calculations
  const thisMonthMinor = payments6m
    .filter((p) => p.paidAt >= monthStart)
    .reduce((s, p) => s + p.amountMinor, 0);
  const lastMonthMinor = payments6m
    .filter((p) => p.paidAt >= lastMonthStart && p.paidAt < monthStart)
    .reduce((s, p) => s + p.amountMinor, 0);
  const revenueDeltaPct =
    lastMonthMinor > 0
      ? Math.round(((thisMonthMinor - lastMonthMinor) / lastMonthMinor) * 100)
      : null;

  const totalRev6mMinor = payments6m.reduce((s, p) => s + p.amountMinor, 0);
  const totalExp6mMinor = expenses6m.reduce((s, e) => s + e.amountMinor, 0);
  const netProfit6mMinor = totalRev6mMinor - totalExp6mMinor;
  const netMargin6mPct =
    totalRev6mMinor > 0 ? Math.round((netProfit6mMinor / totalRev6mMinor) * 100) : 0;

  // 6-month chart buckets + sparkline
  const chartData: MonthlyConsolePoint[] = [];
  const revenueSparkline: number[] = [];
  const expenseSparkline: number[] = [];
  for (let offset = 5; offset >= 0; offset -= 1) {
    const mDate = startOfMonth(subMonths(now, offset));
    const mNext = startOfMonth(subMonths(now, offset - 1));
    const rev = payments6m
      .filter((p) => p.paidAt >= mDate && p.paidAt < mNext)
      .reduce((s, p) => s + p.amountMinor, 0);
    const exp = expenses6m
      .filter((e) => e.date >= mDate && e.date < mNext)
      .reduce((s, e) => s + e.amountMinor, 0);
    const revInr = Math.round(rev / 100);
    const expInr = Math.round(exp / 100);
    chartData.push({
      month: format(mDate, "MMM"),
      revenue: revInr,
      expenses: expInr,
      net: revInr - expInr,
    });
    revenueSparkline.push(revInr);
    expenseSparkline.push(expInr);
  }

  // Invoices & Receivables Ageing
  let totalBilledMinor = 0;
  let totalCollectedMinor = 0;
  let outstandingMinor = 0;
  let overdueMinor = 0;
  let overdueCount = 0;
  let openInvoiceCount = 0;

  const ageingMap = {
    current: { count: 0, amountMinor: 0 },
    d1_30: { count: 0, amountMinor: 0 },
    d31_60: { count: 0, amountMinor: 0 },
    d61_90: { count: 0, amountMinor: 0 },
    d90p: { count: 0, amountMinor: 0 },
  };

  const actionableInvoices: typeof allInvoices = [];

  for (const inv of allInvoices) {
    if (inv.status !== "DRAFT") {
      totalBilledMinor += inv.totalMinor;
      totalCollectedMinor += inv.paidMinor;
    }

    const isUnpaid = ["SENT", "VIEWED", "PARTIALLY_PAID", "OVERDUE"].includes(inv.status);
    if (isUnpaid && inv.balanceMinor > 0) {
      openInvoiceCount += 1;
      outstandingMinor += inv.balanceMinor;
      const daysPastDue = differenceInCalendarDays(now, inv.dueDate);

      if (inv.status === "OVERDUE" || daysPastDue > 0) {
        overdueMinor += inv.balanceMinor;
        overdueCount += 1;
      }

      if (daysPastDue <= 0) {
        ageingMap.current.count += 1;
        ageingMap.current.amountMinor += inv.balanceMinor;
      } else if (daysPastDue <= 30) {
        ageingMap.d1_30.count += 1;
        ageingMap.d1_30.amountMinor += inv.balanceMinor;
      } else if (daysPastDue <= 60) {
        ageingMap.d31_60.count += 1;
        ageingMap.d31_60.amountMinor += inv.balanceMinor;
      } else if (daysPastDue <= 90) {
        ageingMap.d61_90.count += 1;
        ageingMap.d61_90.amountMinor += inv.balanceMinor;
      } else {
        ageingMap.d90p.count += 1;
        ageingMap.d90p.amountMinor += inv.balanceMinor;
      }

      if (daysPastDue >= -2) {
        actionableInvoices.push(inv);
      }
    }
  }

  const collectionRatePct =
    totalBilledMinor > 0 ? Math.round((totalCollectedMinor / totalBilledMinor) * 100) : 100;

  const ageingBuckets: AgeingBucketRow[] = [
    {
      label: "Current",
      count: ageingMap.current.count,
      amountMinor: ageingMap.current.amountMinor,
      formattedAmount: formatMoney(ageingMap.current.amountMinor, "INR", { compact: true }),
    },
    {
      label: "1–30 days",
      count: ageingMap.d1_30.count,
      amountMinor: ageingMap.d1_30.amountMinor,
      formattedAmount: formatMoney(ageingMap.d1_30.amountMinor, "INR", { compact: true }),
    },
    {
      label: "31–60 days",
      count: ageingMap.d31_60.count,
      amountMinor: ageingMap.d31_60.amountMinor,
      formattedAmount: formatMoney(ageingMap.d31_60.amountMinor, "INR", { compact: true }),
    },
    {
      label: "61–90 days",
      count: ageingMap.d61_90.count,
      amountMinor: ageingMap.d61_90.amountMinor,
      formattedAmount: formatMoney(ageingMap.d61_90.amountMinor, "INR", { compact: true }),
    },
    {
      label: "90+ days",
      count: ageingMap.d90p.count,
      amountMinor: ageingMap.d90p.amountMinor,
      formattedAmount: formatMoney(ageingMap.d90p.amountMinor, "INR", { compact: true }),
    },
  ];

  // Tracked time 7d
  const totalMins7d = timeEntries7d.reduce((s, t) => s + t.durationMinutes, 0);
  const billableMins7d = timeEntries7d
    .filter((t) => t.billable)
    .reduce((s, t) => s + t.durationMinutes, 0);
  const hours7dLabel = `${(totalMins7d / 60).toFixed(1)}h`;
  const billablePct7d =
    totalMins7d > 0 ? Math.round((billableMins7d / totalMins7d) * 100) : 0;

  // Active contract value
  const activeContractMinor = activeProjects.reduce((s, p) => s + p.budgetMinor, 0);

  // Action Queue items
  const actionItems: ActionQueueItem[] = [
    ...actionableInvoices.slice(0, 4).map((inv) => {
      const daysPast = differenceInCalendarDays(now, inv.dueDate);
      return {
        id: `inv-${inv.id}`,
        category: "invoices" as const,
        title: `${inv.number} · ${inv.client.company || inv.client.name}`,
        subtitle: `Balance ${formatMoney(inv.balanceMinor, "INR", { compact: true })}`,
        badge:
          daysPast > 0
            ? `${daysPast}d overdue`
            : daysPast === 0
              ? "Due today"
              : `Due in ${Math.abs(daysPast)}d`,
        badgeTone: (daysPast > 0 ? "rose" : "peach") as "rose" | "peach",
        href: href(`/manage/invoices/${inv.id}`),
      };
    }),
    ...dueTasks.slice(0, 5).map((t) => ({
      id: `task-${t.id}`,
      category: "tasks" as const,
      title: t.title,
      subtitle: t.project.name,
      badge: t.dueDate ? format(t.dueDate, "dd MMM") : "Today",
      badgeTone: (t.priority === "URGENT" || t.priority === "HIGH" ? "peach" : "neutral") as
        | "peach"
        | "neutral",
      href: href("/manage/workflow"),
      accentColor: t.project.color,
    })),
    ...followUpsDue.slice(0, 4).map((c) => ({
      id: `client-${c.id}`,
      category: "clients" as const,
      title: c.company || c.name,
      subtitle: c.company ? c.name : "Client follow-up",
      badge: c.nextFollowUpAt ? format(c.nextFollowUpAt, "dd MMM") : "Due",
      badgeTone: "rose" as const,
      href: href(`/manage/clients/${c.id}`),
    })),
    ...meetingsToday.slice(0, 4).map((m) => ({
      id: `meet-${m.id}`,
      category: "meetings" as const,
      title: m.title,
      subtitle: m.locationOrLink || "Scheduled event",
      badge: format(m.startsAt, "HH:mm"),
      badgeTone: "sky" as const,
      href: href("/manage/calendar"),
    })),
  ];

  // Delivery & Milestones rows
  const deliveryProjects: DeliveryProjectRow[] = activeProjects.map((p) => {
    const totalTasks = p.tasks.length;
    const doneTasks = p.tasks.filter((t) => t.status === "DONE").length;
    const pct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;
    const loggedMins = p.timeEntries.reduce((s, te) => s + te.durationMinutes, 0);
    const nextMs = p.milestones.find(
      (m) => m.status !== "COMPLETED" && m.status !== "INVOICED"
    );
    const daysLeft = p.deadline
      ? Math.ceil((p.deadline.getTime() - now.getTime()) / 86_400_000)
      : null;

    return {
      id: p.id,
      name: p.name,
      clientLabel: p.client.company || p.client.name,
      color: p.color,
      stageLabel: p.stage.replaceAll("_", " "),
      budgetFormatted: formatMoney(p.budgetMinor, p.currency, { compact: true }),
      loggedHoursLabel: `${(loggedMins / 60).toFixed(1)}h`,
      doneTasks,
      totalTasks,
      pct,
      nextMilestoneTitle: nextMs ? nextMs.title : null,
      daysLeft,
      href: href(`/manage/projects/${p.id}`),
    };
  });

  const upcomingMilestones: UpcomingMilestoneRow[] = activeProjects
    .flatMap((p) =>
      p.milestones
        .filter((m) => m.status !== "COMPLETED" && m.status !== "INVOICED")
        .map((m) => ({
          id: m.id,
          title: m.title,
          projectName: p.name,
          projectColor: p.color,
          dueDate: m.dueDate,
          dueLabel: m.dueDate ? format(m.dueDate, "dd MMM") : "No date",
          amountFormatted: m.amountMinor
            ? formatMoney(m.amountMinor, p.currency, { compact: true })
            : "—",
          statusLabel: m.status.replaceAll("_", " "),
          overdue: m.dueDate ? m.dueDate < now : false,
          href: href(`/manage/projects/${p.id}`),
        }))
    )
    .sort((a, b) => {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return a.dueDate.getTime() - b.dueDate.getTime();
    })
    .slice(0, 6);

  // Pipeline & Top Accounts
  const stageCounts = new Map<string, number>();
  for (const c of clientsList) {
    stageCounts.set(c.leadStage, (stageCounts.get(c.leadStage) ?? 0) + 1);
  }

  const pipelineStages: PipelineStageRow[] = [
    { key: "LEAD", label: "Lead", tone: "neutral", count: stageCounts.get("LEAD") ?? 0 },
    { key: "CONTACTED", label: "Contacted", tone: "sky", count: stageCounts.get("CONTACTED") ?? 0 },
    {
      key: "PROPOSAL_SENT",
      label: "Proposal sent",
      tone: "lilac",
      count: stageCounts.get("PROPOSAL_SENT") ?? 0,
    },
    {
      key: "NEGOTIATION",
      label: "Negotiation",
      tone: "peach",
      count: stageCounts.get("NEGOTIATION") ?? 0,
    },
    { key: "WON", label: "Won", tone: "mint", count: stageCounts.get("WON") ?? 0 },
    { key: "LOST", label: "Lost", tone: "rose", count: stageCounts.get("LOST") ?? 0 },
  ];

  const wonCount = stageCounts.get("WON") ?? 0;
  const winRatePct =
    clientsList.length > 0 ? Math.round((wonCount / clientsList.length) * 100) : 0;

  const topAccounts: TopAccountRow[] = clientsList
    .map((c) => {
      const collectedMinor = c.payments.reduce((s, p) => s + p.amountMinor, 0);
      const openMinor = c.invoices.reduce((s, inv) => s + inv.balanceMinor, 0);
      return {
        id: c.id,
        name: c.company || c.name,
        collectedMinor,
        collectedFormatted: formatMoney(collectedMinor, "INR", { compact: true }),
        openFormatted: formatMoney(openMinor, "INR", { compact: true }),
        projectCount: c._count.projects,
        href: href(`/manage/clients/${c.id}`),
      };
    })
    .sort((a, b) => b.collectedMinor - a.collectedMinor)
    .slice(0, 5);

  const avgTasksPerProject =
    activeProjects.length > 0
      ? Math.round(
          activeProjects.reduce((s, p) => s + p.tasks.length, 0) / activeProjects.length
        )
      : 0;

  const hour = now.getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const nameParts = owner.name.trim().split(/\s+/);
  const firstName =
    nameParts.find((p) => p.replace(/[^a-zA-Z]/g, "").length > 1) ??
    nameParts[0] ??
    "Ruthwik";

  const urgentSummaryHighlight =
    overdueCount > 0
      ? `${overdueCount} overdue invoice${overdueCount === 1 ? "" : "s"}`
      : dueTasks.length > 0
        ? `${dueTasks.length} task${dueTasks.length === 1 ? "" : "s"} due`
        : followUpsDue.length > 0
          ? `${followUpsDue.length} client follow-up${followUpsDue.length === 1 ? "" : "s"}`
          : "scheduled reviews";

  return (
    <OverviewExperience
      greeting={greeting}
      firstName={firstName}
      dateFull={format(now, "EEEE, dd MMMM yyyy")}
      dateShort={format(now, "EEE, dd MMM")}
      urgentSummaryHighlight={urgentSummaryHighlight}
      actionItems={actionItems}
      counts={{
        tasks: dueTasks.length,
        invoices: actionableInvoices.length,
        clients: followUpsDue.length,
        meetings: meetingsToday.length,
      }}
      kpis={{
        revenueThisMonth: formatMoney(thisMonthMinor, "INR", { compact: true }),
        revenueDelta:
          revenueDeltaPct !== null
            ? `${revenueDeltaPct >= 0 ? "↑" : "↓"} ${Math.abs(revenueDeltaPct)}%`
            : "This month",
        revenueDeltaNegative: revenueDeltaPct !== null && revenueDeltaPct < 0,
        lastMonthFormatted: formatMoney(lastMonthMinor, "INR", { compact: true }),
        revenueSparkline,
        outstandingFormatted: formatMoney(outstandingMinor, "INR", { compact: true }),
        openInvoiceCount,
        expenseSparkline,
        collectionRatePct,
        overdueFormatted: formatMoney(overdueMinor, "INR", { compact: true }),
        overdueCount,
        currentBucketFormatted: formatMoney(ageingMap.current.amountMinor, "INR", {
          compact: true,
        }),
        activeProjectsCount: activeProjects.length,
        dueTasksCount: dueTasks.length,
        avgTasksPerProject,
        netProfit6mFormatted: formatMoney(netProfit6mMinor, "INR", { compact: true }),
        netMargin6mPct,
        totalCollectedFormatted: formatMoney(totalCollectedMinor, "INR", { compact: true }),
        totalBilledFormatted: formatMoney(totalBilledMinor, "INR", { compact: true }),
        hours7dLabel,
        billablePct7d,
        activeContractFormatted: formatMoney(activeContractMinor, "INR", { compact: true }),
      }}
      chartData={chartData}
      ageingBuckets={ageingBuckets}
      deliveryProjects={deliveryProjects}
      upcomingMilestones={upcomingMilestones}
      pipelineStages={pipelineStages}
      totalClients={clientsList.length}
      winRatePct={winRatePct}
      topAccounts={topAccounts}
      links={{
        newClient: href("/manage/clients?new=1"),
        newTask: href("/manage/workflow?new=1"),
        newInvoice: href("/manage/invoices/new"),
        payments: href("/manage/payments"),
        openInvoices: href("/manage/invoices?status=OPEN"),
        overdueInvoices: href("/manage/invoices?status=OVERDUE"),
        projects: href("/manage/projects"),
        reports: href("/manage/reports"),
        clients: href("/manage/clients"),
      }}
    />
  );
}
