"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/manage/db";
import { requireOwner } from "@/lib/manage/auth";
import { logActivity } from "@/lib/manage/activity";
import {
  computeBalanceMinor,
  computeInvoiceTotals,
  formatMoney,
  toMinorUnits,
} from "@/lib/manage/money";
import {
  canTransitionInvoiceStatus,
  formatInvoiceNumber,
  resolveInvoicePaymentStatus,
} from "@/lib/manage/invoice-logic";
import { renderInvoicePdfBuffer, type PdfInvoiceData } from "@/lib/manage/pdf";
import { sendManageEmail } from "@/lib/manage/email";
import { SaveInvoiceSchema } from "@/lib/manage/validation";
import type { ActionResult } from "@/app/manage/clients/actions";

async function getOrCreateBusinessProfile() {
  let profile = await db.businessProfile.findFirst();
  if (!profile) {
    profile = await db.businessProfile.create({
      data: {
        businessName: "M. Nagaruthwik Studio",
        ownerName: "M. Nagaruthwik",
        email: "nagaruthwikmerugu162@gmail.com",
      },
    });
  }
  return profile;
}

export async function buildPdfPayloadForInvoice(invoiceId: string): Promise<PdfInvoiceData | null> {
  const [invoice, profile] = await Promise.all([
    db.invoice.findFirst({
      where: { id: invoiceId, deletedAt: null },
      include: {
        client: true,
        project: { select: { name: true } },
        items: { orderBy: { orderIndex: "asc" } },
      },
    }),
    getOrCreateBusinessProfile(),
  ]);

  if (!invoice) return null;

  return {
    number: invoice.number,
    kind: invoice.kind,
    status: invoice.status,
    version: invoice.version,
    issueDate: invoice.issueDate,
    dueDate: invoice.dueDate,
    currency: invoice.currency,
    subtotalMinor: invoice.subtotalMinor,
    discountMinor: invoice.discountMinor,
    taxMode: invoice.taxMode,
    taxMinor: invoice.taxMinor,
    tdsMinor: invoice.tdsMinor,
    totalMinor: invoice.totalMinor,
    paidMinor: invoice.paidMinor,
    balanceMinor: invoice.balanceMinor,
    notes: invoice.notes,
    terms: invoice.terms,
    business: {
      businessName: profile.businessName,
      ownerName: profile.ownerName,
      email: profile.email,
      phone: profile.phone,
      address: profile.address,
      gstin: profile.gstin,
      pan: profile.pan,
      bankName: profile.bankName,
      accountName: profile.accountName,
      accountNumber: profile.accountNumber,
      ifscCode: profile.ifscCode,
      upiId: profile.upiId,
    },
    client: {
      name: invoice.client.name,
      company: invoice.client.company,
      email: invoice.client.email,
      address: invoice.client.address,
      gstin: invoice.client.gstin,
    },
    projectName: invoice.project?.name ?? null,
    items: invoice.items.map((it) => ({
      description: it.description,
      hsnSac: it.hsnSac,
      quantity: it.quantity,
      unitRateMinor: it.unitRateMinor,
      taxRateBps: it.taxRateBps,
      lineTotalMinor: it.lineTotalMinor,
    })),
  };
}

export async function syncOverdueInvoices(): Promise<void> {
  const now = new Date();
  await db.invoice.updateMany({
    where: {
      deletedAt: null,
      kind: "INVOICE",
      status: { in: ["SENT", "VIEWED", "PARTIALLY_PAID"] },
      dueDate: { lt: now },
      balanceMinor: { gt: 0 },
    },
    data: { status: "OVERDUE" },
  });
}

