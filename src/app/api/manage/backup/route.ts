import { NextResponse } from "next/server";
import { db } from "@/lib/manage/db";
import { getManageSession } from "@/lib/manage/auth";

export async function GET(request: Request) {
  const session = await getManageSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") || "json";

  const [
    businessProfile,
    clients,
    contacts,
    projects,
    milestones,
    tasks,
    timeEntries,
    invoices,
    payments,
    expenses,
    templates,
    fileLinks,
    notes,
  ] = await Promise.all([
    db.businessProfile.findFirst(),
    db.client.findMany(),
    db.contact.findMany(),
    db.project.findMany(),
    db.milestone.findMany(),
    db.task.findMany(),
    db.timeEntry.findMany(),
    db.invoice.findMany({ include: { items: true } }),
    db.payment.findMany({ include: { allocations: true } }),
    db.expense.findMany(),
    db.template.findMany(),
    db.fileLink.findMany(),
    db.note.findMany(),
  ]);

  if (format === "csv") {
    const lines = ["RecordType,ID,TitleOrNumber,StatusOrCategory,Date,AmountMajor,Currency"];
    for (const c of clients) {
      lines.push(
        `Client,${c.id},"${(c.company || c.name).replaceAll('"', '""')}",${c.leadStage},${c.createdAt.toISOString().slice(0, 10)},0,${c.currency}`
      );
    }
    for (const p of projects) {
      lines.push(
        `Project,${p.id},"${p.name.replaceAll('"', '""')}",${p.stage},${p.createdAt.toISOString().slice(0, 10)},${(p.budgetMinor / 100).toFixed(2)},${p.currency}`
      );
    }
    for (const inv of invoices) {
      lines.push(
        `Invoice,${inv.id},"${inv.number}",${inv.status},${inv.issueDate.toISOString().slice(0, 10)},${(inv.totalMinor / 100).toFixed(2)},${inv.currency}`
      );
    }
    for (const pay of payments) {
      lines.push(
        `Payment,${pay.id},"${pay.reference || pay.method}",${pay.method},${pay.paidAt.toISOString().slice(0, 10)},${(pay.amountMinor / 100).toFixed(2)},${pay.currency}`
      );
    }
    for (const ex of expenses) {
      lines.push(
        `Expense,${ex.id},"${ex.vendor.replaceAll('"', '""')}",${ex.category},${ex.date.toISOString().slice(0, 10)},${(ex.amountMinor / 100).toFixed(2)},${ex.currency}`
      );
    }

    return new NextResponse(lines.join("\r\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="manage-backup-${new Date().toISOString().slice(0, 10)}.csv"`,
        "X-Robots-Tag": "noindex, nofollow, noarchive",
      },
    });
  }

  const payload = {
    exportedAt: new Date().toISOString(),
    businessProfile,
    clients,
    contacts,
    projects,
    milestones,
    tasks,
    timeEntries,
    invoices,
    payments,
    expenses,
    templates,
    fileLinks,
    notes,
  };

  return new NextResponse(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="manage-backup-${new Date().toISOString().slice(0, 10)}.json"`,
      "X-Robots-Tag": "noindex, nofollow, noarchive",
    },
  });
}
