import * as React from "react";
import { db } from "@/lib/manage/db";
import { requireOwner } from "@/lib/manage/auth";
import { ClientsWorkspace, type ClientListItem } from "@/components/manage/clients/ClientsWorkspace";

export const dynamic = "force-dynamic";

export default async function ManageClientsPage() {
  await requireOwner();

  const rawClients = await db.client.findMany({
    where: { deletedAt: null },
    orderBy: { updatedAt: "desc" },
    include: {
      tags: { include: { tag: true } },
      _count: { select: { projects: { where: { deletedAt: null } } } },
      invoices: {
        where: { deletedAt: null, kind: "INVOICE", status: { not: "VOID" } },
        select: { paidMinor: true, balanceMinor: true },
      },
    },
  });

  const clients: ClientListItem[] = rawClients.map((c) => ({
    id: c.id,
    name: c.name,
    company: c.company,
    email: c.email,
    phone: c.phone,
    currency: c.currency,
    leadStage: c.leadStage,
    status: c.status,
    source: c.source,
    nextFollowUpAt: c.nextFollowUpAt ? c.nextFollowUpAt.toISOString() : null,
    projectCount: c._count.projects,
    ltvMinor: c.invoices.reduce((sum, inv) => sum + inv.paidMinor, 0),
    outstandingMinor: c.invoices.reduce((sum, inv) => sum + inv.balanceMinor, 0),
    tags: c.tags.map((t) => t.tag.name),
  }));

  return (
    <React.Suspense fallback={null}>
      <ClientsWorkspace initialClients={clients} />
    </React.Suspense>
  );
}
