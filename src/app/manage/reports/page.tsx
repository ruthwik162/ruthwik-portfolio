import { format, startOfMonth, subMonths } from "date-fns";
import { db } from "@/lib/manage/db";
import { requireOwner } from "@/lib/manage/auth";
import {
  ReportsWorkspace,
  type ReportsDataPayload,
} from "@/components/manage/reports/ReportsWorkspace";

export const dynamic = "force-dynamic";

export default async function ManageReportsPage() {
  await requireOwner();

  const now = new Date();
  const sixMonthsStart = startOfMonth(subMonths(now, 5));

  const [payments, expenses, projects, clients, invoices] = await Promise.all([
    db.payment.findMany({ where: { paidAt: { gte: sixMonthsStart } } }),
    db.expense.findMany({ where: { date: { gte: sixMonthsStart } } }),
    db.project.findMany({
      where: { deletedAt: null },
      include: {
        client: { select: { name: true, company: true } },
        invoices: { where: { deletedAt: null, kind: "INVOICE", status: { not: "VOID" } } },
        expenses: true,
        timeEntries: true,
      },
    }),
    db.client.findMany({
      where: { deletedAt: null },
      include: {
        invoices: { where: { deletedAt: null, kind: "INVOICE", status: { not: "VOID" } } },
      },
    }),
    db.invoice.findMany({
      where: { deletedAt: null, kind: "INVOICE", status: { notIn: ["DRAFT", "VOID"] } },
    }),
  ]);

  const monthlyChart = [];
  for (let offset = 5; offset >= 0; offset -= 1) {
    const mStart = startOfMonth(subMonths(now, offset));
    const mNext = startOfMonth(subMonths(now, offset - 1));
    const rev = payments
      .filter((p) => p.paidAt >= mStart && p.paidAt < mNext)
      .reduce((s, p) => s + p.amountMinor, 0);
    const exp = expenses
      .filter((e) => e.date >= mStart && e.date < mNext)
      .reduce((s, e) => s + e.amountMinor, 0);
    monthlyChart.push({
      month: format(mStart, "MMM"),
      revenue: Math.round(rev / 100),
      expenses: Math.round(exp / 100),
    });
  }

  const revenueByClient = clients
    .map((c) => ({
      clientName: c.company || c.name,
      paidMinor: c.invoices.reduce((s, i) => s + i.paidMinor, 0),
      billedMinor: c.invoices.reduce((s, i) => s + i.totalMinor, 0),
    }))
    .sort((a, b) => b.paidMinor - a.paidMinor);

  const profitability = projects.map((p) => ({
    id: p.id,
    name: p.name,
    clientName: p.client.company || p.client.name,
    budgetMinor: p.budgetMinor,
    invoicedMinor: p.invoices.reduce((s, i) => s + i.totalMinor, 0),
    paidMinor: p.invoices.reduce((s, i) => s + i.paidMinor, 0),
    expensesMinor: p.expenses.reduce((s, e) => s + e.amountMinor, 0),
  }));

  const openInvoices = invoices.filter((i) => i.balanceMinor > 0);
  const bucketDefs = [
    { label: "Current", min: -999_999, max: 0 },
    { label: "0–30 days", min: 1, max: 30 },
    { label: "31–60 days", min: 31, max: 60 },
    { label: "61–90 days", min: 61, max: 90 },
    { label: "90+ days", min: 91, max: 999_999 },
  ];
  const ageingBuckets = bucketDefs.map((b) => {
    const matched = openInvoices.filter((inv) => {
      const days = Math.floor((now.getTime() - inv.dueDate.getTime()) / 86_400_000);
      return days >= b.min && days <= b.max;
    });
    return {
      label: b.label,
      count: matched.length,
      totalMinor: matched.reduce((s, i) => s + i.balanceMinor, 0),
    };
  });

  const timeByProject = projects.map((p) => ({
    name: p.name,
    billableMinutes: p.timeEntries
      .filter((t) => t.billable)
      .reduce((s, t) => s + t.durationMinutes, 0),
    nonBillableMinutes: p.timeEntries
      .filter((t) => !t.billable)
      .reduce((s, t) => s + t.durationMinutes, 0),
  }));

  let taxableMinor = 0;
  let cgstMinor = 0;
  let sgstMinor = 0;
  let igstMinor = 0;
  let tdsMinor = 0;
  for (const inv of invoices) {
    taxableMinor += inv.subtotalMinor - inv.discountMinor;
    tdsMinor += inv.tdsMinor;
    if (inv.taxMode === "CGST_SGST") {
      const half = Math.floor(inv.taxMinor / 2);
      cgstMinor += half;
      sgstMinor += inv.taxMinor - half;
    } else if (inv.taxMode === "IGST") {
      igstMinor += inv.taxMinor;
    }
  }

  const stageOrder = ["LEAD", "CONTACTED", "PROPOSAL_SENT", "NEGOTIATION", "WON", "LOST"];
  const pipelineStages = stageOrder.map((stage) => ({
    stage,
    count: clients.filter((c) => c.leadStage === stage).length,
  }));
  const wonCount = clients.filter((c) => c.leadStage === "WON").length;
  const winRatePct = clients.length > 0 ? Math.round((wonCount / clients.length) * 100) : 0;

  const payload: ReportsDataPayload = {
    monthlyChart,
    revenueByClient,
    profitability,
    ageingBuckets,
    timeByProject,
    taxSummary: { taxableMinor, cgstMinor, sgstMinor, igstMinor, tdsMinor },
    pipelineStages,
    winRatePct,
  };

  return <ReportsWorkspace data={payload} />;
}
