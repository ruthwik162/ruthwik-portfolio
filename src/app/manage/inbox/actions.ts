"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/manage/db";
import { requireOwner } from "@/lib/manage/auth";
import type { ActionResult } from "@/app/manage/clients/actions";

export async function markNotificationReadAction(id: string): Promise<ActionResult> {
  await requireOwner();
  if (!z.string().cuid().safeParse(id).success) return { ok: false, error: "Invalid ID." };
  await db.notification.update({ where: { id }, data: { readAt: new Date() } });
  revalidatePath("/manage/inbox");
  revalidatePath("/manage");
  return { ok: true };
}

export async function markAllNotificationsReadAction(): Promise<ActionResult> {
  await requireOwner();
  await db.notification.updateMany({
    where: { readAt: null },
    data: { readAt: new Date() },
  });
  revalidatePath("/manage/inbox");
  revalidatePath("/manage");
  return { ok: true };
}

export async function snoozeNotificationAction(id: string, days: number): Promise<ActionResult> {
  await requireOwner();
  if (!z.string().cuid().safeParse(id).success) return { ok: false, error: "Invalid ID." };
  const until = new Date();
  until.setDate(until.getDate() + Math.max(1, Math.min(30, days)));
  await db.notification.update({
    where: { id },
    data: { snoozedUntil: until },
  });
  revalidatePath("/manage/inbox");
  return { ok: true };
}

export async function deleteNotificationAction(id: string): Promise<ActionResult> {
  await requireOwner();
  if (!z.string().cuid().safeParse(id).success) return { ok: false, error: "Invalid ID." };
  await db.notification.delete({ where: { id } });
  revalidatePath("/manage/inbox");
  return { ok: true };
}