export async function saveInvoiceAction(
  raw: z.infer<typeof SaveInvoiceSchema>
): Promise<ActionResult<{ id: string; number: string }>> {
  await requireOwner();
  const parsed = SaveInvoiceSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid invoice data." };
  }
  const d = parsed.data;

  const lineInputs = d.items.map((it) => ({
    quantity: it.quantity,
    unitRateMinor: toMinorUnits(it.unitRateMajor),
    taxRateBps: it.taxRateBps,
    discountMinor: toMinorUnits(it.discountMajor),
  }));

  const totals = computeInvoiceTotals({
    items: lineInputs,
    invoiceDiscountMinor: toMinorUnits(d.invoiceDiscountMajor),
    taxMode: d.taxMode,
    tdsBps: d.tdsBps,
  });

  if (!d.id) {
    // Create new invoice/quote with gap-free sequence numbering
    const created = await db.$transaction(async (tx) => {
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
      const number = formatInvoiceNumber(
        d.kind === "QUOTE" ? `QT-${profile.invoicePrefix.replace(/^MN-/, "")}` : profile.invoicePrefix,
        seq
      );
      await tx.businessProfile.update({
        where: { id: profile.id },
        data: { invoiceNextSeq: seq + 1 },
      });

      const inv = await tx.invoice.create({
        data: {
          clientId: d.clientId,
          projectId: d.projectId || null,
          number,
          kind: d.kind,
          status: "DRAFT",
          issueDate: new Date(d.issueDate),
          dueDate: new Date(d.dueDate),
          currency: d.currency.toUpperCase(),
          subtotalMinor: totals.subtotalMinor,
          discountMinor: totals.discountMinor,
          taxMode: d.taxMode,
          taxMinor: totals.taxMinor,
          tdsMinor: totals.tdsMinor,
          totalMinor: totals.totalMinor,
          paidMinor: 0,
          balanceMinor: totals.totalMinor,
          notes: d.notes || null,
          terms: d.terms || null,
          recurrence: d.recurrence,
          bankSnapshotJson: {
            bankName: profile.bankName,
            accountName: profile.accountName,
            accountNumber: profile.accountNumber,
            ifscCode: profile.ifscCode,
            upiId: profile.upiId,
          },
          items: {
            create: d.items.map((it, idx) => ({
              description: it.description,
              hsnSac: it.hsnSac || null,
              quantity: it.quantity,
              unitRateMinor: toMinorUnits(it.unitRateMajor),
              taxRateBps: it.taxRateBps,
              discountMinor: toMinorUnits(it.discountMajor),
              lineTotalMinor: totals.lineTotalsMinor[idx] ?? 0,
              sourceType: it.sourceType || null,
              sourceId: it.sourceId || null,
              orderIndex: idx,
            })),
          },
        },
      });

      // Mark imported milestones / scope changes as INVOICED
      for (const it of d.items) {
        if (it.sourceType === "MILESTONE" && it.sourceId) {
          await tx.milestone.updateMany({
            where: { id: it.sourceId, invoiceId: null },
            data: { status: "INVOICED", invoiceId: inv.id },
          });
        } else if (it.sourceType === "SCOPE_CHANGE" && it.sourceId) {
          await tx.scopeChange.updateMany({
            where: { id: it.sourceId, invoiceId: null },
            data: { status: "INVOICED", invoiceId: inv.id },
          });
        } else if (it.sourceType === "TIME_ENTRY" && it.sourceId) {
          await tx.timeEntry.updateMany({
            where: { id: it.sourceId, invoiceId: null },
            data: { invoiceId: inv.id },
          });
        }
      }

      return inv;
    });

    await logActivity({
      entityType: "INVOICE",
      entityId: created.id,
      action: "INVOICE_CREATED",
      summary: `Created draft ${created.kind.toLowerCase()} ${created.number}`,
    });

    revalidatePath("/manage/invoices");
    revalidatePath("/manage");
    return { ok: true, data: { id: created.id, number: created.number } };
  }

  // Update existing invoice: Draft edits in place; Sent/immutable creates an InvoiceVersion snapshot
  const existing = await db.invoice.findFirst({
    where: { id: d.id, deletedAt: null },
    include: { items: { orderBy: { orderIndex: "asc" } } },
  });
  if (!existing) return { ok: false, error: "Invoice not found." };
  if (existing.status === "VOID" || existing.status === "PAID") {
    return { ok: false, error: `Cannot revise a ${existing.status.toLowerCase()} invoice.` };
  }

  const isSentImmutable = existing.status !== "DRAFT";
  const nextBalance = computeBalanceMinor(totals.totalMinor, existing.paidMinor);
  const nextStatus = isSentImmutable
    ? resolveInvoicePaymentStatus({
        currentStatus: existing.status,
        totalMinor: totals.totalMinor,
        paidMinor: existing.paidMinor,
        dueDate: new Date(d.dueDate),
      })
    : "DRAFT";

  const updated = await db.$transaction(async (tx) => {
    if (isSentImmutable) {
      await tx.invoiceVersion.create({
        data: {
          invoiceId: existing.id,
          version: existing.version,
          reason: d.revisionReason || "Revised after issue",
          snapshotJson: {
            number: existing.number,
            issueDate: existing.issueDate.toISOString(),
            dueDate: existing.dueDate.toISOString(),
            subtotalMinor: existing.subtotalMinor,
            discountMinor: existing.discountMinor,
            taxMinor: existing.taxMinor,
            tdsMinor: existing.tdsMinor,
            totalMinor: existing.totalMinor,
            items: existing.items.map((it) => ({
              description: it.description,
              quantity: it.quantity,
              unitRateMinor: it.unitRateMinor,
              lineTotalMinor: it.lineTotalMinor,
            })),
          },
        },
      });
    }

    await tx.invoiceItem.deleteMany({ where: { invoiceId: existing.id } });
    return tx.invoice.update({
      where: { id: existing.id },
      data: {
        clientId: d.clientId,
        projectId: d.projectId || null,
        kind: d.kind,
        status: nextStatus,
        issueDate: new Date(d.issueDate),
        dueDate: new Date(d.dueDate),
        currency: d.currency.toUpperCase(),
        subtotalMinor: totals.subtotalMinor,
        discountMinor: totals.discountMinor,
        taxMode: d.taxMode,
        taxMinor: totals.taxMinor,
        tdsMinor: totals.tdsMinor,
        totalMinor: totals.totalMinor,
        balanceMinor: nextBalance,
        notes: d.notes || null,
        terms: d.terms || null,
        recurrence: d.recurrence,
        version: isSentImmutable ? existing.version + 1 : existing.version,
        items: {
          create: d.items.map((it, idx) => ({
            description: it.description,
            hsnSac: it.hsnSac || null,
            quantity: it.quantity,
            unitRateMinor: toMinorUnits(it.unitRateMajor),
            taxRateBps: it.taxRateBps,
            discountMinor: toMinorUnits(it.discountMajor),
            lineTotalMinor: totals.lineTotalsMinor[idx] ?? 0,
            sourceType: it.sourceType || null,
            sourceId: it.sourceId || null,
            orderIndex: idx,
          })),
        },
      },
    });
  });

  await logActivity({
    entityType: "INVOICE",
    entityId: updated.id,
    action: isSentImmutable ? "INVOICE_REVISED" : "INVOICE_UPDATED",
    summary: isSentImmutable
      ? `Created revision v${updated.version} for ${updated.number}`
      : `Updated draft ${updated.number}`,
  });

  revalidatePath("/manage/invoices");
  revalidatePath(`/manage/invoices/${updated.id}`);
  return { ok: true, data: { id: updated.id, number: updated.number } };
}

