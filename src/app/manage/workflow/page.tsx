import * as React from "react";
import { db } from "@/lib/manage/db";
import { requireOwner } from "@/lib/manage/auth";
import {
  WorkflowWorkspace,
  type ActiveTimerInfo,
} from "@/components/manage/workflow/WorkflowWorkspace";
import type { WorkflowTaskItem } from "@/components/manage/workflow/TaskDrawer";

export const dynamic = "force-dynamic";

export default async function ManageWorkflowPage() {
  await requireOwner();

  const [rawTasks, projects, runningTimer, comments] = await Promise.all([
    db.task.findMany({
      orderBy: [{ orderIndex: "asc" }, { createdAt: "desc" }],
      include: {
        project: { select: { id: true, name: true, color: true } },
        subtasks: { orderBy: { orderIndex: "asc" } },
        tags: { include: { tag: true } },
        timeEntries: { orderBy: { startedAt: "desc" } },
      },
    }),
    db.project.findMany({
      where: { deletedAt: null },
      orderBy: { name: "asc" },
      select: { id: true, name: true, color: true },
    }),
    db.timeEntry.findFirst({
      where: { endedAt: null },
      orderBy: { startedAt: "desc" },
      include: { project: { select: { name: true } } },
    }),
    db.comment.findMany({
      where: { entityType: "TASK" },
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
  ]);

  const commentsByTask = new Map<string, WorkflowTaskItem["comments"]>();
  for (const c of comments) {
    const arr = commentsByTask.get(c.entityId) ?? [];
    arr.push({
      id: c.id,
      authorName: c.authorName,
      body: c.body,
      createdAt: c.createdAt.toISOString(),
    });
    commentsByTask.set(c.entityId, arr);
  }

  const tasks: WorkflowTaskItem[] = rawTasks.map((t) => ({
    id: t.id,
    projectId: t.projectId,
    projectName: t.project.name,
    projectColor: t.project.color,
    title: t.title,
    description: t.description,
    status: t.status,
    priority: t.priority,
    dueDate: t.dueDate ? t.dueDate.toISOString() : null,
    estimateMinutes: t.estimateMinutes,
    recurrence: t.recurrence === "WEEKLY" || t.recurrence === "MONTHLY" ? t.recurrence : "NONE",
    attachmentLinks: t.attachmentLinks,
    labels: t.tags.map((tg) => tg.tag.name),
    subtasks: t.subtasks.map((s) => ({
      id: s.id,
      title: s.title,
      completed: s.completed,
    })),
    timeEntries: t.timeEntries.map((te) => ({
      id: te.id,
      description: te.description,
      startedAt: te.startedAt.toISOString(),
      endedAt: te.endedAt ? te.endedAt.toISOString() : null,
      durationMinutes: te.durationMinutes,
      billable: te.billable,
    })),
    comments: commentsByTask.get(t.id) ?? [],
  }));

  const activeTimer: ActiveTimerInfo | null = runningTimer
    ? {
        entryId: runningTimer.id,
        taskId: runningTimer.taskId,
        projectName: runningTimer.project.name,
        description: runningTimer.description || "Work session",
        startedAt: runningTimer.startedAt.toISOString(),
      }
    : null;

  const now = new Date();
  const todayKey = now.toISOString().slice(0, 10);
  const weekEnd = new Date(now);
  weekEnd.setDate(weekEnd.getDate() + 7);
  const weekEndKey = weekEnd.toISOString().slice(0, 10);

  return (
    <React.Suspense fallback={null}>
      <WorkflowWorkspace
        initialTasks={tasks}
        projects={projects}
        activeTimer={activeTimer}
        todayKey={todayKey}
        weekEndKey={weekEndKey}
      />
    </React.Suspense>
  );
}
