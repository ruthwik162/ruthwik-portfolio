import { notFound } from "next/navigation";
import { db } from "@/lib/manage/db";
import { requireOwner } from "@/lib/manage/auth";
import { getInvoiceBuilderData } from "@/lib/manage/invoice-builder-data";
import {
  InvoiceDetailView,
  type InvoiceDetailPayload,
} from "@/components/manage/invoices/InvoiceDetailView";

export const dynamic = "force-dynamic";

export default async function ManageInvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireOwner();
  const { id } = await params;

  const [invoice, builderMeta, activities, comments] = await Promise.all([
    db.invoice.findFirst({
      where: { id, deletedAt: null },
      include: {
        client: { select: { id: true, name: true, company: true, email: true } },
        project: { select: { id: true, name: true } },
        items: { orderBy: { orderIndex: "asc" } },
        versions: { orderBy: { version: "desc" } },
        allocations: {
          include: { payment: { select: { paidAt: true, method: true, reference: true } } },
        },
      },
    }),
    getInvoiceBuilderData(),
    db.activityLog.findMany({
      where: { entityType: "INVOICE", entityId: id },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    db.comment.findMany({
      where: { entityType: "INVOICE", entityId: id },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
  ]);

  if (!invoice) notFound();

  const payload: InvoiceDetailPayload = {
    invoice: {
      id: invoice.id,
      number: invoice.number,
      kind: invoice.kind,
      status: invoice.status,
      version: invoice.version,
      issueDate: invoice.issueDate.toISOString(),
      dueDate: invoice.dueDate.toISOString(),
      currency: invoice.currency,
      subtotalMinor: invoice.subtotalMinor,
      discountMinor: invoice.discountMinor,
      taxMode: invoice.taxMode,
      taxMinor: invoice.taxMinor,
      tdsMinor: invoice.tdsMinor,
      totalMinor: invoice.totalMinor,
      paidMinor: invoice.paidMinor,
      balanceMinor: invoice.balanceMinor,
      notes: invoice.notes,
      terms: invoice.terms,
      publicToken: invoice.publicToken,
      viewCount: invoice.viewCount,
      viewedAt: invoice.viewedAt ? invoice.viewedAt.toISOString() : null,
      voidReason: invoice.voidReason,
      clientId: invoice.clientId,
      clientName: invoice.client.company || invoice.client.name,
      clientEmail: invoice.client.email,
      projectId: invoice.projectId,
      projectName: invoice.project?.name ?? null,
      items: invoice.items.map((it) => ({
        id: it.id,
        description: it.description,
        hsnSac: it.hsnSac,
        quantity: it.quantity,
        unitRateMinor: it.unitRateMinor,
        taxRateBps: it.taxRateBps,
        lineTotalMinor: it.lineTotalMinor,
      })),
      versions: invoice.versions.map((v) => ({
        id: v.id,
        version: v.version,
        reason: v.reason,
        createdAt: v.createdAt.toISOString(),
      })),
      allocations: invoice.allocations.map((a) => ({
        id: a.id,
        amountMinor: a.amountMinor,
        paidAt: a.payment.paidAt.toISOString(),
        method: a.payment.method,
        reference: a.payment.reference,
      })),
    },
    activities: activities.map((a) => ({
      id: a.id,
      summary: a.summary,
      createdAt: a.createdAt.toISOString(),
    })),
    comments: comments.map((c) => ({
      id: c.id,
      authorName: c.authorName,
      body: c.body,
      createdAt: c.createdAt.toISOString(),
    })),
    builderInitial: {
      id: invoice.id,
      number: invoice.number,
      status: invoice.status,
      clientId: invoice.clientId,
      projectId: invoice.projectId,
      kind: invoice.kind,
      issueDate: invoice.issueDate.toISOString().slice(0, 10),
      dueDate: invoice.dueDate.toISOString().slice(0, 10),
      currency: invoice.currency,
      taxMode: invoice.taxMode,
      invoiceDiscountMajor: invoice.discountMinor / 100,
      tdsBps:
        invoice.subtotalMinor - invoice.discountMinor > 0
          ? Math.round((invoice.tdsMinor * 10_000) / (invoice.subtotalMinor - invoice.discountMinor))
          : 0,
      recurrence:
        invoice.recurrence === "MONTHLY" || invoice.recurrence === "QUARTERLY"
          ? invoice.recurrence
          : "NONE",
      notes: invoice.notes ?? "",
      terms: invoice.terms ?? "",
      items: invoice.items.map((it) => ({
        description: it.description,
        hsnSac: it.hsnSac ?? "",
        quantity: it.quantity,
        unitRateMajor: it.unitRateMinor / 100,
        taxRateBps: it.taxRateBps,
        discountMajor: it.discountMinor / 100,
        sourceType: it.sourceType ?? undefined,
        sourceId: it.sourceId ?? undefined,
      })),
    },
    builderMeta,
  };

  return <InvoiceDetailView data={payload} />;
}
