"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/manage/db";
import { requireOwner } from "@/lib/manage/auth";
import { logActivity } from "@/lib/manage/activity";
import {
  CreateTaskSchema,
  ManualTimeEntrySchema,
  MoveTaskSchema,
  UpdateTaskSchema,
} from "@/lib/manage/validation";
import type { ActionResult } from "@/app/manage/clients/actions";

function parseLabels(raw: string | undefined): string[] {
  if (!raw) return [];
  return Array.from(
    new Set(
      raw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    )
  );
}

function parseLinks(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(/\r?\n|,/)
    .map((s) => s.trim())
    .filter((s) => s.startsWith("http://") || s.startsWith("https://"));
}

function computeNextDueDate(base: Date | null, recurrence: "WEEKLY" | "MONTHLY"): Date {
  const next = new Date(base ?? new Date());
  if (recurrence === "WEEKLY") {
    next.setDate(next.getDate() + 7);
  } else {
    next.setMonth(next.getMonth() + 1);
  }
  return next;
}

export async function createTaskAction(
  raw: z.infer<typeof CreateTaskSchema>
): Promise<ActionResult<{ id: string }>> {
  await requireOwner();
  const parsed = CreateTaskSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid task." };
  }
  const d = parsed.data;
  const labelNames = parseLabels(d.labels);
  const links = parseLinks(d.attachmentLinks);

  const task = await db.$transaction(async (tx) => {
    const count = await tx.task.count({ where: { status: d.status } });
    const created = await tx.task.create({
      data: {
        projectId: d.projectId,
        title: d.title,
        description: d.description || null,
        status: d.status,
        priority: d.priority,
        dueDate: d.dueDate ? new Date(d.dueDate) : null,
        estimateMinutes: d.estimateMinutes ?? null,
        recurrence: d.recurrence,
        attachmentLinks: links,
        orderIndex: count,
        completedAt: d.status === "DONE" ? new Date() : null,
      },
    });

    for (const label of labelNames) {
      const tag = await tx.tag.upsert({
        where: { name: label },
        update: {},
        create: { name: label },
      });
      await tx.taskTag.create({
        data: { taskId: created.id, tagId: tag.id },
      });
    }

    return created;
  });

  await logActivity({
    entityType: "TASK",
    entityId: task.id,
    action: "TASK_CREATED",
    summary: `Created task "${task.title}"`,
  });

  revalidatePath("/manage/workflow");
  revalidatePath(`/manage/projects/${d.projectId}`);
  revalidatePath("/manage");
  return { ok: true, data: { id: task.id } };
}

export async function updateTaskAction(
  raw: z.infer<typeof UpdateTaskSchema>
): Promise<ActionResult> {
  await requireOwner();
  const parsed = UpdateTaskSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid task." };
  }
  const d = parsed.data;
  const labelNames = parseLabels(d.labels);
  const links = parseLinks(d.attachmentLinks);

  await db.$transaction(async (tx) => {
    await tx.task.update({
      where: { id: d.id },
      data: {
        projectId: d.projectId,
        title: d.title,
        description: d.description || null,
        status: d.status,
        priority: d.priority,
        dueDate: d.dueDate ? new Date(d.dueDate) : null,
        estimateMinutes: d.estimateMinutes ?? null,
        recurrence: d.recurrence,
        attachmentLinks: links,
        completedAt: d.status === "DONE" ? new Date() : null,
      },
    });

    await tx.taskTag.deleteMany({ where: { taskId: d.id } });
    for (const label of labelNames) {
      const tag = await tx.tag.upsert({
        where: { name: label },
        update: {},
        create: { name: label },
      });
      await tx.taskTag.create({
        data: { taskId: d.id, tagId: tag.id },
      });
    }
  });

  revalidatePath("/manage/workflow");
  revalidatePath(`/manage/projects/${d.projectId}`);
  return { ok: true };
}

