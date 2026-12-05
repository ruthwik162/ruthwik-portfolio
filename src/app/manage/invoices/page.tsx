import * as React from "react";
import { db } from "@/lib/manage/db";
import { requireOwner } from "@/lib/manage/auth";
import { syncOverdueInvoices } from "@/app/manage/invoices/actions";
import { InvoicesList, type InvoiceListRow } from "@/components/manage/invoices/InvoicesList";

export const dynamic = "force-dynamic";

export default async function ManageInvoicesPage() {
  await requireOwner();
  await syncOverdueInvoices();

  const rawInvoices = await db.invoice.findMany({
    where: { deletedAt: null },
    orderBy: [{ issueDate: "desc" }, { createdAt: "desc" }],
    include: {
      client: { select: { name: true, company: true } },
      project: { select: { name: true } },
    },
  });

  const invoices: InvoiceListRow[] = rawInvoices.map((inv) => ({
    id: inv.id,
    number: inv.number,
    kind: inv.kind,
    status: inv.status,
    clientName: inv.client.company || inv.client.name,
    projectName: inv.project?.name ?? null,
    issueDate: inv.issueDate.toISOString(),
    dueDate: inv.dueDate.toISOString(),
    currency: inv.currency,
    totalMinor: inv.totalMinor,
    paidMinor: inv.paidMinor,
    balanceMinor: inv.balanceMinor,
    publicToken: inv.publicToken,
    viewCount: inv.viewCount,
  }));

  return (
    <React.Suspense fallback={null}>
      <InvoicesList invoices={invoices} />
    </React.Suspense>
  );
}
