"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/manage/db";
import { requireOwner } from "@/lib/manage/auth";
import {
  buildOtpAuthUri,
  encryptSecret,
  generateTotpSecret,
  hashPassword,
  verifyPassword,
  verifyTotpCode,
} from "@/lib/manage/crypto";
import type { ActionResult } from "@/app/manage/clients/actions";

const BusinessSettingsSchema = z.object({
  businessName: z.string().trim().min(1).max(160),
  ownerName: z.string().trim().min(1).max(120),
  email: z.string().trim().email(),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  address: z.string().trim().max(400).optional().or(z.literal("")),
  logoUrl: z.string().trim().url().optional().or(z.literal("")),
  gstin: z.string().trim().max(30).optional().or(z.literal("")),
  pan: z.string().trim().max(30).optional().or(z.literal("")),
  defaultCurrency: z.string().trim().min(3).max(5),
  invoicePrefix: z.string().trim().min(1).max(20),
  invoiceNextSeq: z.coerce.number().int().min(1),
  gstEnabled: z.boolean(),
  tdsEnabled: z.boolean(),
  tdsBps: z.coerce.number().int().min(0).max(3000),
  lateFeeBps: z.coerce.number().int().min(0).max(5000),
  defaultNotes: z.string().trim().max(2000).optional().or(z.literal("")),
  defaultTerms: z.string().trim().max(2000).optional().or(z.literal("")),
  bankName: z.string().trim().max(120).optional().or(z.literal("")),
  accountName: z.string().trim().max(120).optional().or(z.literal("")),
  accountNumber: z.string().trim().max(60).optional().or(z.literal("")),
  ifscCode: z.string().trim().max(30).optional().or(z.literal("")),
  upiId: z.string().trim().max(100).optional().or(z.literal("")),
  razorpayEnabled: z.boolean(),
});

export async function updateBusinessSettingsAction(
  raw: z.infer<typeof BusinessSettingsSchema>
): Promise<ActionResult> {
  await requireOwner();
  const parsed = BusinessSettingsSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid settings." };
  }
  const d = parsed.data;

  const existing = await db.businessProfile.findFirst();
  if (existing) {
    await db.businessProfile.update({
      where: { id: existing.id },
      data: {
        businessName: d.businessName,
        ownerName: d.ownerName,
        email: d.email,
        phone: d.phone || null,
        address: d.address || null,
        logoUrl: d.logoUrl || null,
        gstin: d.gstin || null,
        pan: d.pan || null,
        defaultCurrency: d.defaultCurrency.toUpperCase(),
        invoicePrefix: d.invoicePrefix,
        invoiceNextSeq: d.invoiceNextSeq,
        gstEnabled: d.gstEnabled,
        tdsEnabled: d.tdsEnabled,
        tdsBps: d.tdsBps,
        lateFeeBps: d.lateFeeBps,
        defaultNotes: d.defaultNotes || null,
        defaultTerms: d.defaultTerms || null,
        bankName: d.bankName || null,
        accountName: d.accountName || null,
        accountNumber: d.accountNumber || null,
        ifscCode: d.ifscCode || null,
        upiId: d.upiId || null,
        razorpayEnabled: d.razorpayEnabled,
      },
    });
  } else {
    await db.businessProfile.create({
      data: {
        businessName: d.businessName,
        ownerName: d.ownerName,
        email: d.email,
        phone: d.phone || null,
        address: d.address || null,
        logoUrl: d.logoUrl || null,
        gstin: d.gstin || null,
        pan: d.pan || null,
        defaultCurrency: d.defaultCurrency.toUpperCase(),
        invoicePrefix: d.invoicePrefix,
        invoiceNextSeq: d.invoiceNextSeq,
        gstEnabled: d.gstEnabled,
        tdsEnabled: d.tdsEnabled,
        tdsBps: d.tdsBps,
        lateFeeBps: d.lateFeeBps,
        defaultNotes: d.defaultNotes || null,
        defaultTerms: d.defaultTerms || null,
        bankName: d.bankName || null,
        accountName: d.accountName || null,
        accountNumber: d.accountNumber || null,
        ifscCode: d.ifscCode || null,
        upiId: d.upiId || null,
        razorpayEnabled: d.razorpayEnabled,
      },
    });
  }

  revalidatePath("/manage/settings");
  revalidatePath("/manage/invoices/new");
  return { ok: true };
}

const ChangePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8, "New password must be at least 8 characters."),
});

export async function changePasswordAction(
  raw: z.infer<typeof ChangePasswordSchema>
): Promise<ActionResult> {
  const session = await requireOwner();
  const parsed = ChangePasswordSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid password." };
  }

  const user = await db.user.findUnique({ where: { id: session.userId } });
  if (!user || !verifyPassword(parsed.data.currentPassword, user.passwordHash)) {
    return { ok: false, error: "Current password is incorrect." };
  }

  await db.user.update({
    where: { id: user.id },
    data: { passwordHash: hashPassword(parsed.data.newPassword) },
  });

  revalidatePath("/manage/settings");
  return { ok: true };
}

export async function beginTotpSetupAction(): Promise<
  ActionResult<{ secret: string; otpAuthUri: string }>
> {
  const session = await requireOwner();
  const secret = generateTotpSecret();
  const otpAuthUri = buildOtpAuthUri(session.email, secret, "Manage");

  await db.user.update({
    where: { id: session.userId },
    data: { totpSecretEncrypted: encryptSecret(secret), totpEnabled: false },
  });

  return { ok: true, data: { secret, otpAuthUri } };
}

export async function verifyAndEnableTotpAction(
  secret: string,
  code: string
): Promise<ActionResult<{ recoveryCodes: string[] }>> {
  const session = await requireOwner();
  if (!verifyTotpCode(secret, code, 1)) {
    return { ok: false, error: "Invalid 6-digit authenticator code." };
  }

  const recoveryCodes = Array.from({ length: 6 }, () =>
    randomBytes(4).toString("hex").toUpperCase()
  );

  await db.user.update({
    where: { id: session.userId },
    data: {
      totpSecretEncrypted: encryptSecret(secret),
      totpEnabled: true,
      recoveryCodesHash: recoveryCodes.map((c) => hashPassword(c)),
    },
  });

  revalidatePath("/manage/settings");
  return { ok: true, data: { recoveryCodes } };
}

export async function disableTotpAction(password: string): Promise<ActionResult> {
  const session = await requireOwner();
  const user = await db.user.findUnique({ where: { id: session.userId } });
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return { ok: false, error: "Password is incorrect." };
  }

  await db.user.update({
    where: { id: user.id },
    data: { totpEnabled: false, totpSecretEncrypted: null, recoveryCodesHash: [] },
  });

  revalidatePath("/manage/settings");
  return { ok: true };
}

export async function revokeSessionAction(sessionId: string): Promise<ActionResult> {
  const session = await requireOwner();
  if (!z.string().cuid().safeParse(sessionId).success) {
    return { ok: false, error: "Invalid session ID." };
  }
  await db.authSession.updateMany({
    where: { id: sessionId, userId: session.userId },
    data: { revokedAt: new Date() },
  });
  revalidatePath("/manage/settings");
  return { ok: true };
}

export async function clearReadNotificationsAction(): Promise<ActionResult> {
  await requireOwner();
  await db.notification.deleteMany({ where: { readAt: { not: null } } });
  revalidatePath("/manage/inbox");
  revalidatePath("/manage/settings");
  return { ok: true };
}