export async function moveTaskStatusAction(
  raw: z.infer<typeof MoveTaskSchema>
): Promise<ActionResult<{ spawnedNextId?: string }>> {
  await requireOwner();
  const parsed = MoveTaskSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Invalid task move." };

  const existing = await db.task.findUnique({
    where: { id: parsed.data.taskId },
    include: { subtasks: { orderBy: { orderIndex: "asc" } }, tags: true },
  });
  if (!existing) return { ok: false, error: "Task not found." };
  if (existing.status === parsed.data.status) return { ok: true };

  let spawnedNextId: string | undefined;

  await db.$transaction(async (tx) => {
    const isNowDone = parsed.data.status === "DONE";
    await tx.task.update({
      where: { id: existing.id },
      data: {
        status: parsed.data.status,
        completedAt: isNowDone ? new Date() : null,
      },
    });

    if (
      isNowDone &&
      (existing.recurrence === "WEEKLY" || existing.recurrence === "MONTHLY")
    ) {
      const nextDue = computeNextDueDate(existing.dueDate, existing.recurrence);
      const nextTask = await tx.task.create({
        data: {
          projectId: existing.projectId,
          title: existing.title,
          description: existing.description,
          status: "TODO",
          priority: existing.priority,
          dueDate: nextDue,
          estimateMinutes: existing.estimateMinutes,
          recurrence: existing.recurrence,
          attachmentLinks: existing.attachmentLinks,
          orderIndex: existing.orderIndex,
        },
      });
      if (existing.subtasks.length > 0) {
        await tx.subtask.createMany({
          data: existing.subtasks.map((s) => ({
            taskId: nextTask.id,
            title: s.title,
            completed: false,
            orderIndex: s.orderIndex,
          })),
        });
      }
      if (existing.tags.length > 0) {
        await tx.taskTag.createMany({
          data: existing.tags.map((t) => ({ taskId: nextTask.id, tagId: t.tagId })),
        });
      }
      spawnedNextId = nextTask.id;
    }
  });

  await logActivity({
    entityType: "TASK",
    entityId: existing.id,
    action: "TASK_MOVED",
    summary: spawnedNextId
      ? `Completed recurring task "${existing.title}" and scheduled next occurrence`
      : `Moved "${existing.title}" to ${parsed.data.status.replaceAll("_", " ")}`,
  });

  revalidatePath("/manage/workflow");
  revalidatePath(`/manage/projects/${existing.projectId}`);
  revalidatePath("/manage");
  return { ok: true, data: { spawnedNextId } };
}

export async function deleteTaskAction(taskId: string): Promise<ActionResult> {
  await requireOwner();
  if (!z.string().cuid().safeParse(taskId).success) return { ok: false, error: "Invalid task ID." };

  const deleted = await db.task.delete({ where: { id: taskId } });
  revalidatePath("/manage/workflow");
  revalidatePath(`/manage/projects/${deleted.projectId}`);
  return { ok: true };
}

export async function addSubtaskAction(taskId: string, title: string): Promise<ActionResult> {
  await requireOwner();
  const parsed = z
    .object({ taskId: z.string().cuid(), title: z.string().trim().min(1).max(200) })
    .safeParse({ taskId, title });
  if (!parsed.success) return { ok: false, error: "Subtask title is required." };

  const count = await db.subtask.count({ where: { taskId: parsed.data.taskId } });
  await db.subtask.create({
    data: {
      taskId: parsed.data.taskId,
      title: parsed.data.title,
      orderIndex: count,
    },
  });

  revalidatePath("/manage/workflow");
  return { ok: true };
}

export async function toggleSubtaskAction(
  subtaskId: string,
  completed: boolean
): Promise<ActionResult> {
  await requireOwner();
  if (!z.string().cuid().safeParse(subtaskId).success) {
    return { ok: false, error: "Invalid subtask ID." };
  }
  await db.subtask.update({ where: { id: subtaskId }, data: { completed } });
  revalidatePath("/manage/workflow");
  return { ok: true };
}

export async function deleteSubtaskAction(subtaskId: string): Promise<ActionResult> {
  await requireOwner();
  if (!z.string().cuid().safeParse(subtaskId).success) {
    return { ok: false, error: "Invalid subtask ID." };
  }
  await db.subtask.delete({ where: { id: subtaskId } });
  revalidatePath("/manage/workflow");
  return { ok: true };
}

