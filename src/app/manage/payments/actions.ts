"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/manage/db";
import { requireOwner } from "@/lib/manage/auth";
import { createNotification, logActivity } from "@/lib/manage/activity";
import { computeBalanceMinor, formatMoney, toMinorUnits } from "@/lib/manage/money";
import { resolveInvoicePaymentStatus } from "@/lib/manage/invoice-logic";
import { AllocatePaymentSchema, RecordPaymentSchema } from "@/lib/manage/validation";
import type { ActionResult } from "@/app/manage/clients/actions";

export async function recordPaymentAction(
  raw: z.infer<typeof RecordPaymentSchema>
): Promise<ActionResult<{ id: string }>> {
  await requireOwner();
  const parsed = RecordPaymentSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid payment data." };
  }
  const d = parsed.data;
  const amountMinor = toMinorUnits(d.amountMajor);
  if (amountMinor <= 0) return { ok: false, error: "Amount must be greater than zero." };

  const payment = await db.$transaction(async (tx) => {
    let clientId = d.clientId || null;
    let allocatedMinor = 0;

    if (d.invoiceId) {
      const inv = await tx.invoice.findFirst({
        where: { id: d.invoiceId, deletedAt: null },
      });
      if (!inv) throw new Error("Invoice not found.");
      if (inv.status === "VOID") throw new Error("Cannot record payment on a void invoice.");
      clientId = inv.clientId;
      allocatedMinor = Math.min(amountMinor, Math.max(0, inv.balanceMinor));
    }

    const unallocatedMinor = Math.max(0, amountMinor - allocatedMinor);

    const created = await tx.payment.create({
      data: {
        clientId,
        amountMinor,
        currency: d.currency.toUpperCase(),
        paidAt: new Date(d.paidAt),
        method: d.method,
        reference: d.reference || null,
        notes: d.notes || null,
        receiptUrl: d.receiptUrl || null,
        unallocatedMinor,
      },
    });

    if (d.invoiceId && allocatedMinor > 0) {
      await tx.paymentAllocation.create({
        data: {
          paymentId: created.id,
          invoiceId: d.invoiceId,
          amountMinor: allocatedMinor,
        },
      });

      const inv = await tx.invoice.findUniqueOrThrow({ where: { id: d.invoiceId } });
      const nextPaid = inv.paidMinor + allocatedMinor;
      const nextBalance = computeBalanceMinor(inv.totalMinor, nextPaid);
      const nextStatus = resolveInvoicePaymentStatus({
        currentStatus: inv.status === "DRAFT" ? "SENT" : inv.status,
        totalMinor: inv.totalMinor,
        paidMinor: nextPaid,
        dueDate: inv.dueDate,
      });

      await tx.invoice.update({
        where: { id: inv.id },
        data: {
          paidMinor: nextPaid,
          balanceMinor: nextBalance,
          status: nextStatus,
        },
      });
    }

    return created;
  });

  await Promise.all([
    logActivity({
      entityType: "PAYMENT",
      entityId: payment.id,
      action: "PAYMENT_RECORDED",
      summary: `Recorded payment of ${formatMoney(payment.amountMinor, payment.currency)} via ${payment.method.replaceAll("_", " ")}`,
    }),
    createNotification({
      type: "PAYMENT_RECORDED",
      title: `Payment received: ${formatMoney(payment.amountMinor, payment.currency)}`,
      body: `Recorded via ${payment.method.replaceAll("_", " ")}${payment.reference ? ` (${payment.reference})` : ""}.`,
      entityType: "PAYMENT",
      entityId: payment.id,
      linkHref: "/manage/payments",
    }),
  ]);

  revalidatePath("/manage/payments");
  revalidatePath("/manage/invoices");
  if (d.invoiceId) revalidatePath(`/manage/invoices/${d.invoiceId}`);
  revalidatePath("/manage");
  return { ok: true, data: { id: payment.id } };
}

export async function allocatePaymentAction(
  raw: z.infer<typeof AllocatePaymentSchema>
): Promise<ActionResult> {
  await requireOwner();
  const parsed = AllocatePaymentSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Invalid allocation input." };

  const reqMinor = toMinorUnits(parsed.data.amountMajor);
  if (reqMinor <= 0) return { ok: false, error: "Allocation amount must be > 0." };

  try {
    await db.$transaction(async (tx) => {
      const payment = await tx.payment.findUnique({ where: { id: parsed.data.paymentId } });
      const invoice = await tx.invoice.findFirst({
        where: { id: parsed.data.invoiceId, deletedAt: null },
      });

      if (!payment || !invoice) throw new Error("Payment or invoice not found.");
      if (invoice.status === "VOID") throw new Error("Cannot allocate to a void invoice.");
      if (payment.unallocatedMinor <= 0) throw new Error("Payment has no unallocated balance.");

      const applyMinor = Math.min(reqMinor, payment.unallocatedMinor, invoice.balanceMinor);
      if (applyMinor <= 0) throw new Error("Invoice has zero remaining balance.");

      await tx.paymentAllocation.create({
        data: {
          paymentId: payment.id,
          invoiceId: invoice.id,
          amountMinor: applyMinor,
        },
      });

      await tx.payment.update({
        where: { id: payment.id },
        data: { unallocatedMinor: payment.unallocatedMinor - applyMinor },
      });

      const nextPaid = invoice.paidMinor + applyMinor;
      const nextBalance = computeBalanceMinor(invoice.totalMinor, nextPaid);
      const nextStatus = resolveInvoicePaymentStatus({
        currentStatus: invoice.status === "DRAFT" ? "SENT" : invoice.status,
        totalMinor: invoice.totalMinor,
        paidMinor: nextPaid,
        dueDate: invoice.dueDate,
      });

      await tx.invoice.update({
        where: { id: invoice.id },
        data: {
          paidMinor: nextPaid,
          balanceMinor: nextBalance,
          status: nextStatus,
        },
      });
    });
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to allocate payment.",
    };
  }

  revalidatePath("/manage/payments");
  revalidatePath("/manage/invoices");
  revalidatePath(`/manage/invoices/${parsed.data.invoiceId}`);
  revalidatePath("/manage");
  return { ok: true };
}

export async function deletePaymentAction(paymentId: string): Promise<ActionResult> {
  await requireOwner();
  if (!z.string().cuid().safeParse(paymentId).success) {
    return { ok: false, error: "Invalid payment ID." };
  }

  await db.$transaction(async (tx) => {
    const payment = await tx.payment.findUnique({
      where: { id: paymentId },
      include: { allocations: true },
    });
    if (!payment) return;

    for (const alloc of payment.allocations) {
      const inv = await tx.invoice.findUnique({ where: { id: alloc.invoiceId } });
      if (inv) {
        const nextPaid = Math.max(0, inv.paidMinor - alloc.amountMinor);
        const nextBalance = computeBalanceMinor(inv.totalMinor, nextPaid);
        const nextStatus = resolveInvoicePaymentStatus({
          currentStatus: inv.status === "PAID" ? "SENT" : inv.status,
          totalMinor: inv.totalMinor,
          paidMinor: nextPaid,
          dueDate: inv.dueDate,
        });
        await tx.invoice.update({
          where: { id: inv.id },
          data: { paidMinor: nextPaid, balanceMinor: nextBalance, status: nextStatus },
        });
      }
    }

    await tx.payment.delete({ where: { id: payment.id } });
  });

  revalidatePath("/manage/payments");
  revalidatePath("/manage/invoices");
  revalidatePath("/manage");
  return { ok: true };
}