export async function sendInvoiceAction(
  invoiceId: string,
  options?: { emailClient?: boolean; publicUrl?: string }
): Promise<ActionResult<{ emailSent: boolean; note?: string }>> {
  await requireOwner();
  if (!z.string().cuid().safeParse(invoiceId).success) {
    return { ok: false, error: "Invalid invoice ID." };
  }

  const invoice = await db.invoice.findFirst({
    where: { id: invoiceId, deletedAt: null },
    include: { client: true },
  });
  if (!invoice) return { ok: false, error: "Invoice not found." };
  if (invoice.status === "VOID") return { ok: false, error: "Cannot send a void invoice." };

  let emailSent = false;
  let note: string | undefined;

  if (options?.emailClient) {
    const recipient = invoice.client.email;
    if (!recipient) {
      return { ok: false, error: "Client has no email address configured." };
    }
    const pdfPayload = await buildPdfPayloadForInvoice(invoice.id);
    if (!pdfPayload) return { ok: false, error: "Unable to build invoice PDF." };
    const pdfBuf = await renderInvoicePdfBuffer(pdfPayload);
    const linkLine = options.publicUrl
      ? `\n\nView online anytime: ${options.publicUrl}`
      : "";

    const emailRes = await sendManageEmail({
      to: recipient,
      subject: `${invoice.kind === "QUOTE" ? "Proposal" : "Invoice"} ${invoice.number} (${formatMoney(invoice.totalMinor, invoice.currency)})`,
      text: `Hi ${invoice.client.name},\n\nPlease find attached ${invoice.kind.toLowerCase()} ${invoice.number} for ${formatMoney(invoice.totalMinor, invoice.currency)}, due ${invoice.dueDate.toLocaleDateString("en-IN")}.${linkLine}\n\nBest regards,\n${pdfPayload.business.ownerName}`,
      attachments: [{ filename: `${invoice.number}.pdf`, content: pdfBuf }],
    });
    if (!emailRes.ok) {
      return { ok: false, error: emailRes.error };
    }
    emailSent = true;
  } else {
    note = "Marked as sent";
  }

  const nextStatus = invoice.status === "DRAFT" ? "SENT" : invoice.status;
  await db.invoice.update({
    where: { id: invoice.id },
    data: {
      status: nextStatus,
      sentAt: invoice.sentAt ?? new Date(),
    },
  });

  await logActivity({
    entityType: "INVOICE",
    entityId: invoice.id,
    action: emailSent ? "INVOICE_EMAILED" : "INVOICE_SENT",
    summary: emailSent
      ? `Emailed ${invoice.number} with PDF to ${invoice.client.email}`
      : `Marked ${invoice.number} as Sent`,
  });

  revalidatePath("/manage/invoices");
  revalidatePath(`/manage/invoices/${invoice.id}`);
  return { ok: true, data: { emailSent, note } };
}