export async function startTaskTimerAction(taskId: string): Promise<ActionResult<{ id: string }>> {
  await requireOwner();
  if (!z.string().cuid().safeParse(taskId).success) {
    return { ok: false, error: "Invalid task ID." };
  }

  const task = await db.task.findUnique({
    where: { id: taskId },
    include: { project: { select: { id: true, hourlyRateMinor: true } } },
  });
  if (!task) return { ok: false, error: "Task not found." };

  const now = new Date();

  const entry = await db.$transaction(async (tx) => {
    const running = await tx.timeEntry.findMany({ where: { endedAt: null } });
    for (const r of running) {
      const mins = Math.max(1, Math.round((now.getTime() - r.startedAt.getTime()) / 60_000));
      await tx.timeEntry.update({
        where: { id: r.id },
        data: { endedAt: now, durationMinutes: mins },
      });
    }

    return tx.timeEntry.create({
      data: {
        projectId: task.projectId,
        taskId: task.id,
        description: task.title,
        startedAt: now,
        endedAt: null,
        durationMinutes: 0,
        billable: true,
        hourlyRateMinor: task.project.hourlyRateMinor,
      },
    });
  });

  revalidatePath("/manage/workflow");
  revalidatePath(`/manage/projects/${task.projectId}`);
  return { ok: true, data: { id: entry.id } };
}

export async function stopTimerAction(entryId: string): Promise<ActionResult> {
  await requireOwner();
  if (!z.string().cuid().safeParse(entryId).success) {
    return { ok: false, error: "Invalid timer entry ID." };
  }

  const entry = await db.timeEntry.findUnique({ where: { id: entryId } });
  if (!entry) return { ok: false, error: "Timer entry not found." };
  if (entry.endedAt) return { ok: true };

  const now = new Date();
  const durationMinutes = Math.max(
    1,
    Math.round((now.getTime() - entry.startedAt.getTime()) / 60_000)
  );

  await db.timeEntry.update({
    where: { id: entry.id },
    data: { endedAt: now, durationMinutes },
  });

  await logActivity({
    entityType: "PROJECT",
    entityId: entry.projectId,
    action: "TIME_LOGGED",
    summary: `Logged ${durationMinutes} min${entry.description ? ` on "${entry.description}"` : ""}`,
  });

  revalidatePath("/manage/workflow");
  revalidatePath(`/manage/projects/${entry.projectId}`);
  return { ok: true };
}

export async function createManualTimeEntryAction(
  raw: z.infer<typeof ManualTimeEntrySchema>
): Promise<ActionResult> {
  await requireOwner();
  const parsed = ManualTimeEntrySchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid time entry." };
  }
  const d = parsed.data;
  const startedAt = d.startedAt ? new Date(d.startedAt) : new Date();
  const endedAt = new Date(startedAt.getTime() + d.durationMinutes * 60_000);

  const project = await db.project.findUnique({
    where: { id: d.projectId },
    select: { hourlyRateMinor: true },
  });

  await db.timeEntry.create({
    data: {
      projectId: d.projectId,
      taskId: d.taskId ?? null,
      description: d.description || null,
      startedAt,
      endedAt,
      durationMinutes: d.durationMinutes,
      billable: d.billable,
      hourlyRateMinor: project?.hourlyRateMinor ?? null,
    },
  });

  await logActivity({
    entityType: "PROJECT",
    entityId: d.projectId,
    action: "TIME_LOGGED",
    summary: `Logged ${d.durationMinutes} min manually`,
  });

  revalidatePath("/manage/workflow");
  revalidatePath(`/manage/projects/${d.projectId}`);
  return { ok: true };
}

export async function deleteTimeEntryAction(entryId: string): Promise<ActionResult> {
  await requireOwner();
  if (!z.string().cuid().safeParse(entryId).success) {
    return { ok: false, error: "Invalid entry ID." };
  }
  const entry = await db.timeEntry.delete({ where: { id: entryId } });
  revalidatePath("/manage/workflow");
  revalidatePath(`/manage/projects/${entry.projectId}`);
  return { ok: true };
}
