"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/manage/db";
import { requireOwner } from "@/lib/manage/auth";
import { logActivity } from "@/lib/manage/activity";
import {
  CreateClientSchema,
  UpdateClientSchema,
  CreateContactSchema,
  CreateNoteSchema,
  CreateFileLinkSchema,
  CreateCommentSchema,
  LEAD_STAGES,
} from "@/lib/manage/validation";

export type ActionResult<T = void> =
  | { ok: true; data?: T }
  | { ok: false; error: string };

function parseTags(raw: string | undefined): string[] {
  if (!raw) return [];
  return Array.from(
    new Set(
      raw
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    )
  );
}

export async function createClientAction(
  raw: z.infer<typeof CreateClientSchema>
): Promise<ActionResult<{ id: string }>> {
  await requireOwner();
  const parsed = CreateClientSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid client input." };
  }

  const d = parsed.data;
  const tagNames = parseTags(d.tags);

  const client = await db.$transaction(async (tx) => {
    const created = await tx.client.create({
      data: {
        name: d.name,
        company: d.company || null,
        email: d.email || null,
        phone: d.phone || null,
        address: d.address || null,
        gstin: d.gstin || null,
        currency: d.currency.toUpperCase(),
        paymentTermsDays: d.paymentTermsDays,
        source: d.source || null,
        leadStage: d.leadStage,
        status: d.leadStage === "WON" ? "ACTIVE" : d.status,
        notes: d.notes || null,
        nextFollowUpAt: d.nextFollowUpAt ? new Date(d.nextFollowUpAt) : null,
      },
    });

    if (d.email || d.phone || d.name) {
      await tx.contact.create({
        data: {
          clientId: created.id,
          name: d.name,
          role: "Primary Contact",
          email: d.email || null,
          phone: d.phone || null,
          isPrimary: true,
        },
      });
    }

    for (const tagName of tagNames) {
      const tag = await tx.tag.upsert({
        where: { name: tagName },
        update: {},
        create: { name: tagName },
      });
      await tx.clientTag.create({
        data: { clientId: created.id, tagId: tag.id },
      });
    }

    return created;
  });

  await logActivity({
    entityType: "CLIENT",
    entityId: client.id,
    action: "CLIENT_CREATED",
    summary: `Added client ${client.company || client.name} (${client.leadStage.replaceAll("_", " ")})`,
  });

  revalidatePath("/manage");
  revalidatePath("/manage/clients");
  return { ok: true, data: { id: client.id } };
}

export async function updateClientAction(
  raw: z.infer<typeof UpdateClientSchema>
): Promise<ActionResult> {
  await requireOwner();
  const parsed = UpdateClientSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid client input." };
  }

  const d = parsed.data;
  const tagNames = parseTags(d.tags);

  await db.$transaction(async (tx) => {
    await tx.client.update({
      where: { id: d.id },
      data: {
        name: d.name,
        company: d.company || null,
        email: d.email || null,
        phone: d.phone || null,
        address: d.address || null,
        gstin: d.gstin || null,
        currency: d.currency.toUpperCase(),
        paymentTermsDays: d.paymentTermsDays,
        source: d.source || null,
        leadStage: d.leadStage,
        status: d.status,
        notes: d.notes || null,
        nextFollowUpAt: d.nextFollowUpAt ? new Date(d.nextFollowUpAt) : null,
      },
    });

    await tx.clientTag.deleteMany({ where: { clientId: d.id } });
    for (const tagName of tagNames) {
      const tag = await tx.tag.upsert({
        where: { name: tagName },
        update: {},
        create: { name: tagName },
      });
      await tx.clientTag.create({
        data: { clientId: d.id, tagId: tag.id },
      });
    }
  });

  await logActivity({
    entityType: "CLIENT",
    entityId: d.id,
    action: "CLIENT_UPDATED",
    summary: `Updated client details for ${d.company || d.name}`,
  });

  revalidatePath("/manage/clients");
  revalidatePath(`/manage/clients/${d.id}`);
  return { ok: true };
}

const StageChangeSchema = z.object({
  clientId: z.string().cuid(),
  leadStage: z.enum(LEAD_STAGES),
});

export async function updateClientStageAction(
  raw: z.infer<typeof StageChangeSchema>
): Promise<ActionResult> {
  await requireOwner();
  const parsed = StageChangeSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "Invalid stage update." };
  }

  const existing = await db.client.findUnique({
    where: { id: parsed.data.clientId },
    select: { id: true, name: true, company: true, leadStage: true, status: true },
  });
  if (!existing) return { ok: false, error: "Client not found." };

  const nextStatus =
    parsed.data.leadStage === "WON" && existing.status === "PROSPECT"
      ? "ACTIVE"
      : existing.status;

  await db.client.update({
    where: { id: existing.id },
    data: {
      leadStage: parsed.data.leadStage,
      status: nextStatus,
    },
  });

  await logActivity({
    entityType: "CLIENT",
    entityId: existing.id,
    action: "STAGE_CHANGED",
    summary: `Moved ${existing.company || existing.name} to ${parsed.data.leadStage.replaceAll("_", " ")}`,
  });

  revalidatePath("/manage/clients");
  revalidatePath(`/manage/clients/${existing.id}`);
  return { ok: true };
}

export async function softDeleteClientAction(clientId: string): Promise<ActionResult> {
  await requireOwner();
  const parsed = z.string().cuid().safeParse(clientId);
  if (!parsed.success) return { ok: false, error: "Invalid client ID." };

  await db.client.update({
    where: { id: parsed.data },
    data: { deletedAt: new Date() },
  });

  revalidatePath("/manage/clients");
  revalidatePath("/manage");
  return { ok: true };
}