export async function sendInvoiceReminderAction(
  invoiceId: string,
  publicUrl?: string
): Promise<ActionResult> {
  await requireOwner();
  if (!z.string().cuid().safeParse(invoiceId).success) {
    return { ok: false, error: "Invalid invoice ID." };
  }

  const invoice = await db.invoice.findFirst({
    where: { id: invoiceId, deletedAt: null },
    include: { client: true },
  });
  if (!invoice) return { ok: false, error: "Invoice not found." };
  if (!invoice.client.email) {
    return { ok: false, error: "Client has no email address configured." };
  }

  const pdfPayload = await buildPdfPayloadForInvoice(invoice.id);
  if (!pdfPayload) return { ok: false, error: "Invoice not found." };
  const pdfBuf = await renderInvoicePdfBuffer(pdfPayload);

  const tpl = await db.template.findFirst({ where: { kind: "EMAIL_REMINDER" } });
  const rawBody =
    tpl && typeof tpl.bodyOrJson === "object" && tpl.bodyOrJson !== null && "body" in tpl.bodyOrJson
      ? String((tpl.bodyOrJson as { body: string }).body)
      : "Hi {{client_name}}, sharing a quick reminder regarding invoice {{invoice_number}} ({{amount}}) due {{due_date}}. View anytime: {{public_link}}";

  const bodyText = rawBody
    .replaceAll("{{client_name}}", invoice.client.name)
    .replaceAll("{{invoice_number}}", invoice.number)
    .replaceAll("{{amount}}", formatMoney(invoice.balanceMinor, invoice.currency))
    .replaceAll("{{due_date}}", invoice.dueDate.toLocaleDateString("en-IN"))
    .replaceAll("{{public_link}}", publicUrl || "");

  const res = await sendManageEmail({
    to: invoice.client.email,
    subject: `Payment reminder: ${invoice.number} (${formatMoney(invoice.balanceMinor, invoice.currency)})`,
    text: bodyText,
    attachments: [{ filename: `${invoice.number}.pdf`, content: pdfBuf }],
  });

  if (!res.ok) return { ok: false, error: res.error };

  await logActivity({
    entityType: "INVOICE",
    entityId: invoice.id,
    action: "REMINDER_SENT",
    summary: `Sent payment reminder for ${invoice.number} to ${invoice.client.email}`,
  });

  revalidatePath(`/manage/invoices/${invoice.id}`);
  return { ok: true };
}

