import { db } from "@/lib/manage/db";
import { requireOwner } from "@/lib/manage/auth";
import { isEmailConfigured } from "@/lib/manage/email";
import {
  SettingsWorkspace,
  type SettingsPayload,
} from "@/components/manage/settings/SettingsWorkspace";

export const dynamic = "force-dynamic";

export default async function ManageSettingsPage() {
  const session = await requireOwner();

  const [profile, user, sessions] = await Promise.all([
    db.businessProfile.findFirst(),
    db.user.findUnique({ where: { id: session.userId }, select: { totpEnabled: true } }),
    db.authSession.findMany({
      where: { userId: session.userId },
      orderBy: { lastSeenAt: "desc" },
      take: 10,
    }),
  ]);

  const payload: SettingsPayload = {
    profile: {
      businessName: profile?.businessName ?? "M. Nagaruthwik Studio",
      ownerName: profile?.ownerName ?? session.name,
      email: profile?.email ?? session.email,
      phone: profile?.phone ?? "",
      address: profile?.address ?? "",
      logoUrl: profile?.logoUrl ?? "",
      gstin: profile?.gstin ?? "",
      pan: profile?.pan ?? "",
      defaultCurrency: profile?.defaultCurrency ?? "INR",
      invoicePrefix: profile?.invoicePrefix ?? "MN-2026-",
      invoiceNextSeq: profile?.invoiceNextSeq ?? 1,
      gstEnabled: profile?.gstEnabled ?? true,
      tdsEnabled: profile?.tdsEnabled ?? false,
      tdsBps: profile?.tdsBps ?? 1000,
      lateFeeBps: profile?.lateFeeBps ?? 0,
      defaultNotes: profile?.defaultNotes ?? "",
      defaultTerms: profile?.defaultTerms ?? "",
      bankName: profile?.bankName ?? "",
      accountName: profile?.accountName ?? "",
      accountNumber: profile?.accountNumber ?? "",
      ifscCode: profile?.ifscCode ?? "",
      upiId: profile?.upiId ?? "",
      razorpayEnabled: profile?.razorpayEnabled ?? false,
    },
    totpEnabled: user?.totpEnabled ?? false,
    resendConfigured: isEmailConfigured(),
    currentJti: session.jti ?? null,
    sessions: sessions.map((s) => ({
      id: s.id,
      jti: s.jti,
      userAgent: s.userAgent,
      ipAddress: s.ipAddress,
      lastSeenAt: s.lastSeenAt.toISOString(),
      revokedAt: s.revokedAt ? s.revokedAt.toISOString() : null,
    })),
  };

  return <SettingsWorkspace data={payload} />;
}