export async function addContactAction(
  raw: z.infer<typeof CreateContactSchema>
): Promise<ActionResult> {
  await requireOwner();
  const parsed = CreateContactSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid contact." };
  }

  const d = parsed.data;
  await db.$transaction(async (tx) => {
    if (d.isPrimary) {
      await tx.contact.updateMany({
        where: { clientId: d.clientId },
        data: { isPrimary: false },
      });
    }
    await tx.contact.create({
      data: {
        clientId: d.clientId,
        name: d.name,
        role: d.role || null,
        email: d.email || null,
        phone: d.phone || null,
        isPrimary: d.isPrimary,
      },
    });
  });

  await logActivity({
    entityType: "CLIENT",
    entityId: d.clientId,
    action: "CONTACT_ADDED",
    summary: `Added contact ${d.name}${d.role ? ` (${d.role})` : ""}`,
  });

  revalidatePath(`/manage/clients/${d.clientId}`);
  return { ok: true };
}

export async function setPrimaryContactAction(
  clientId: string,
  contactId: string
): Promise<ActionResult> {
  await requireOwner();
  if (!z.string().cuid().safeParse(clientId).success || !z.string().cuid().safeParse(contactId).success) {
    return { ok: false, error: "Invalid ID." };
  }

  await db.$transaction(async (tx) => {
    await tx.contact.updateMany({ where: { clientId }, data: { isPrimary: false } });
    await tx.contact.update({ where: { id: contactId }, data: { isPrimary: true } });
  });

  revalidatePath(`/manage/clients/${clientId}`);
  return { ok: true };
}

export async function deleteContactAction(
  clientId: string,
  contactId: string
): Promise<ActionResult> {
  await requireOwner();
  if (!z.string().cuid().safeParse(contactId).success) {
    return { ok: false, error: "Invalid contact ID." };
  }
  await db.contact.delete({ where: { id: contactId } });
  revalidatePath(`/manage/clients/${clientId}`);
  return { ok: true };
}

const FollowUpSchema = z.object({
  clientId: z.string().cuid(),
  nextFollowUpAt: z.string().trim().nullable(),
});

export async function setClientFollowUpAction(
  raw: z.infer<typeof FollowUpSchema>
): Promise<ActionResult> {
  await requireOwner();
  const parsed = FollowUpSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Invalid follow-up date." };

  const date = parsed.data.nextFollowUpAt ? new Date(parsed.data.nextFollowUpAt) : null;
  const client = await db.client.update({
    where: { id: parsed.data.clientId },
    data: { nextFollowUpAt: date },
  });

  await logActivity({
    entityType: "CLIENT",
    entityId: client.id,
    action: "FOLLOWUP_UPDATED",
    summary: date
      ? `Scheduled follow-up for ${client.company || client.name} on ${date.toLocaleDateString("en-IN")}`
      : `Cleared follow-up reminder for ${client.company || client.name}`,
  });

  revalidatePath("/manage/clients");
  revalidatePath(`/manage/clients/${client.id}`);
  return { ok: true };
}

export async function addNoteAction(raw: z.infer<typeof CreateNoteSchema>): Promise<ActionResult> {
  await requireOwner();
  const parsed = CreateNoteSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid note." };
  }

  const d = parsed.data;
  await db.note.create({
    data: {
      clientId: d.clientId ?? null,
      projectId: d.projectId ?? null,
      title: d.title,
      content: d.content,
    },
  });

  if (d.clientId) {
    await logActivity({
      entityType: "CLIENT",
      entityId: d.clientId,
      action: "NOTE_ADDED",
      summary: `Added note "${d.title}"`,
    });
    revalidatePath(`/manage/clients/${d.clientId}`);
  }
  if (d.projectId) {
    await logActivity({
      entityType: "PROJECT",
      entityId: d.projectId,
      action: "NOTE_ADDED",
      summary: `Added note "${d.title}"`,
    });
    revalidatePath(`/manage/projects/${d.projectId}`);
  }
  return { ok: true };
}

export async function addFileLinkAction(
  raw: z.infer<typeof CreateFileLinkSchema>
): Promise<ActionResult> {
  await requireOwner();
  const parsed = CreateFileLinkSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid file link." };
  }

  const d = parsed.data;
  await db.fileLink.create({
    data: {
      clientId: d.clientId ?? null,
      projectId: d.projectId ?? null,
      name: d.name,
      provider: d.provider,
      url: d.url,
      notes: d.notes || null,
    },
  });

  if (d.clientId) {
    await logActivity({
      entityType: "CLIENT",
      entityId: d.clientId,
      action: "FILE_LINKED",
      summary: `Linked ${d.provider} resource "${d.name}"`,
    });
    revalidatePath(`/manage/clients/${d.clientId}`);
  }
  if (d.projectId) {
    await logActivity({
      entityType: "PROJECT",
      entityId: d.projectId,
      action: "FILE_LINKED",
      summary: `Linked ${d.provider} resource "${d.name}"`,
    });
    revalidatePath(`/manage/projects/${d.projectId}`);
  }
  return { ok: true };
}

export async function addEntityCommentAction(
  raw: z.infer<typeof CreateCommentSchema>
): Promise<ActionResult> {
  const session = await requireOwner();
  const parsed = CreateCommentSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid comment." };
  }

  await db.comment.create({
    data: {
      entityType: parsed.data.entityType,
      entityId: parsed.data.entityId,
      authorName: session.name,
      body: parsed.data.body,
    },
  });

  if (parsed.data.entityType === "CLIENT") {
    revalidatePath(`/manage/clients/${parsed.data.entityId}`);
  } else if (parsed.data.entityType === "PROJECT") {
    revalidatePath(`/manage/projects/${parsed.data.entityId}`);
  }
  return { ok: true };
}