export async function voidInvoiceAction(
  invoiceId: string,
  reason: string
): Promise<ActionResult> {
  await requireOwner();
  const parsed = z
    .object({ invoiceId: z.string().cuid(), reason: z.string().trim().min(1).max(300) })
    .safeParse({ invoiceId, reason });
  if (!parsed.success) return { ok: false, error: "Please provide a void reason." };

  const invoice = await db.invoice.findUnique({ where: { id: parsed.data.invoiceId } });
  if (!invoice) return { ok: false, error: "Invoice not found." };
  if (!canTransitionInvoiceStatus(invoice.status, "VOID")) {
    return { ok: false, error: "Invoice is already void." };
  }

  await db.invoice.update({
    where: { id: invoice.id },
    data: {
      status: "VOID",
      voidedAt: new Date(),
      voidReason: parsed.data.reason,
      balanceMinor: 0,
    },
  });

  await logActivity({
    entityType: "INVOICE",
    entityId: invoice.id,
    action: "INVOICE_VOIDED",
    summary: `Voided ${invoice.number}: ${parsed.data.reason}`,
  });

  revalidatePath("/manage/invoices");
  revalidatePath(`/manage/invoices/${invoice.id}`);
  return { ok: true };
}

export async function duplicateInvoiceAction(
  invoiceId: string
): Promise<ActionResult<{ id: string }>> {
  await requireOwner();
  if (!z.string().cuid().safeParse(invoiceId).success) {
    return { ok: false, error: "Invalid invoice ID." };
  }
  const source = await db.invoice.findFirst({
    where: { id: invoiceId, deletedAt: null },
    include: { items: { orderBy: { orderIndex: "asc" } } },
  });
  if (!source) return { ok: false, error: "Invoice not found." };

  const copy = await db.$transaction(async (tx) => {
    const profile = await tx.businessProfile.findFirst();
    const seq = profile?.invoiceNextSeq ?? 1;
    const prefix = profile?.invoicePrefix ?? "MN-2026-";
    const number = formatInvoiceNumber(prefix, seq);
    if (profile) {
      await tx.businessProfile.update({
        where: { id: profile.id },
        data: { invoiceNextSeq: seq + 1 },
      });
    }

    const issueDate = new Date();
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);

    return tx.invoice.create({
      data: {
        clientId: source.clientId,
        projectId: source.projectId,
        number,
        kind: source.kind,
        status: "DRAFT",
        issueDate,
        dueDate,
        currency: source.currency,
        subtotalMinor: source.subtotalMinor,
        discountMinor: source.discountMinor,
        taxMode: source.taxMode,
        taxMinor: source.taxMinor,
        tdsMinor: source.tdsMinor,
        totalMinor: source.totalMinor,
        paidMinor: 0,
        balanceMinor: source.totalMinor,
        notes: source.notes,
        terms: source.terms,
        items: {
          create: source.items.map((it, idx) => ({
            description: it.description,
            hsnSac: it.hsnSac,
            quantity: it.quantity,
            unitRateMinor: it.unitRateMinor,
            taxRateBps: it.taxRateBps,
            discountMinor: it.discountMinor,
            lineTotalMinor: it.lineTotalMinor,
            orderIndex: idx,
          })),
        },
      },
    });
  });

  revalidatePath("/manage/invoices");
  return { ok: true, data: { id: copy.id } };
}

