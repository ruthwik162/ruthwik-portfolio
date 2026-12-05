"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/manage/db";
import { requireOwner } from "@/lib/manage/auth";
import { logActivity } from "@/lib/manage/activity";
import { formatMoney, toMinorUnits } from "@/lib/manage/money";
import { CreateExpenseSchema } from "@/lib/manage/validation";
import type { ActionResult } from "@/app/manage/clients/actions";

export async function createExpenseAction(
  raw: z.infer<typeof CreateExpenseSchema>
): Promise<ActionResult<{ id: string }>> {
  await requireOwner();
  const parsed = CreateExpenseSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid expense." };
  }
  const d = parsed.data;

  const expense = await db.expense.create({
    data: {
      projectId: d.projectId || null,
      date: new Date(d.date),
      category: d.category,
      vendor: d.vendor,
      description: d.description || null,
      amountMinor: toMinorUnits(d.amountMajor),
      taxMinor: toMinorUnits(d.taxMajor),
      currency: d.currency.toUpperCase(),
      receiptUrl: d.receiptUrl || null,
    },
  });

  await logActivity({
    entityType: expense.projectId ? "PROJECT" : "EXPENSE",
    entityId: expense.projectId || expense.id,
    action: "EXPENSE_LOGGED",
    summary: `Logged ${expense.category} expense (${expense.vendor}) for ${formatMoney(expense.amountMinor, expense.currency)}`,
  });

  revalidatePath("/manage/expenses");
  if (expense.projectId) revalidatePath(`/manage/projects/${expense.projectId}`);
  revalidatePath("/manage");
  return { ok: true, data: { id: expense.id } };
}

export async function deleteExpenseAction(expenseId: string): Promise<ActionResult> {
  await requireOwner();
  if (!z.string().cuid().safeParse(expenseId).success) {
    return { ok: false, error: "Invalid expense ID." };
  }
  const deleted = await db.expense.delete({ where: { id: expenseId } });
  revalidatePath("/manage/expenses");
  if (deleted.projectId) revalidatePath(`/manage/projects/${deleted.projectId}`);
  return { ok: true };
}
