import * as React from "react";
import { db } from "@/lib/manage/db";
import { requireOwner } from "@/lib/manage/auth";
import {
  PaymentsWorkspace,
  type OpenInvoiceRef,
  type PaymentRow,
} from "@/components/manage/payments/PaymentsWorkspace";

export const dynamic = "force-dynamic";

export default async function ManagePaymentsPage() {
  await requireOwner();

  const [rawPayments, rawOpenInvoices, rawClients, profile] = await Promise.all([
    db.payment.findMany({
      orderBy: { paidAt: "desc" },
      include: {
        client: { select: { name: true, company: true } },
        allocations: { include: { invoice: { select: { id: true, number: true } } } },
      },
    }),
    db.invoice.findMany({
      where: {
        deletedAt: null,
        kind: "INVOICE",
        status: { in: ["SENT", "VIEWED", "PARTIALLY_PAID", "OVERDUE"] },
        balanceMinor: { gt: 0 },
      },
      orderBy: { dueDate: "asc" },
      include: { client: { select: { name: true, company: true } } },
    }),
    db.client.findMany({
      where: { deletedAt: null },
      orderBy: { name: "asc" },
      select: { id: true, name: true, company: true, currency: true },
    }),
    db.businessProfile.findFirst({ select: { razorpayEnabled: true } }),
  ]);

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const thisMonthMinor = rawPayments
    .filter((p) => p.paidAt >= startOfMonth)
    .reduce((s, p) => s + p.amountMinor, 0);

  const payments: PaymentRow[] = rawPayments.map((p) => ({
    id: p.id,
    clientId: p.clientId,
    clientName: p.client ? p.client.company || p.client.name : "General",
    amountMinor: p.amountMinor,
    unallocatedMinor: p.unallocatedMinor,
    currency: p.currency,
    paidAt: p.paidAt.toISOString(),
    method: p.method,
    reference: p.reference,
    allocations: p.allocations.map((a) => ({
      invoiceId: a.invoiceId,
      invoiceNumber: a.invoice.number,
      amountMinor: a.amountMinor,
    })),
  }));

  const openInvoices: OpenInvoiceRef[] = rawOpenInvoices.map((inv) => ({
    id: inv.id,
    number: inv.number,
    clientId: inv.clientId,
    clientName: inv.client.company || inv.client.name,
    dueDate: inv.dueDate.toISOString(),
    balanceMinor: inv.balanceMinor,
    currency: inv.currency,
    daysPastDue: Math.floor((now.getTime() - inv.dueDate.getTime()) / 86_400_000),
  }));

  const clients = rawClients.map((c) => ({
    id: c.id,
    label: c.company ? `${c.company} (${c.name})` : c.name,
    currency: c.currency,
  }));

  return (
    <React.Suspense fallback={null}>
      <PaymentsWorkspace
        payments={payments}
        openInvoices={openInvoices}
        clients={clients}
        todayIso={now.toISOString().slice(0, 10)}
        thisMonthMinor={thisMonthMinor}
        razorpayEnabled={profile?.razorpayEnabled ?? false}
      />
    </React.Suspense>
  );
}