export async function createCreditNoteAction(
  invoiceId: string
): Promise<ActionResult<{ id: string }>> {
  await requireOwner();
  if (!z.string().cuid().safeParse(invoiceId).success) {
    return { ok: false, error: "Invalid invoice ID." };
  }
  const source = await db.invoice.findFirst({
    where: { id: invoiceId, deletedAt: null },
  });
  if (!source) return { ok: false, error: "Invoice not found." };

  const credit = await db.$transaction(async (tx) => {
    const profile = await tx.businessProfile.findFirst();
    const seq = profile?.invoiceNextSeq ?? 1;
    const number = formatInvoiceNumber("CN-2026-", seq);
    if (profile) {
      await tx.businessProfile.update({
        where: { id: profile.id },
        data: { invoiceNextSeq: seq + 1 },
      });
    }

    return tx.invoice.create({
      data: {
        clientId: source.clientId,
        projectId: source.projectId,
        parentInvoiceId: source.id,
        number,
        kind: "INVOICE",
        status: "DRAFT",
        issueDate: new Date(),
        dueDate: new Date(),
        currency: source.currency,
        subtotalMinor: -source.subtotalMinor,
        discountMinor: 0,
        taxMode: source.taxMode,
        taxMinor: -source.taxMinor,
        tdsMinor: 0,
        totalMinor: -source.totalMinor,
        paidMinor: 0,
        balanceMinor: 0,
        notes: `Credit note against invoice ${source.number}`,
        items: {
          create: [
            {
              description: `Credit adjustment against ${source.number}`,
              quantity: 1,
              unitRateMinor: -source.subtotalMinor,
              taxRateBps: 0,
              lineTotalMinor: -source.subtotalMinor,
              orderIndex: 0,
            },
          ],
        },
      },
    });
  });

  await logActivity({
    entityType: "INVOICE",
    entityId: source.id,
    action: "CREDIT_NOTE_CREATED",
    summary: `Issued credit note ${credit.number} against ${source.number}`,
  });

  revalidatePath("/manage/invoices");
  return { ok: true, data: { id: credit.id } };
}

export async function convertQuoteToInvoiceAction(
  quoteId: string
): Promise<ActionResult<{ id: string }>> {
  await requireOwner();
  if (!z.string().cuid().safeParse(quoteId).success) {
    return { ok: false, error: "Invalid quote ID." };
  }
  const quote = await db.invoice.findFirst({
    where: { id: quoteId, deletedAt: null, kind: "QUOTE" },
    include: { items: { orderBy: { orderIndex: "asc" } } },
  });
  if (!quote) return { ok: false, error: "Quote not found." };

  const inv = await db.$transaction(async (tx) => {
    const profile = await tx.businessProfile.findFirst();
    const seq = profile?.invoiceNextSeq ?? 1;
    const prefix = profile?.invoicePrefix ?? "MN-2026-";
    const number = formatInvoiceNumber(prefix, seq);
    if (profile) {
      await tx.businessProfile.update({
        where: { id: profile.id },
        data: { invoiceNextSeq: seq + 1 },
      });
    }

    const created = await tx.invoice.create({
      data: {
        clientId: quote.clientId,
        projectId: quote.projectId,
        parentInvoiceId: quote.id,
        number,
        kind: "INVOICE",
        status: "DRAFT",
        issueDate: new Date(),
        dueDate: new Date(Date.now() + 14 * 86_400_000),
        currency: quote.currency,
        subtotalMinor: quote.subtotalMinor,
        discountMinor: quote.discountMinor,
        taxMode: quote.taxMode,
        taxMinor: quote.taxMinor,
        tdsMinor: quote.tdsMinor,
        totalMinor: quote.totalMinor,
        paidMinor: 0,
        balanceMinor: quote.totalMinor,
        notes: quote.notes,
        terms: quote.terms,
        items: {
          create: quote.items.map((it, idx) => ({
            description: it.description,
            hsnSac: it.hsnSac,
            quantity: it.quantity,
            unitRateMinor: it.unitRateMinor,
            taxRateBps: it.taxRateBps,
            discountMinor: it.discountMinor,
            lineTotalMinor: it.lineTotalMinor,
            orderIndex: idx,
          })),
        },
      },
    });

    await tx.invoice.update({
      where: { id: quote.id },
      data: { status: "PAID", balanceMinor: 0 },
    });

    return created;
  });

  await logActivity({
    entityType: "INVOICE",
    entityId: inv.id,
    action: "QUOTE_CONVERTED",
    summary: `Converted quote ${quote.number} into draft invoice ${inv.number}`,
  });

  revalidatePath("/manage/invoices");
  return { ok: true, data: { id: inv.id } };
}
