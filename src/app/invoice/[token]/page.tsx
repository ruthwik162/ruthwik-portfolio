import type { Metadata } from "next";
import { notFound } from "next/navigation";
import localFont from "next/font/local";
import { format } from "date-fns";
import { Download } from "@/components/manage/ui/Icons";
import "@/app/manage/manage.css";
import { db } from "@/lib/manage/db";
import { formatMoney } from "@/lib/manage/money";
import { createNotification, logActivity } from "@/lib/manage/activity";
import { StatusChip } from "@/components/manage/ui/StatusChip";

const vanga = localFont({
  src: "../../../../public/fonts/Vanga.woff2",
  weight: "400",
  style: "normal",
  variable: "--font-manage-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Invoice View",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function PublicInvoicePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  const invoice = await db.invoice.findFirst({
    where: { publicToken: token, deletedAt: null },
    include: {
      client: true,
      project: { select: { name: true } },
      items: { orderBy: { orderIndex: "asc" } },
    },
  });

  if (!invoice) notFound();

  const profile = await db.businessProfile.findFirst();

  // Track view when opened via public link
  const firstView = invoice.viewCount === 0;
  await db.invoice.update({
    where: { id: invoice.id },
    data: {
      viewedAt: invoice.viewedAt ?? new Date(),
      viewCount: { increment: 1 },
      status: invoice.status === "SENT" ? "VIEWED" : invoice.status,
    },
  });

  if (firstView) {
    await Promise.all([
      logActivity({
        entityType: "INVOICE",
        entityId: invoice.id,
        action: "INVOICE_VIEWED",
        summary: `${invoice.client.company || invoice.client.name} viewed ${invoice.number} via public link`,
      }),
      createNotification({
        type: "INVOICE_VIEWED",
        title: `Invoice ${invoice.number} viewed`,
        body: `${invoice.client.company || invoice.client.name} opened the invoice link.`,
        entityType: "INVOICE",
        entityId: invoice.id,
        linkHref: `/manage/invoices/${invoice.id}`,
      }),
    ]);
  }

  const cgst = invoice.taxMode === "CGST_SGST" ? Math.floor(invoice.taxMinor / 2) : 0;
  const sgst = invoice.taxMode === "CGST_SGST" ? invoice.taxMinor - cgst : 0;

  return (
    <div className={`${vanga.variable} manage min-h-dvh bg-[#F5F5F3] py-8 px-4`}>
      <div className="max-w-[780px] mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[13px] font-semibold text-[#252525]">
              {profile?.businessName ?? "M. Nagaruthwik Studio"}
            </span>
            <StatusChip
              tone={
                invoice.status === "PAID"
                  ? "mint"
                  : invoice.status === "OVERDUE"
                    ? "rose"
                    : "sky"
              }
            >
              {invoice.status.replaceAll("_", " ")}
            </StatusChip>
          </div>
          <a
            href={`/api/invoice/${token}/pdf`}
            className="inline-flex items-center gap-1.5 h-[30px] px-2.5 py-1 rounded-[8px] bg-[#252525] text-white text-[13px] font-medium hover:bg-[#3a3a3a] transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download PDF</span>
          </a>
        </div>

        <div className="rounded-[12px] border border-[#EDEDEA] bg-white p-6 md:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#EDEDEA]">
            <div className="space-y-0.5">
              <h1 className="text-[20px] font-semibold text-[#252525]">
                {profile?.businessName ?? "M. Nagaruthwik Studio"}
              </h1>
              {profile?.address ? (
                <p className="text-[12px] text-[#6B6B68]">{profile.address}</p>
              ) : null}
              {profile?.gstin ? (
                <p className="text-[12px] text-[#6B6B68]">GSTIN: {profile.gstin}</p>
              ) : null}
            </div>
            <div className="text-right space-y-0.5">
              <p className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#9A9A96]">
                {invoice.kind === "QUOTE" ? "Proposal / Quote" : "Tax Invoice"}
              </p>
              <p className="text-[20px] font-semibold text-[#252525] tabular-nums">
                {invoice.number}
              </p>
              <p className="text-[12px] text-[#6B6B68]">
                Issued {format(invoice.issueDate, "dd MMM yyyy")} · Due{" "}
                {format(invoice.dueDate, "dd MMM yyyy")}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px]">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#9A9A96]">
                Bill To
              </p>
              <p className="font-semibold text-[#252525] mt-1">
                {invoice.client.company || invoice.client.name}
              </p>
              {invoice.client.company ? (
                <p className="text-[#6B6B68]">{invoice.client.name}</p>
              ) : null}
              {invoice.client.address ? (
                <p className="text-[#6B6B68]">{invoice.client.address}</p>
              ) : null}
              {invoice.client.gstin ? (
                <p className="text-[12px] text-[#6B6B68]">GSTIN: {invoice.client.gstin}</p>
              ) : null}
            </div>
            <div className="sm:text-right">
              <p className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#9A9A96]">
                Project
              </p>
              <p className="font-medium text-[#252525] mt-1">
                {invoice.project?.name || "Studio Engagement"}
              </p>
            </div>
          </div>

          <div className="border border-[#EDEDEA] rounded-[10px] overflow-hidden">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="h-9 bg-[#F5F5F3] border-b border-[#EDEDEA] text-[12px] text-[#6B6B68]">
                  <th className="px-3 font-medium">Description</th>
                  <th className="px-3 font-medium text-right">Qty</th>
                  <th className="px-3 font-medium text-right">Rate</th>
                  <th className="px-3 font-medium text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {invoice.items.map((it) => (
                  <tr key={it.id} className="border-b border-[#EDEDEA] last:border-b-0">
                    <td className="px-3 py-2.5 text-[#252525]">
                      <p className="font-medium">{it.description}</p>
                      {it.hsnSac ? (
                        <p className="text-[11px] text-[#9A9A96]">HSN/SAC {it.hsnSac}</p>
                      ) : null}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{it.quantity}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {formatMoney(it.unitRateMinor, invoice.currency)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums font-medium">
                      {formatMoney(it.lineTotalMinor, invoice.currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end">
            <div className="w-full max-w-[260px] space-y-1.5 text-[13px]">
              <div className="flex justify-between text-[#6B6B68]">
                <span>Subtotal</span>
                <span className="tabular-nums">
                  {formatMoney(invoice.subtotalMinor, invoice.currency)}
                </span>
              </div>
              {invoice.discountMinor > 0 ? (
                <div className="flex justify-between text-[#6B6B68]">
                  <span>Discount</span>
                  <span className="tabular-nums">
                    -{formatMoney(invoice.discountMinor, invoice.currency)}
                  </span>
                </div>
              ) : null}
              {invoice.taxMode === "CGST_SGST" && invoice.taxMinor > 0 ? (
                <>
                  <div className="flex justify-between text-[#6B6B68]">
                    <span>CGST</span>
                    <span className="tabular-nums">{formatMoney(cgst, invoice.currency)}</span>
                  </div>
                  <div className="flex justify-between text-[#6B6B68]">
                    <span>SGST</span>
                    <span className="tabular-nums">{formatMoney(sgst, invoice.currency)}</span>
                  </div>
                </>
              ) : null}
              {invoice.taxMode === "IGST" && invoice.taxMinor > 0 ? (
                <div className="flex justify-between text-[#6B6B68]">
                  <span>IGST</span>
                  <span className="tabular-nums">
                    {formatMoney(invoice.taxMinor, invoice.currency)}
                  </span>
                </div>
              ) : null}
              {invoice.tdsMinor > 0 ? (
                <div className="flex justify-between text-[#6B6B68]">
                  <span>Less TDS</span>
                  <span className="tabular-nums">
                    -{formatMoney(invoice.tdsMinor, invoice.currency)}
                  </span>
                </div>
              ) : null}
              <div className="flex justify-between pt-2 border-t border-[#252525] font-semibold text-[#252525] text-[14px]">
                <span>Total</span>
                <span className="tabular-nums">
                  {formatMoney(invoice.totalMinor, invoice.currency)}
                </span>
              </div>
              <div className="flex justify-between text-[#252525] font-semibold">
                <span>Balance due</span>
                <span className="tabular-nums">
                  {formatMoney(invoice.balanceMinor, invoice.currency)}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5 border-t border-[#EDEDEA] text-[12px] text-[#6B6B68]">
            <div className="space-y-1">
              <p className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#9A9A96]">
                Payment Details
              </p>
              {profile?.bankName ? (
                <p>
                  {profile.bankName} · {profile.accountName || profile.ownerName}
                </p>
              ) : null}
              {profile?.accountNumber ? (
                <p>
                  A/C {profile.accountNumber} · IFSC {profile.ifscCode}
                </p>
              ) : null}
              {profile?.upiId ? <p>UPI: {profile.upiId}</p> : null}
            </div>
            <div className="space-y-1">
              <p className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#9A9A96]">
                Notes &amp; Terms
              </p>
              {invoice.notes ? <p>{invoice.notes}</p> : null}
              {invoice.terms ? <p>{invoice.terms}</p> : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
