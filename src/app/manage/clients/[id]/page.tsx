import { notFound } from "next/navigation";
import { db } from "@/lib/manage/db";
import { requireOwner } from "@/lib/manage/auth";
import {
  ClientDetailView,
  type ClientDetailPayload,
} from "@/components/manage/clients/ClientDetailView";

export const dynamic = "force-dynamic";

export default async function ManageClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireOwner();
  const { id } = await params;

  const client = await db.client.findFirst({
    where: { id, deletedAt: null },
    include: {
      tags: { include: { tag: true } },
      contacts: { orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }] },
      projects: {
        where: { deletedAt: null },
        orderBy: { updatedAt: "desc" },
      },
      invoices: {
        where: { deletedAt: null },
        orderBy: { issueDate: "desc" },
        include: {
          allocations: {
            include: { payment: { select: { paidAt: true } } },
          },
        },
      },
      payments: { orderBy: { paidAt: "desc" } },
      fileLinks: { orderBy: { createdAt: "desc" } },
      clientNotes: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!client) notFound();

  const [comments, activities] = await Promise.all([
    db.comment.findMany({
      where: { entityType: "CLIENT", entityId: client.id },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    db.activityLog.findMany({
      where: { entityType: "CLIENT", entityId: client.id },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
  ]);

  const nonVoidInvoices = client.invoices.filter(
    (inv) => inv.kind === "INVOICE" && inv.status !== "VOID"
  );
  const ltvMinor = nonVoidInvoices.reduce((s, inv) => s + inv.paidMinor, 0);
  const outstandingMinor = nonVoidInvoices.reduce((s, inv) => s + inv.balanceMinor, 0);

  const paymentDelays: number[] = [];
  for (const inv of nonVoidInvoices) {
    if (inv.allocations.length > 0 && inv.status === "PAID") {
      const latestPaidAt = inv.allocations.reduce(
        (latest, a) => (a.payment.paidAt > latest ? a.payment.paidAt : latest),
        inv.allocations[0].payment.paidAt
      );
      const diffDays = Math.round(
        (latestPaidAt.getTime() - inv.dueDate.getTime()) / 86_400_000
      );
      paymentDelays.push(diffDays);
    }
  }
  const avgPaymentDelayDays =
    paymentDelays.length > 0
      ? Math.round(paymentDelays.reduce((a, b) => a + b, 0) / paymentDelays.length)
      : null;

  const payload: ClientDetailPayload = {
    client: {
      id: client.id,
      name: client.name,
      company: client.company,
      email: client.email,
      phone: client.phone,
      address: client.address,
      gstin: client.gstin,
      currency: client.currency,
      paymentTermsDays: client.paymentTermsDays,
      source: client.source,
      leadStage: client.leadStage,
      status: client.status,
      notes: client.notes,
      nextFollowUpAt: client.nextFollowUpAt ? client.nextFollowUpAt.toISOString() : null,
      tags: client.tags.map((t) => t.tag.name),
      createdAt: client.createdAt.toISOString(),
    },
    ltvMinor,
    outstandingMinor,
    avgPaymentDelayDays,
    contacts: client.contacts.map((c) => ({
      id: c.id,
      name: c.name,
      role: c.role,
      email: c.email,
      phone: c.phone,
      isPrimary: c.isPrimary,
    })),
    projects: client.projects.map((p) => ({
      id: p.id,
      name: p.name,
      code: p.code,
      stage: p.stage,
      status: p.status,
      budgetMinor: p.budgetMinor,
      currency: p.currency,
      color: p.color,
      deadline: p.deadline ? p.deadline.toISOString() : null,
    })),
    invoices: client.invoices.map((inv) => ({
      id: inv.id,
      number: inv.number,
      kind: inv.kind,
      status: inv.status,
      issueDate: inv.issueDate.toISOString(),
      dueDate: inv.dueDate.toISOString(),
      totalMinor: inv.totalMinor,
      balanceMinor: inv.balanceMinor,
      currency: inv.currency,
    })),
    payments: client.payments.map((pay) => ({
      id: pay.id,
      amountMinor: pay.amountMinor,
      currency: pay.currency,
      paidAt: pay.paidAt.toISOString(),
      method: pay.method,
      reference: pay.reference,
    })),
    files: client.fileLinks.map((f) => ({
      id: f.id,
      name: f.name,
      provider: f.provider,
      url: f.url,
      notes: f.notes,
    })),
    notesList: client.clientNotes.map((n) => ({
      id: n.id,
      title: n.title,
      content: n.content,
      createdAt: n.createdAt.toISOString(),
    })),
    comments: comments.map((c) => ({
      id: c.id,
      authorName: c.authorName,
      body: c.body,
      createdAt: c.createdAt.toISOString(),
    })),
    activities: activities.map((a) => ({
      id: a.id,
      action: a.action,
      summary: a.summary,
      createdAt: a.createdAt.toISOString(),
    })),
  };

  return <ClientDetailView data={payload} />;
}
