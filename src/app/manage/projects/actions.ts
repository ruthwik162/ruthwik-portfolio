"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/manage/db";
import { requireOwner } from "@/lib/manage/auth";
import { logActivity } from "@/lib/manage/activity";
import { toMinorUnits, computeInvoiceTotals } from "@/lib/manage/money";
import { formatInvoiceNumber } from "@/lib/manage/invoice-logic";
import {
  CreateProjectSchema,
  UpdateProjectSchema,
  CreateMilestoneSchema,
  CreateScopeChangeSchema,
  PROJECT_STAGES,
  MILESTONE_STATUSES,
  SCOPE_CHANGE_STATUSES,
} from "@/lib/manage/validation";
import type { ActionResult } from "@/app/manage/clients/actions";

const DEFAULT_CHECKLIST_ITEMS = [
  "Contract signed",
  "Advance received",
  "Assets received",
  "Domain access",
  "Kickoff done",
];

function parseCsvList(raw: string | undefined): string[] {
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

export async function createProjectAction(
  raw: z.infer<typeof CreateProjectSchema>
): Promise<ActionResult<{ id: string }>> {
  await requireOwner();
  const parsed = CreateProjectSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid project data." };
  }

  const d = parsed.data;
  const project = await db.$transaction(async (tx) => {
    const created = await tx.project.create({
      data: {
        clientId: d.clientId,
        name: d.name,
        code: d.code || null,
        type: d.type,
        stage: d.stage,
        status: d.status,
        priority: d.priority,
        billingType: d.billingType,
        budgetMinor: toMinorUnits(d.budgetMajor),
        hourlyRateMinor: d.hourlyRateMajor ? toMinorUnits(d.hourlyRateMajor) : null,
        currency: d.currency.toUpperCase(),
        color: d.color,
        startDate: d.startDate ? new Date(d.startDate) : null,
        deadline: d.deadline ? new Date(d.deadline) : null,
        repoUrl: d.repoUrl || null,
        liveUrl: d.liveUrl || null,
        techStack: parseCsvList(d.techStack),
      },
    });

    await tx.projectStageLog.create({
      data: {
        projectId: created.id,
        fromStage: null,
        toStage: d.stage,
        note: "Project created",
      },
    });

    if (d.includeDefaultChecklist) {
      await tx.checklistItem.createMany({
        data: DEFAULT_CHECKLIST_ITEMS.map((title, idx) => ({
          projectId: created.id,
          title,
          category: "Setup",
          completed: false,
          orderIndex: idx,
        })),
      });
    }

    if (d.milestones.length > 0) {
      await tx.milestone.createMany({
        data: d.milestones.map((m, idx) => ({
          projectId: created.id,
          title: m.title,
          dueDate: m.dueDate ? new Date(m.dueDate) : null,
          amountMinor: m.amountMajor && m.amountMajor > 0 ? toMinorUnits(m.amountMajor) : null,
          status: "PENDING",
          orderIndex: idx,
        })),
      });
    }

    return created;
  });

  await logActivity({
    entityType: "PROJECT",
    entityId: project.id,
    action: "PROJECT_CREATED",
    summary: `Created project ${project.name}`,
  });

  revalidatePath("/manage");
  revalidatePath("/manage/projects");
  revalidatePath(`/manage/clients/${d.clientId}`);
  return { ok: true, data: { id: project.id } };
}

