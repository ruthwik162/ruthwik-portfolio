import { notFound } from "next/navigation";
import { db } from "@/lib/manage/db";
import { requireOwner } from "@/lib/manage/auth";
import {
  ProjectDetailView,
  type ProjectDetailPayload,
} from "@/components/manage/projects/ProjectDetailView";

export const dynamic = "force-dynamic";

export default async function ManageProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireOwner();
  const { id } = await params;

  const project = await db.project.findFirst({
    where: { id, deletedAt: null },
    include: {
      client: { select: { id: true, name: true, company: true } },
      checklistItems: { orderBy: { orderIndex: "asc" } },
      milestones: { orderBy: { orderIndex: "asc" } },
      scopeChanges: { orderBy: { createdAt: "desc" } },
      tasks: { orderBy: { orderIndex: "asc" } },
      calendarEvents: { orderBy: { startsAt: "asc" } },
      timeEntries: { orderBy: { startedAt: "desc" } },
      invoices: {
        where: { deletedAt: null },
        orderBy: { issueDate: "desc" },
      },
      expenses: { orderBy: { date: "desc" } },
      fileLinks: { orderBy: { createdAt: "desc" } },
      notes: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!project) notFound();

  const [comments, activities] = await Promise.all([
    db.comment.findMany({
      where: { entityType: "PROJECT", entityId: project.id },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    db.activityLog.findMany({
      where: { entityType: "PROJECT", entityId: project.id },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
  ]);

  const nonVoidInvoices = project.invoices.filter(
    (inv) => inv.kind === "INVOICE" && inv.status !== "VOID"
  );

  const payload: ProjectDetailPayload = {
    project: {
      id: project.id,
      clientId: project.clientId,
      clientName: project.client.company || project.client.name,
      name: project.name,
      code: project.code,
      type: project.type,
      stage: project.stage,
      status: project.status,
      priority: project.priority,
      billingType: project.billingType,
      budgetMinor: project.budgetMinor,
      hourlyRateMinor: project.hourlyRateMinor,
      currency: project.currency,
      color: project.color,
      startDate: project.startDate ? project.startDate.toISOString() : null,
      deadline: project.deadline ? project.deadline.toISOString() : null,
      repoUrl: project.repoUrl,
      liveUrl: project.liveUrl,
      techStack: project.techStack,
    },
    invoicedMinor: nonVoidInvoices.reduce((s, i) => s + i.totalMinor, 0),
    paidMinor: nonVoidInvoices.reduce((s, i) => s + i.paidMinor, 0),
    expensesMinor: project.expenses.reduce((s, e) => s + e.amountMinor, 0),
    totalMinutes: project.timeEntries.reduce((s, t) => s + t.durationMinutes, 0),
    checklist: project.checklistItems.map((c) => ({
      id: c.id,
      title: c.title,
      category: c.category,
      completed: c.completed,
      linkedTaskId: c.linkedTaskId,
    })),
    milestones: project.milestones.map((m) => ({
      id: m.id,
      title: m.title,
      description: m.description,
      dueDate: m.dueDate ? m.dueDate.toISOString() : null,
      amountMinor: m.amountMinor,
      status: m.status,
      invoiceId: m.invoiceId,
    })),
    scopeChanges: project.scopeChanges.map((sc) => ({
      id: sc.id,
      title: sc.title,
      description: sc.description,
      amountMinor: sc.amountMinor,
      status: sc.status,
      invoiceId: sc.invoiceId,
      createdAt: sc.createdAt.toISOString(),
    })),
    tasks: project.tasks.map((t) => ({
      id: t.id,
      title: t.title,
      status: t.status,
      priority: t.priority,
      dueDate: t.dueDate ? t.dueDate.toISOString() : null,
    })),
    events: project.calendarEvents.map((ev) => ({
      id: ev.id,
      title: ev.title,
      type: ev.type,
      startsAt: ev.startsAt.toISOString(),
    })),
    timeEntries: project.timeEntries.map((te) => ({
      id: te.id,
      description: te.description,
      startedAt: te.startedAt.toISOString(),
      durationMinutes: te.durationMinutes,
      billable: te.billable,
    })),
    invoices: project.invoices.map((inv) => ({
      id: inv.id,
      number: inv.number,
      status: inv.status,
      issueDate: inv.issueDate.toISOString(),
      dueDate: inv.dueDate.toISOString(),
      totalMinor: inv.totalMinor,
      balanceMinor: inv.balanceMinor,
      currency: inv.currency,
    })),
    files: project.fileLinks.map((f) => ({
      id: f.id,
      name: f.name,
      provider: f.provider,
      url: f.url,
    })),
    notesList: project.notes.map((n) => ({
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

  return <ProjectDetailView data={payload} />;
}
