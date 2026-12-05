import * as React from "react";
import { db } from "@/lib/manage/db";
import { requireOwner } from "@/lib/manage/auth";
import { CalendarWorkspace } from "@/components/manage/calendar/CalendarWorkspace";
import type {
  CalendarClientRef,
  CalendarEventEditable,
  CalendarProjectRef,
} from "@/components/manage/calendar/EventDialog";
import type { UnifiedCalendarItem } from "@/components/manage/calendar/ProjectTimeline";

export const dynamic = "force-dynamic";

export default async function ManageCalendarPage() {
  await requireOwner();

  const [rawProjects, rawClients, rawEvents, rawMilestones, rawInvoices, rawTasks] =
    await Promise.all([
      db.project.findMany({
        where: { deletedAt: null },
        orderBy: { name: "asc" },
        select: { id: true, name: true, color: true, startDate: true, deadline: true },
      }),
      db.client.findMany({
        where: { deletedAt: null },
        orderBy: { name: "asc" },
        select: { id: true, name: true, company: true, nextFollowUpAt: true },
      }),
      db.calendarEvent.findMany({
        include: { project: { select: { name: true, color: true } } },
        orderBy: { startsAt: "asc" },
      }),
      db.milestone.findMany({
        where: { dueDate: { not: null } },
        include: { project: { select: { name: true, color: true, deletedAt: true } } },
      }),
      db.invoice.findMany({
        where: {
          deletedAt: null,
          kind: "INVOICE",
          status: { in: ["SENT", "VIEWED", "PARTIALLY_PAID", "OVERDUE"] },
        },
        include: {
          project: { select: { name: true, color: true } },
          client: { select: { company: true, name: true } },
        },
      }),
      db.task.findMany({
        where: { dueDate: { not: null }, status: { not: "DONE" } },
        include: { project: { select: { name: true, color: true, deletedAt: true } } },
      }),
    ]);

  const todayKey = new Date().toISOString().slice(0, 10);

  const projects: CalendarProjectRef[] = rawProjects.map((p) => ({
    id: p.id,
    name: p.name,
    color: p.color,
    startDate: p.startDate ? p.startDate.toISOString() : null,
    deadline: p.deadline ? p.deadline.toISOString() : null,
  }));

  const clients: CalendarClientRef[] = rawClients.map((c) => ({
    id: c.id,
    label: c.company ? `${c.company} (${c.name})` : c.name,
  }));

  const editableEvents: CalendarEventEditable[] = rawEvents.map((ev) => ({
    id: ev.id,
    title: ev.title,
    type: ev.type,
    projectId: ev.projectId,
    clientId: ev.clientId,
    startsAt: ev.startsAt.toISOString(),
    endsAt: ev.endsAt ? ev.endsAt.toISOString() : null,
    allDay: ev.allDay,
    locationOrLink: ev.locationOrLink,
    notes: ev.notes,
  }));

  const items: UnifiedCalendarItem[] = [];

  for (const ev of rawEvents) {
    const dateKey = ev.startsAt.toISOString().slice(0, 10);
    items.push({
      id: `ev-${ev.id}`,
      sourceKind: "EVENT",
      sourceId: ev.id,
      editableEventId: ev.id,
      title: ev.title,
      typeLabel: ev.type.replaceAll("_", " "),
      dateKey,
      projectId: ev.projectId,
      projectName: ev.project?.name ?? null,
      color: ev.project?.color ?? "#6B6B68",
      isOverdue: dateKey < todayKey && ev.type !== "PERSONAL",
    });
  }

  for (const ms of rawMilestones) {
    if (!ms.dueDate || ms.project.deletedAt) continue;
    const dateKey = ms.dueDate.toISOString().slice(0, 10);
    items.push({
      id: `ms-${ms.id}`,
      sourceKind: "MILESTONE",
      sourceId: ms.id,
      title: ms.title,
      typeLabel: "Milestone",
      dateKey,
      projectId: ms.projectId,
      projectName: ms.project.name,
      color: ms.project.color,
      isOverdue: dateKey < todayKey && ms.status !== "COMPLETED" && ms.status !== "INVOICED",
    });
  }

  for (const p of rawProjects) {
    if (!p.deadline) continue;
    const dateKey = p.deadline.toISOString().slice(0, 10);
    items.push({
      id: `dl-${p.id}`,
      sourceKind: "PROJECT_DEADLINE",
      sourceId: p.id,
      title: `${p.name} deadline`,
      typeLabel: "Deadline",
      dateKey,
      projectId: p.id,
      projectName: p.name,
      color: p.color,
      isOverdue: dateKey < todayKey,
    });
  }

  for (const inv of rawInvoices) {
    const dateKey = inv.dueDate.toISOString().slice(0, 10);
    items.push({
      id: `inv-${inv.id}`,
      sourceKind: "INVOICE_DUE",
      sourceId: inv.id,
      title: `${inv.number} (${inv.client.company || inv.client.name})`,
      typeLabel: "Invoice due",
      dateKey,
      projectId: inv.projectId,
      projectName: inv.project?.name ?? null,
      color: inv.project?.color ?? "#7D2F3D",
      isOverdue: dateKey < todayKey || inv.status === "OVERDUE",
    });
  }

  for (const c of rawClients) {
    if (!c.nextFollowUpAt) continue;
    const dateKey = c.nextFollowUpAt.toISOString().slice(0, 10);
    items.push({
      id: `fu-${c.id}`,
      sourceKind: "FOLLOW_UP",
      sourceId: c.id,
      title: `Follow-up: ${c.company || c.name}`,
      typeLabel: "Follow-up",
      dateKey,
      projectId: null,
      projectName: null,
      color: "#6B6B68",
      isOverdue: dateKey < todayKey,
    });
  }

  for (const t of rawTasks) {
    if (!t.dueDate || t.project.deletedAt) continue;
    const dateKey = t.dueDate.toISOString().slice(0, 10);
    items.push({
      id: `task-${t.id}`,
      sourceKind: "TASK",
      sourceId: t.id,
      title: t.title,
      typeLabel: "Task due",
      dateKey,
      projectId: t.projectId,
      projectName: t.project.name,
      color: t.project.color,
      isOverdue: dateKey < todayKey,
    });
  }

  return (
    <React.Suspense fallback={null}>
      <CalendarWorkspace
        projects={projects}
        clients={clients}
        editableEvents={editableEvents}
        items={items}
        todayKey={todayKey}
      />
    </React.Suspense>
  );
}