export async function updateProjectAction(
  raw: z.infer<typeof UpdateProjectSchema>
): Promise<ActionResult> {
  await requireOwner();
  const parsed = UpdateProjectSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid project data." };
  }
  const d = parsed.data;

  await db.project.update({
    where: { id: d.id },
    data: {
      name: d.name,
      code: d.code || null,
      type: d.type,
      status: d.status,
      priority: d.priority,
      billingType: d.billingType,
      budgetMinor: toMinorUnits(d.budgetMajor),
      hourlyRateMinor: d.hourlyRateMajor ? toMinorUnits(d.hourlyRateMajor) : null,
      color: d.color,
      startDate: d.startDate ? new Date(d.startDate) : null,
      deadline: d.deadline ? new Date(d.deadline) : null,
      repoUrl: d.repoUrl || null,
      liveUrl: d.liveUrl || null,
      techStack: parseCsvList(d.techStack),
    },
  });

  await logActivity({
    entityType: "PROJECT",
    entityId: d.id,
    action: "PROJECT_UPDATED",
    summary: `Updated project settings for ${d.name}`,
  });

  revalidatePath("/manage/projects");
  revalidatePath(`/manage/projects/${d.id}`);
  return { ok: true };
}

const StageUpdateSchema = z.object({
  projectId: z.string().cuid(),
  stage: z.enum(PROJECT_STAGES),
  note: z.string().trim().max(300).optional(),
});

export async function updateProjectStageAction(
  raw: z.infer<typeof StageUpdateSchema>
): Promise<ActionResult> {
  await requireOwner();
  const parsed = StageUpdateSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Invalid stage." };

  const existing = await db.project.findUnique({
    where: { id: parsed.data.projectId },
    select: { id: true, name: true, stage: true },
  });
  if (!existing) return { ok: false, error: "Project not found." };
  if (existing.stage === parsed.data.stage) return { ok: true };

  await db.$transaction([
    db.project.update({
      where: { id: existing.id },
      data: { stage: parsed.data.stage },
    }),
    db.projectStageLog.create({
      data: {
        projectId: existing.id,
        fromStage: existing.stage,
        toStage: parsed.data.stage,
        note: parsed.data.note || null,
      },
    }),
  ]);

  await logActivity({
    entityType: "PROJECT",
    entityId: existing.id,
    action: "STAGE_CHANGED",
    summary: `Moved ${existing.name} from ${existing.stage.replaceAll("_", " ")} to ${parsed.data.stage.replaceAll("_", " ")}`,
  });

  revalidatePath("/manage/projects");
  revalidatePath(`/manage/projects/${existing.id}`);
  return { ok: true };
}

export async function softDeleteProjectAction(projectId: string): Promise<ActionResult> {
  await requireOwner();
  if (!z.string().cuid().safeParse(projectId).success) {
    return { ok: false, error: "Invalid project ID." };
  }
  await db.project.update({
    where: { id: projectId },
    data: { deletedAt: new Date() },
  });
  revalidatePath("/manage/projects");
  revalidatePath("/manage");
  return { ok: true };
}

export async function toggleChecklistItemAction(
  itemId: string,
  completed: boolean
): Promise<ActionResult> {
  await requireOwner();
  if (!z.string().cuid().safeParse(itemId).success) {
    return { ok: false, error: "Invalid checklist item." };
  }
  const item = await db.checklistItem.update({
    where: { id: itemId },
    data: { completed },
  });

  await logActivity({
    entityType: "PROJECT",
    entityId: item.projectId,
    action: "CHECKLIST_TOGGLED",
    summary: `${completed ? "Completed" : "Reopened"} setup step "${item.title}"`,
  });

  revalidatePath(`/manage/projects/${item.projectId}`);
  return { ok: true };
}

export async function addChecklistItemAction(
  projectId: string,
  title: string
): Promise<ActionResult> {
  await requireOwner();
  const parsed = z.object({ projectId: z.string().cuid(), title: z.string().trim().min(1).max(160) }).safeParse({
    projectId,
    title,
  });
  if (!parsed.success) return { ok: false, error: "Checklist title is required." };

  const count = await db.checklistItem.count({ where: { projectId: parsed.data.projectId } });
  await db.checklistItem.create({
    data: {
      projectId: parsed.data.projectId,
      title: parsed.data.title,
      category: "Setup",
      completed: false,
      orderIndex: count,
    },
  });

  revalidatePath(`/manage/projects/${parsed.data.projectId}`);
  return { ok: true };
}

