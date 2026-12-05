import * as React from "react";
import { db } from "@/lib/manage/db";
import { requireOwner } from "@/lib/manage/auth";
import { ProjectsWorkspace, type ProjectListItem } from "@/components/manage/projects/ProjectsWorkspace";

export const dynamic = "force-dynamic";

export default async function ManageProjectsPage() {
  await requireOwner();

  const [rawProjects, rawClients] = await Promise.all([
    db.project.findMany({
      where: { deletedAt: null },
      orderBy: { updatedAt: "desc" },
      include: {
        client: { select: { name: true, company: true } },
        checklistItems: { select: { completed: true } },
        invoices: {
          where: { deletedAt: null, kind: "INVOICE", status: { not: "VOID" } },
          select: { totalMinor: true, paidMinor: true },
        },
      },
    }),
    db.client.findMany({
      where: { deletedAt: null },
      orderBy: { name: "asc" },
      select: { id: true, name: true, company: true, currency: true },
    }),
  ]);

  const projects: ProjectListItem[] = rawProjects.map((p) => ({
    id: p.id,
    name: p.name,
    code: p.code,
    clientId: p.clientId,
    clientName: p.client.company || p.client.name,
    type: p.type,
    stage: p.stage,
    status: p.status,
    priority: p.priority,
    billingType: p.billingType,
    budgetMinor: p.budgetMinor,
    invoicedMinor: p.invoices.reduce((s, i) => s + i.totalMinor, 0),
    paidMinor: p.invoices.reduce((s, i) => s + i.paidMinor, 0),
    currency: p.currency,
    color: p.color,
    deadline: p.deadline ? p.deadline.toISOString() : null,
    completedChecklist: p.checklistItems.filter((c) => c.completed).length,
    totalChecklist: p.checklistItems.length,
  }));

  const clients = rawClients.map((c) => ({
    id: c.id,
    label: c.company ? `${c.company} (${c.name})` : c.name,
    currency: c.currency,
  }));

  return (
    <React.Suspense fallback={null}>
      <ProjectsWorkspace projects={projects} clients={clients} />
    </React.Suspense>
  );
}
