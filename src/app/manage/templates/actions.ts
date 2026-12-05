"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/manage/db";
import { requireOwner } from "@/lib/manage/auth";
import { logActivity } from "@/lib/manage/activity";
import type { ActionResult } from "@/app/manage/clients/actions";

const TEMPLATE_KINDS = [
  "PROPOSAL",
  "CONTRACT",
  "INVOICE_NOTE",
  "EMAIL_REMINDER",
  "CHECKLIST",
  "TASK_SET",
] as const;

const CreateTemplateSchema = z.object({
  kind: z.enum(TEMPLATE_KINDS),
  name: z.string().trim().min(1).max(160),
  subject: z.string().trim().max(240).optional().or(z.literal("")),
  content: z.string().trim().min(1).max(8000),
});

export async function createTemplateAction(
  raw: z.infer<typeof CreateTemplateSchema>
): Promise<ActionResult> {
  await requireOwner();
  const parsed = CreateTemplateSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid template." };
  }
  const d = parsed.data;
  const isList = d.kind === "CHECKLIST" || d.kind === "TASK_SET";
  const bodyOrJson = isList
    ? d.content
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean)
    : { body: d.content };

  await db.template.create({
    data: {
      kind: d.kind,
      name: d.name,
      subject: d.subject || null,
      bodyOrJson,
    },
  });

  revalidatePath("/manage/templates");
  return { ok: true };
}

export async function deleteTemplateAction(id: string): Promise<ActionResult> {
  await requireOwner();
  if (!z.string().cuid().safeParse(id).success) return { ok: false, error: "Invalid ID." };
  await db.template.delete({ where: { id } });
  revalidatePath("/manage/templates");
  return { ok: true };
}

export async function applyTemplateToProjectAction(
  templateId: string,
  projectId: string
): Promise<ActionResult<{ count: number }>> {
  await requireOwner();
  if (!z.string().cuid().safeParse(templateId).success || !z.string().cuid().safeParse(projectId).success) {
    return { ok: false, error: "Invalid template or project ID." };
  }

  const tpl = await db.template.findUnique({ where: { id: templateId } });
  if (!tpl) return { ok: false, error: "Template not found." };

  const items = Array.isArray(tpl.bodyOrJson)
    ? tpl.bodyOrJson.map(String).filter(Boolean)
    : [];

  if (items.length === 0) {
    return { ok: false, error: "Template has no checklist or task items to apply." };
  }

  if (tpl.kind === "CHECKLIST") {
    const existingCount = await db.checklistItem.count({ where: { projectId } });
    await db.checklistItem.createMany({
      data: items.map((title, idx) => ({
        projectId,
        title,
        category: tpl.name,
        completed: false,
        orderIndex: existingCount + idx,
      })),
    });
  } else if (tpl.kind === "TASK_SET") {
    const existingCount = await db.task.count({ where: { projectId } });
    await db.task.createMany({
      data: items.map((title, idx) => ({
        projectId,
        title,
        status: "TODO",
        priority: "MEDIUM",
        orderIndex: existingCount + idx,
      })),
    });
  } else {
    return { ok: false, error: "Only Checklist and Task Set templates can be applied to a project." };
  }

  await logActivity({
    entityType: "PROJECT",
    entityId: projectId,
    action: "TEMPLATE_APPLIED",
    summary: `Applied template "${tpl.name}" (${items.length} items)`,
  });

  revalidatePath(`/manage/projects/${projectId}`);
  revalidatePath("/manage/workflow");
  return { ok: true, data: { count: items.length } };
}