export async function createLinkedTaskForChecklistAction(
  checklistItemId: string
): Promise<ActionResult<{ taskId: string }>> {
  await requireOwner();
  if (!z.string().cuid().safeParse(checklistItemId).success) {
    return { ok: false, error: "Invalid checklist item ID." };
  }
  const item = await db.checklistItem.findUnique({ where: { id: checklistItemId } });
  if (!item) return { ok: false, error: "Checklist item not found." };
  if (item.linkedTaskId) return { ok: true, data: { taskId: item.linkedTaskId } };

  const task = await db.$transaction(async (tx) => {
    const createdTask = await tx.task.create({
      data: {
        projectId: item.projectId,
        title: item.title,
        status: item.completed ? "DONE" : "TODO",
        priority: "MEDIUM",
        completedAt: item.completed ? new Date() : null,
      },
    });
    await tx.checklistItem.update({
      where: { id: item.id },
      data: { linkedTaskId: createdTask.id },
    });
    return createdTask;
  });

  await logActivity({
    entityType: "PROJECT",
    entityId: item.projectId,
    action: "TASK_LINKED",
    summary: `Linked checklist item "${item.title}" to workflow task`,
  });

  revalidatePath(`/manage/projects/${item.projectId}`);
  return { ok: true, data: { taskId: task.id } };
}

export async function addMilestoneAction(
  raw: z.infer<typeof CreateMilestoneSchema>
): Promise<ActionResult> {
  await requireOwner();
  const parsed = CreateMilestoneSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid milestone." };
  }
  const d = parsed.data;
  const count = await db.milestone.count({ where: { projectId: d.projectId } });
  await db.milestone.create({
    data: {
      projectId: d.projectId,
      title: d.title,
      description: d.description || null,
      dueDate: d.dueDate ? new Date(d.dueDate) : null,
      amountMinor: d.amountMajor && d.amountMajor > 0 ? toMinorUnits(d.amountMajor) : null,
      status: "PENDING",
      orderIndex: count,
    },
  });

  await logActivity({
    entityType: "PROJECT",
    entityId: d.projectId,
    action: "MILESTONE_ADDED",
    summary: `Added milestone "${d.title}"`,
  });

  revalidatePath(`/manage/projects/${d.projectId}`);
  return { ok: true };
}

export async function updateMilestoneStatusAction(
  milestoneId: string,
  status: (typeof MILESTONE_STATUSES)[number]
): Promise<ActionResult> {
  await requireOwner();
  if (!z.string().cuid().safeParse(milestoneId).success) {
    return { ok: false, error: "Invalid milestone ID." };
  }
  const m = await db.milestone.update({
    where: { id: milestoneId },
    data: { status },
  });
  revalidatePath(`/manage/projects/${m.projectId}`);
  return { ok: true };
}

