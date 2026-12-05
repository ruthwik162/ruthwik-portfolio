"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/manage/db";
import { requireOwner } from "@/lib/manage/auth";
import { logActivity } from "@/lib/manage/activity";
import {
  CreateCalendarEventSchema,
  RescheduleMilestoneSchema,
  UpdateCalendarEventSchema,
} from "@/lib/manage/validation";
import type { ActionResult } from "@/app/manage/clients/actions";

export async function createCalendarEventAction(
  raw: z.infer<typeof CreateCalendarEventSchema>
): Promise<ActionResult<{ id: string }>> {
  await requireOwner();
  const parsed = CreateCalendarEventSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid event." };
  }
  const d = parsed.data;

  const event = await db.calendarEvent.create({
    data: {
      title: d.title,
      type: d.type,
      projectId: d.projectId || null,
      clientId: d.clientId || null,
      startsAt: new Date(d.startsAt),
      endsAt: d.endsAt ? new Date(d.endsAt) : null,
      allDay: d.allDay,
      locationOrLink: d.locationOrLink || null,
      notes: d.notes || null,
    },
  });

  await logActivity({
    entityType: event.projectId ? "PROJECT" : event.clientId ? "CLIENT" : "SYSTEM",
    entityId: event.projectId || event.clientId || event.id,
    action: "EVENT_CREATED",
    summary: `Scheduled ${event.type.replaceAll("_", " ").toLowerCase()}: "${event.title}"`,
  });

  revalidatePath("/manage/calendar");
  if (event.projectId) revalidatePath(`/manage/projects/${event.projectId}`);
  revalidatePath("/manage");
  return { ok: true, data: { id: event.id } };
}

export async function updateCalendarEventAction(
  raw: z.infer<typeof UpdateCalendarEventSchema>
): Promise<ActionResult> {
  await requireOwner();
  const parsed = UpdateCalendarEventSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid event." };
  }
  const d = parsed.data;

  const event = await db.calendarEvent.update({
    where: { id: d.id },
    data: {
      title: d.title,
      type: d.type,
      projectId: d.projectId || null,
      clientId: d.clientId || null,
      startsAt: new Date(d.startsAt),
      endsAt: d.endsAt ? new Date(d.endsAt) : null,
      allDay: d.allDay,
      locationOrLink: d.locationOrLink || null,
      notes: d.notes || null,
    },
  });

  revalidatePath("/manage/calendar");
  if (event.projectId) revalidatePath(`/manage/projects/${event.projectId}`);
  return { ok: true };
}

export async function deleteCalendarEventAction(eventId: string): Promise<ActionResult> {
  await requireOwner();
  if (!z.string().cuid().safeParse(eventId).success) {
    return { ok: false, error: "Invalid event ID." };
  }
  const deleted = await db.calendarEvent.delete({ where: { id: eventId } });
  revalidatePath("/manage/calendar");
  if (deleted.projectId) revalidatePath(`/manage/projects/${deleted.projectId}`);
  return { ok: true };
}

export async function rescheduleMilestoneAction(
  raw: z.infer<typeof RescheduleMilestoneSchema>
): Promise<ActionResult> {
  await requireOwner();
  const parsed = RescheduleMilestoneSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Invalid milestone reschedule." };

  const targetDate = new Date(`${parsed.data.dueDate.slice(0, 10)}T10:00:00.000Z`);
  if (Number.isNaN(targetDate.getTime())) {
    return { ok: false, error: "Invalid target date." };
  }

  const updated = await db.milestone.update({
    where: { id: parsed.data.milestoneId },
    data: { dueDate: targetDate },
  });

  await logActivity({
    entityType: "PROJECT",
    entityId: updated.projectId,
    action: "MILESTONE_RESCHEDULED",
    summary: `Rescheduled milestone "${updated.title}" to ${parsed.data.dueDate.slice(0, 10)}`,
  });

  revalidatePath("/manage/calendar");
  revalidatePath(`/manage/projects/${updated.projectId}`);
  return { ok: true };
}
