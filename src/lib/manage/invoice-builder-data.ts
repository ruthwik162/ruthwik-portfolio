import "server-only";
import { db } from "@/lib/manage/db";
import type {
  BuilderBusinessDefaults,
  BuilderClientOption,
  BuilderProjectOption,
} from "@/components/manage/invoices/InvoiceBuilder";

export async function getInvoiceBuilderData(): Promise<{
  clients: BuilderClientOption[];
  projects: BuilderProjectOption[];
  business: BuilderBusinessDefaults;
  todayIso: string;
  defaultDueIso: string;
}> {
  const [rawClients, rawProjects, profile] = await Promise.all([
    db.client.findMany({
      where: { deletedAt: null },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        company: true,
        currency: true,
        paymentTermsDays: true,
        address: true,
        gstin: true,
      },
    }),
    db.project.findMany({
      where: { deletedAt: null },
      orderBy: { name: "asc" },
      include: {
        milestones: {
          where: { invoiceId: null, amountMinor: { gt: 0 } },
          orderBy: { orderIndex: "asc" },
        },
        scopeChanges: {
          where: { invoiceId: null, status: "APPROVED", amountMinor: { gt: 0 } },
        },
        timeEntries: {
          where: { invoiceId: null, billable: true, durationMinutes: { gt: 0 } },
          orderBy: { startedAt: "desc" },
          take: 25,
        },
      },
    }),
    db.businessProfile.findFirst(),
  ]);

  const now = new Date();
  const due = new Date(now);
  due.setDate(due.getDate() + 14);

  return {
    clients: rawClients.map((c) => ({
      id: c.id,
      label: c.company ? `${c.company} (${c.name})` : c.name,
      currency: c.currency,
      paymentTermsDays: c.paymentTermsDays,
      address: c.address,
      gstin: c.gstin,
    })),
    projects: rawProjects.map((p) => ({
      id: p.id,
      clientId: p.clientId,
      name: p.name,
      hourlyRateMinor: p.hourlyRateMinor,
      milestones: p.milestones.map((m) => ({
        id: m.id,
        title: m.title,
        amountMinor: m.amountMinor ?? 0,
      })),
      scopeChanges: p.scopeChanges.map((sc) => ({
        id: sc.id,
        title: sc.title,
        amountMinor: sc.amountMinor,
      })),
      timeEntries: p.timeEntries.map((te) => ({
        id: te.id,
        description: te.description,
        durationMinutes: te.durationMinutes,
        hourlyRateMinor: te.hourlyRateMinor,
      })),
    })),
    business: {
      businessName: profile?.businessName ?? "M. Nagaruthwik Studio",
      ownerName: profile?.ownerName ?? "M. Nagaruthwik",
      email: profile?.email ?? "nagaruthwikmerugu162@gmail.com",
      address: profile?.address ?? null,
      gstin: profile?.gstin ?? null,
      bankName: profile?.bankName ?? null,
      accountNumber: profile?.accountNumber ?? null,
      ifscCode: profile?.ifscCode ?? null,
      upiId: profile?.upiId ?? null,
      gstEnabled: profile?.gstEnabled ?? true,
      tdsEnabled: profile?.tdsEnabled ?? false,
      tdsBps: profile?.tdsBps ?? 1000,
      defaultNotes: profile?.defaultNotes ?? null,
      defaultTerms: profile?.defaultTerms ?? null,
    },
    todayIso: now.toISOString().slice(0, 10),
    defaultDueIso: due.toISOString().slice(0, 10),
  };
}