export async function generateInvoiceFromMilestoneAction(
  milestoneId: string
): Promise<ActionResult<{ invoiceId: string; invoiceNumber: string }>> {
  await requireOwner();
  if (!z.string().cuid().safeParse(milestoneId).success) {
    return { ok: false, error: "Invalid milestone ID." };
  }

  const milestone = await db.milestone.findUnique({
    where: { id: milestoneId },
    include: { project: { include: { client: true } } },
  });

  if (!milestone) return { ok: false, error: "Milestone not found." };
  if (!milestone.amountMinor || milestone.amountMinor <= 0) {
    return { ok: false, error: "Milestone must have an amount greater than 0 to invoice." };
  }
  if (milestone.invoiceId) {
    return { ok: false, error: "This milestone has already been invoiced." };
  }

  const result = await db.$transaction(async (tx) => {
    let profile = await tx.businessProfile.findFirst();
    if (!profile) {
      profile = await tx.businessProfile.create({
        data: {
          businessName: "M. Nagaruthwik Studio",
          ownerName: "M. Nagaruthwik",
          email: "nagaruthwikmerugu162@gmail.com",
        },
      });
    }

    const seq = profile.invoiceNextSeq;
    const invoiceNumber = formatInvoiceNumber(profile.invoicePrefix, seq);
    await tx.businessProfile.update({
      where: { id: profile.id },
      data: { invoiceNextSeq: seq + 1 },
    });

    const taxMode = profile.gstEnabled ? "CGST_SGST" : "NONE";
    const taxRateBps = profile.gstEnabled ? 1800 : 0;
    const tdsBps = profile.tdsEnabled ? profile.tdsBps : 0;

    const totals = computeInvoiceTotals({
      items: [{ quantity: 1, unitRateMinor: milestone.amountMinor!, taxRateBps }],
      taxMode,
      tdsBps,
    });

    const issueDate = new Date();
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + (milestone.project.client.paymentTermsDays || 14));

    const invoice = await tx.invoice.create({
      data: {
        clientId: milestone.project.clientId,
        projectId: milestone.projectId,
        number: invoiceNumber,
        kind: "INVOICE",
        status: "DRAFT",
        issueDate,
        dueDate,
        currency: milestone.project.currency || milestone.project.client.currency || "INR",
        subtotalMinor: totals.subtotalMinor,
        discountMinor: totals.discountMinor,
        taxMode,
        taxMinor: totals.taxMinor,
        tdsMinor: totals.tdsMinor,
        totalMinor: totals.totalMinor,
        paidMinor: 0,
        balanceMinor: totals.totalMinor,
        notes: profile.defaultNotes,
        terms: profile.defaultTerms,
        items: {
          create: [
            {
              description: `${milestone.project.name} — ${milestone.title}`,
              hsnSac: "998314",
              quantity: 1,
              unitRateMinor: milestone.amountMinor!,
              taxRateBps,
              lineTotalMinor: totals.lineTotalsMinor[0] ?? milestone.amountMinor!,
              sourceType: "MILESTONE",
              sourceId: milestone.id,
              orderIndex: 0,
            },
          ],
        },
      },
    });

    await tx.milestone.update({
      where: { id: milestone.id },
      data: { status: "INVOICED", invoiceId: invoice.id },
    });

    return invoice;
  });

  await logActivity({
    entityType: "PROJECT",
    entityId: milestone.projectId,
    action: "MILESTONE_INVOICED",
    summary: `Generated draft invoice ${result.number} from milestone "${milestone.title}"`,
  });

  revalidatePath(`/manage/projects/${milestone.projectId}`);
  revalidatePath("/manage/invoices");
  return { ok: true, data: { invoiceId: result.id, invoiceNumber: result.number } };
}

export async function addScopeChangeAction(
  raw: z.infer<typeof CreateScopeChangeSchema>
): Promise<ActionResult> {
  await requireOwner();
  const parsed = CreateScopeChangeSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid scope change." };
  }
  const d = parsed.data;
  await db.scopeChange.create({
    data: {
      projectId: d.projectId,
      title: d.title,
      description: d.description || null,
      amountMinor: toMinorUnits(d.amountMajor),
      status: "PROPOSED",
    },
  });

  await logActivity({
    entityType: "PROJECT",
    entityId: d.projectId,
    action: "SCOPE_CHANGE_ADDED",
    summary: `Logged scope change "${d.title}"`,
  });

  revalidatePath(`/manage/projects/${d.projectId}`);
  return { ok: true };
}

export async function updateScopeChangeStatusAction(
  scopeChangeId: string,
  status: (typeof SCOPE_CHANGE_STATUSES)[number]
): Promise<ActionResult> {
  await requireOwner();
  if (!z.string().cuid().safeParse(scopeChangeId).success) {
    return { ok: false, error: "Invalid scope change ID." };
  }
  const sc = await db.scopeChange.update({
    where: { id: scopeChangeId },
    data: { status },
  });
  revalidatePath(`/manage/projects/${sc.projectId}`);
  return { ok: true };
}

