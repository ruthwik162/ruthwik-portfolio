import { NextResponse } from "next/server";
import { db } from "@/lib/manage/db";
import { getManageSession } from "@/lib/manage/auth";

function csvCell(val: unknown): string {
  const s = String(val ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replaceAll('"', '""')}"`;
  }
  return s;
}

function toCsv(headers: string[], rows: Array<Array<unknown>>): string {
  return [headers.map(csvCell).join(","), ...rows.map((r) => r.map(csvCell).join(","))].join(
    "\r\n"
  );
}

export async function GET(request: Request) {
  const session = await getManageSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "revenue";
  let csv = "";
  let filename = `manage-${type}.csv`;

  if (type === "revenue") {
    const payments = await db.payment.findMany({
      include: { client: { select: { name: true, company: true } } },
      orderBy: { paidAt: "desc" },
    });
    csv = toCsv(
      ["Date", "Client", "Method", "Reference", "Currency", "Amount"],
      payments.map((p) => [
        p.paidAt.toISOString().slice(0, 10),
        p.client ? p.client.company || p.client.name : "General",
        p.method,
        p.reference || "",
        p.currency,
        (p.amountMinor / 100).toFixed(2),
      ])
    );
  } else if (type === "profitability") {
    const projects = await db.project.findMany({
      where: { deletedAt: null },
      include: {
        client: { select: { name: true, company: true } },
        invoices: { where: { deletedAt: null, kind: "INVOICE", status: { not: "VOID" } } },
        expenses: true,
      },
    });
    csv = toCsv(
      ["Project", "Client", "Currency", "Budget", "Invoiced", "Paid", "Expenses", "Net Collected"],
      projects.map((p) => {
        const invoiced = p.invoices.reduce((s, i) => s + i.totalMinor, 0);
        const paid = p.invoices.reduce((s, i) => s + i.paidMinor, 0);
        const exp = p.expenses.reduce((s, e) => s + e.amountMinor, 0);
        return [
          p.name,
          p.client.company || p.client.name,
          p.currency,
          (p.budgetMinor / 100).toFixed(2),
          (invoiced / 100).toFixed(2),
          (paid / 100).toFixed(2),
          (exp / 100).toFixed(2),
          ((paid - exp) / 100).toFixed(2),
        ];
      })
    );
  } else if (type === "ageing") {
    const now = Date.now();
    const open = await db.invoice.findMany({
      where: {
        deletedAt: null,
        kind: "INVOICE",
        status: { in: ["SENT", "VIEWED", "PARTIALLY_PAID", "OVERDUE"] },
        balanceMinor: { gt: 0 },
      },
      include: { client: { select: { name: true, company: true } } },
    });
    csv = toCsv(
      ["Invoice", "Client", "Due Date", "Days Past Due", "Currency", "Balance Due"],
      open.map((inv) => [
        inv.number,
        inv.client.company || inv.client.name,
        inv.dueDate.toISOString().slice(0, 10),
        Math.max(0, Math.floor((now - inv.dueDate.getTime()) / 86_400_000)),
        inv.currency,
        (inv.balanceMinor / 100).toFixed(2),
      ])
    );
  } else if (type === "time") {
    const projects = await db.project.findMany({
      where: { deletedAt: null },
      include: { timeEntries: true },
    });
    csv = toCsv(
      ["Project", "Total Hours", "Billable Hours", "Non-Billable Hours"],
      projects.map((p) => {
        const billableMin = p.timeEntries
          .filter((t) => t.billable)
          .reduce((s, t) => s + t.durationMinutes, 0);
        const nonBillMin = p.timeEntries
          .filter((t) => !t.billable)
          .reduce((s, t) => s + t.durationMinutes, 0);
        return [
          p.name,
          ((billableMin + nonBillMin) / 60).toFixed(2),
          (billableMin / 60).toFixed(2),
          (nonBillMin / 60).toFixed(2),
        ];
      })
    );
  } else if (type === "tax") {
    const invoices = await db.invoice.findMany({
      where: { deletedAt: null, kind: "INVOICE", status: { notIn: ["DRAFT", "VOID"] } },
      include: { client: { select: { name: true, company: true, gstin: true } } },
      orderBy: { issueDate: "desc" },
    });
    csv = toCsv(
      ["Invoice", "Issue Date", "Client", "Client GSTIN", "Tax Mode", "Subtotal", "GST Tax", "TDS", "Total"],
      invoices.map((inv) => [
        inv.number,
        inv.issueDate.toISOString().slice(0, 10),
        inv.client.company || inv.client.name,
        inv.client.gstin || "",
        inv.taxMode,
        (inv.subtotalMinor / 100).toFixed(2),
        (inv.taxMinor / 100).toFixed(2),
        (inv.tdsMinor / 100).toFixed(2),
        (inv.totalMinor / 100).toFixed(2),
      ])
    );
  } else {
    filename = "manage-pipeline.csv";
    const clients = await db.client.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: "desc" },
    });
    csv = toCsv(
      ["Client", "Company", "Lead Stage", "Status", "Source", "Currency"],
      clients.map((c) => [c.name, c.company || "", c.leadStage, c.status, c.source || "", c.currency])
    );
  }

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "X-Robots-Tag": "noindex, nofollow, noarchive",
    },
  });
}
