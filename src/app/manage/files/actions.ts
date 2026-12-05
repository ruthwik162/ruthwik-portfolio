"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/manage/db";
import { requireOwner } from "@/lib/manage/auth";
import type { ActionResult } from "@/app/manage/clients/actions";

export async function deleteFileLinkAction(id: string): Promise<ActionResult> {
  await requireOwner();
  if (!z.string().cuid().safeParse(id).success) return { ok: false, error: "Invalid ID." };
  await db.fileLink.delete({ where: { id } });
  revalidatePath("/manage/files");
  return { ok: true };
}