export async function generateInvoiceFromScopeChangeAction(
  scopeChangeId: string
): Promise<ActionResult<{ invoiceId: string; invoiceNumber: string }>> {
  await requireOwner();
  if (!z.string().cuid().safeParse(scopeChangeId).success) {
    return { ok: false, error: "Invalid scope change ID." };
  }

  const sc = await db.scopeChange.findUnique({
    where: { id: scopeChangeId },
    include: { project: { include: { client: true } } },
  });

  if (!sc) return { ok: false, error: "Scope change not found." };
  if (sc.amountMinor <= 0) {
    return { ok: false, error: "Scope change amount must be greater than 0." };
  }
  if (sc.invoiceId) {
    return { ok: false, error: "Scope change already invoiced." };
  }

  const invoice = await db.$transaction(async (tx) => {
    let profile = await tx.businessProfile.findFirst();
    if (!profile) {
      profile = await tx.businessProfile.create({
        data: {
          businessName: "M. Nagaruthwik Studio",
          ownerName: "M. Nagaruthwik",
          email: "nagaruthwikmerugu162@gmail.com",
        },
      });
    }

    const seq = profile.invoiceNextSeq;
    const invoiceNumber = formatInvoiceNumber(profile.invoicePrefix, seq);
    await tx.businessProfile.update({
      where: { id: profile.id },
      data: { invoiceNextSeq: seq + 1 },
    });

    const taxMode = profile.gstEnabled ? "CGST_SGST" : "NONE";
    const taxRateBps = profile.gstEnabled ? 1800 : 0;
    const tdsBps = profile.tdsEnabled ? profile.tdsBps : 0;

    const totals = computeInvoiceTotals({
      items: [{ quantity: 1, unitRateMinor: sc.amountMinor, taxRateBps }],
      taxMode,
      tdsBps,
    });

    const issueDate = new Date();
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + (sc.project.client.paymentTermsDays || 14));

    const created = await tx.invoice.create({
      data: {
        clientId: sc.project.clientId,
        projectId: sc.projectId,
        number: invoiceNumber,
        kind: "INVOICE",
        status: "DRAFT",
        issueDate,
        dueDate,
        currency: sc.project.currency || "INR",
        subtotalMinor: totals.subtotalMinor,
        discountMinor: totals.discountMinor,
        taxMode,
        taxMinor: totals.taxMinor,
        tdsMinor: totals.tdsMinor,
        totalMinor: totals.totalMinor,
        paidMinor: 0,
        balanceMinor: totals.totalMinor,
        notes: profile.defaultNotes,
        terms: profile.defaultTerms,
        items: {
          create: [
            {
              description: `${sc.project.name} — Scope Change: ${sc.title}`,
              hsnSac: "998314",
              quantity: 1,
              unitRateMinor: sc.amountMinor,
              taxRateBps,
              lineTotalMinor: totals.lineTotalsMinor[0] ?? sc.amountMinor,
              sourceType: "SCOPE_CHANGE",
              sourceId: sc.id,
              orderIndex: 0,
            },
          ],
        },
      },
    });

    await tx.scopeChange.update({
      where: { id: sc.id },
      data: { status: "INVOICED", invoiceId: created.id },
    });

    return created;
  });

  await logActivity({
    entityType: "PROJECT",
    entityId: sc.projectId,
    action: "SCOPE_CHANGE_INVOICED",
    summary: `Generated draft invoice ${invoice.number} for scope change "${sc.title}"`,
  });

  revalidatePath(`/manage/projects/${sc.projectId}`);
  revalidatePath("/manage/invoices");
  return { ok: true, data: { invoiceId: invoice.id, invoiceNumber: invoice.number } };
}
