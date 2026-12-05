"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import {
  ArrowRightLeft,
  Ban,
  Bell,
  Check,
  Copy,
  CreditCard,
  Download,
  FilePlus2,
  Pencil,
  Send,
} from "@/components/manage/ui/Icons";
import { formatMoney } from "@/lib/manage/money";
import { useManageShell } from "@/components/manage/shell/ManageShellContext";
import { RightPanelSync } from "@/components/manage/shell/RightPanelSync";
import {
  Button,
  Card,
  Dialog,
  DialogContent,
  EnterpriseTable,
  EnterpriseTableBody,
  EnterpriseTableHead,
  EnterpriseTableRow,
  Input,
  Select,
  StatusChip,
  type StatusTone,
} from "@/components/manage/ui";
import {
  convertQuoteToInvoiceAction,
  createCreditNoteAction,
  duplicateInvoiceAction,
  sendInvoiceAction,
  sendInvoiceReminderAction,
  voidInvoiceAction,
} from "@/app/manage/invoices/actions";
import { recordPaymentAction } from "@/app/manage/payments/actions";
import { PAYMENT_METHODS } from "@/lib/manage/validation";
import {
  InvoiceBuilder,
  type BuilderBusinessDefaults,
  type BuilderClientOption,
  type BuilderInitialInvoice,
  type BuilderProjectOption,
} from "./InvoiceBuilder";

export interface InvoiceDetailPayload {
  invoice: {
    id: string;
    number: string;
    kind: "INVOICE" | "QUOTE";
    status: string;
    version: number;
    issueDate: string;
    dueDate: string;
    currency: string;
    subtotalMinor: number;
    discountMinor: number;
    taxMode: "NONE" | "CGST_SGST" | "IGST";
    taxMinor: number;
    tdsMinor: number;
    totalMinor: number;
    paidMinor: number;
    balanceMinor: number;
    notes: string | null;
    terms: string | null;
    publicToken: string;
    viewCount: number;
    viewedAt: string | null;
    voidReason: string | null;
    clientId: string;
    clientName: string;
    clientEmail: string | null;
    projectId: string | null;
    projectName: string | null;
    items: Array<{
      id: string;
      description: string;
      hsnSac: string | null;
      quantity: number;
      unitRateMinor: number;
      taxRateBps: number;
      lineTotalMinor: number;
    }>;
    versions: Array<{
      id: string;
      version: number;
      reason: string | null;
      createdAt: string;
    }>;
    allocations: Array<{
      id: string;
      amountMinor: number;
      paidAt: string;
      method: string;
      reference: string | null;
    }>;
  };
  activities: Array<{ id: string; summary: string; createdAt: string }>;
  comments: Array<{ id: string; authorName: string; body: string; createdAt: string }>;
  builderInitial: BuilderInitialInvoice;
  builderMeta: {
    clients: BuilderClientOption[];
    projects: BuilderProjectOption[];
    business: BuilderBusinessDefaults;
    todayIso: string;
    defaultDueIso: string;
  };
}

const STATUS_TONE: Record<string, StatusTone> = {
  PAID: "mint",
  PARTIALLY_PAID: "sky",
  OVERDUE: "rose",
  SENT: "lilac",
  VIEWED: "peach",
  DRAFT: "neutral",
  VOID: "neutral",
};

export function InvoiceDetailView({ data }: { data: InvoiceDetailPayload }) {
  const router = useRouter();
  const { href } = useManageShell();
  const { invoice } = data;

  const [editing, setEditing] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [voidOpen, setVoidOpen] = React.useState(false);
  const [voidReason, setVoidReason] = React.useState("");
  const [payOpen, setPayOpen] = React.useState(false);
  const [payAmount, setPayAmount] = React.useState(String(invoice.balanceMinor / 100));
  const [payMethod, setPayMethod] =
    React.useState<(typeof PAYMENT_METHODS)[number]>("BANK_TRANSFER");
  const [payRef, setPayRef] = React.useState("");
  const [payDate, setPayDate] = React.useState(data.builderMeta.todayIso);

  const [busy, setBusy] = React.useState(false);
  const [notice, setNotice] = React.useState<{ tone: "mint" | "rose"; text: string } | null>(null);

  const rightPanelData = React.useMemo(
    () => ({
      title: invoice.number,
      subtitle: `${invoice.clientName} · ${invoice.status.replaceAll("_", " ")}`,
      facts: [
        { label: "Total", value: formatMoney(invoice.totalMinor, invoice.currency) },
        { label: "Paid", value: formatMoney(invoice.paidMinor, invoice.currency) },
        { label: "Balance", value: formatMoney(invoice.balanceMinor, invoice.currency) },
        { label: "Views", value: `${invoice.viewCount}×` },
        { label: "Version", value: `v${invoice.version}` },
      ],
      comments: data.comments,
      activity: data.activities,
    }),
    [invoice, data.comments, data.activities]
  );

  if (editing) {
    return (
      <div className="space-y-3">
        <RightPanelSync data={rightPanelData} />
        <div className="flex justify-end">
          <Button variant="secondary" size="sm" onClick={() => setEditing(false)}>
            Back to invoice view
          </Button>
        </div>
        <InvoiceBuilder
          clients={data.builderMeta.clients}
          projects={data.builderMeta.projects}
          business={data.builderMeta.business}
          initial={data.builderInitial}
          todayIso={data.builderMeta.todayIso}
          defaultDueIso={data.builderMeta.defaultDueIso}
        />
      </div>
    );
  }

  const publicPath = `/invoice/${invoice.publicToken}`;

  return (
    <div className="space-y-4 w-full">
      <RightPanelSync data={rightPanelData} />

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-[20px] font-semibold tracking-[-0.02em] text-[#252525]">
              {invoice.number}
            </h1>
            <StatusChip tone={STATUS_TONE[invoice.status] ?? "neutral"}>
              {invoice.status.replaceAll("_", " ")}
            </StatusChip>
            {invoice.version > 1 ? (
              <StatusChip tone="neutral">v{invoice.version}</StatusChip>
            ) : null}
          </div>
          <p className="text-[13px] text-[#6B6B68]">
            <Link href={href(`/manage/clients/${invoice.clientId}`)} className="hover:underline">
              {invoice.clientName}
            </Link>
            {invoice.projectName ? ` · ${invoice.projectName}` : ""}
            <span> · Due {format(new Date(invoice.dueDate), "dd MMM yyyy")}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <a href={`/api/manage/invoices/${invoice.id}/pdf`}>
            <Button variant="secondary" size="sm">
              <Download className="h-3.5 w-3.5" />
              <span>PDF</span>
            </Button>
          </a>

          <Button
            variant="secondary"
            size="sm"
            onClick={async () => {
              await navigator.clipboard.writeText(`${window.location.origin}${publicPath}`);
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1800);
            }}
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[#1F5E3B]" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? "Copied link" : "Copy link"}</span>
          </Button>

          {invoice.status !== "VOID" && invoice.status !== "PAID" ? (
            <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>
              <Pencil className="h-3.5 w-3.5" />
              <span>{invoice.status === "DRAFT" ? "Edit" : "Revise"}</span>
            </Button>
          ) : null}

          {invoice.status === "DRAFT" ? (
            <Button
              variant="secondary"
              size="sm"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                const res = await sendInvoiceAction(invoice.id, { emailClient: false });
                setBusy(false);
                if (res.ok) router.refresh();
              }}
            >
              <span>Mark sent</span>
            </Button>
          ) : null}

          {invoice.status !== "VOID" ? (
            <Button
              variant="primary"
              size="sm"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                const res = await sendInvoiceAction(invoice.id, {
                  emailClient: true,
                  publicUrl: `${window.location.origin}${publicPath}`,
                });
                setBusy(false);
                if (res.ok) {
                  setNotice({ tone: "mint", text: "Invoice emailed with PDF attached." });
                  router.refresh();
                } else {
                  setNotice({ tone: "rose", text: res.error });
                }
              }}
            >
              <Send className="h-3.5 w-3.5" />
              <span>Email PDF</span>
            </Button>
          ) : null}

          {invoice.kind === "INVOICE" &&
          invoice.balanceMinor > 0 &&
          invoice.status !== "VOID" ? (
            <Button variant="primary" size="sm" onClick={() => setPayOpen(true)}>
              <CreditCard className="h-3.5 w-3.5" />
              <span>Record payment</span>
            </Button>
          ) : null}

          {invoice.kind === "QUOTE" && invoice.status !== "PAID" ? (
            <Button
              variant="primary"
              size="sm"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                const res = await convertQuoteToInvoiceAction(invoice.id);
                setBusy(false);
                if (res.ok && res.data) {
                  router.push(href(`/manage/invoices/${res.data.id}`));
                }
              }}
            >
              <ArrowRightLeft className="h-3.5 w-3.5" />
              <span>Convert to invoice</span>
            </Button>
          ) : null}
        </div>
      </div>

      {notice ? (
        <div
          className={
            notice.tone === "mint"
              ? "rounded-[8px] bg-[#E4F3EA] px-3 py-2 text-[12px] text-[#1F5E3B]"
              : "rounded-[8px] bg-[#FAE7EA] px-3 py-2 text-[12px] text-[#7D2F3D]"
          }
        >
          {notice.text}
        </div>
      ) : null}

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-4 items-start">
        <Card className="p-6 space-y-5">
          <div className="flex items-start justify-between border-b border-[#EDEDEA] pb-4">
            <div>
              <p className="text-[15px] font-semibold text-[#252525]">
                {data.builderMeta.business.businessName}
              </p>
              <p className="text-[12px] text-[#6B6B68]">{data.builderMeta.business.ownerName}</p>
              {data.builderMeta.business.gstin ? (
                <p className="text-[11px] text-[#9A9A96]">
                  GSTIN {data.builderMeta.business.gstin}
                </p>
              ) : null}
            </div>
            <div className="text-right text-[12px] text-[#6B6B68]">
              <p className="font-semibold text-[#252525]">{invoice.number}</p>
              <p>Issued {format(new Date(invoice.issueDate), "dd MMM yyyy")}</p>
              <p>Due {format(new Date(invoice.dueDate), "dd MMM yyyy")}</p>
            </div>
          </div>

          <EnterpriseTable nested>
            <EnterpriseTableHead hideOnMobile={false} className="bg-[#F9F9FB] px-3.5 py-2">
              <span className="col-span-6">Description</span>
              <span className="col-span-2 text-right">Qty</span>
              <span className="col-span-2 text-right">Rate</span>
              <span className="col-span-2 text-right">Amount</span>
            </EnterpriseTableHead>
            <EnterpriseTableBody>
              {invoice.items.map((it) => (
                <EnterpriseTableRow key={it.id} padding="compact">
                  <div className="grid grid-cols-12 items-center gap-2 text-[13px]">
                    <div className="col-span-6 min-w-0 text-[#1D1D1F]">
                      <p className="font-medium truncate">{it.description}</p>
                      {it.hsnSac ? (
                        <p className="text-[11px] text-[#86868B]">HSN/SAC {it.hsnSac}</p>
                      ) : null}
                    </div>
                    <span className="col-span-2 text-right tabular-nums text-[#6E6E73]">
                      {it.quantity}
                    </span>
                    <span className="col-span-2 text-right tabular-nums text-[#6E6E73]">
                      {formatMoney(it.unitRateMinor, invoice.currency)}
                    </span>
                    <span className="col-span-2 text-right tabular-nums font-semibold text-[#1D1D1F]">
                      {formatMoney(it.lineTotalMinor, invoice.currency)}
                    </span>
                  </div>
                </EnterpriseTableRow>
              ))}
            </EnterpriseTableBody>
          </EnterpriseTable>

          <div className="flex justify-end">
            <div className="w-[240px] space-y-1 text-[13px]">
              <div className="flex justify-between text-[#6B6B68]">
                <span>Subtotal</span>
                <span className="tabular-nums">
                  {formatMoney(invoice.subtotalMinor, invoice.currency)}
                </span>
              </div>
              {invoice.taxMinor > 0 ? (
                <div className="flex justify-between text-[#6B6B68]">
                  <span>{invoice.taxMode === "CGST_SGST" ? "CGST + SGST" : "IGST"}</span>
                  <span className="tabular-nums">
                    {formatMoney(invoice.taxMinor, invoice.currency)}
                  </span>
                </div>
              ) : null}
              {invoice.tdsMinor > 0 ? (
                <div className="flex justify-between text-[#6B6B68]">
                  <span>TDS</span>
                  <span className="tabular-nums">
                    -{formatMoney(invoice.tdsMinor, invoice.currency)}
                  </span>
                </div>
              ) : null}
              <div className="flex justify-between pt-2 border-t border-[#252525] font-semibold">
                <span>Total</span>
                <span className="tabular-nums">
                  {formatMoney(invoice.totalMinor, invoice.currency)}
                </span>
              </div>
              <div className="flex justify-between text-[#6B6B68]">
                <span>Paid</span>
                <span className="tabular-nums">
                  {formatMoney(invoice.paidMinor, invoice.currency)}
                </span>
              </div>
              <div className="flex justify-between font-semibold text-[#252525]">
                <span>Balance due</span>
                <span className="tabular-nums">
                  {formatMoney(invoice.balanceMinor, invoice.currency)}
                </span>
              </div>
            </div>
          </div>

          {invoice.voidReason ? (
            <div className="rounded-[8px] bg-[#FAE7EA] px-3 py-2 text-[12px] text-[#7D2F3D]">
              Voided: {invoice.voidReason}
            </div>
          ) : null}
        </Card>

        {/* Secondary actions & history */}
        <div className="space-y-3">
          <Card className="space-y-2">
            <p className="text-[12px] font-semibold text-[#252525]">Actions</p>
            <div className="flex flex-col gap-1.5">
              {invoice.balanceMinor > 0 && invoice.status !== "VOID" ? (
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={busy}
                  className="justify-start"
                  onClick={async () => {
                    setBusy(true);
                    const res = await sendInvoiceReminderAction(
                      invoice.id,
                      `${window.location.origin}${publicPath}`
                    );
                    setBusy(false);
                    setNotice(
                      res.ok
                        ? { tone: "mint", text: "Reminder email sent." }
                        : { tone: "rose", text: res.error }
                    );
                  }}
                >
                  <Bell className="h-3.5 w-3.5" />
                  <span>Send payment reminder</span>
                </Button>
              ) : null}

              <Button
                variant="secondary"
                size="sm"
                disabled={busy}
                className="justify-start"
                onClick={async () => {
                  const res = await duplicateInvoiceAction(invoice.id);
                  if (res.ok && res.data) {
                    router.push(href(`/manage/invoices/${res.data.id}`));
                  }
                }}
              >
                <FilePlus2 className="h-3.5 w-3.5" />
                <span>Duplicate</span>
              </Button>

              {invoice.kind === "INVOICE" ? (
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={busy}
                  className="justify-start"
                  onClick={async () => {
                    const res = await createCreditNoteAction(invoice.id);
                    if (res.ok && res.data) {
                      router.push(href(`/manage/invoices/${res.data.id}`));
                    }
                  }}
                >
                  <FilePlus2 className="h-3.5 w-3.5" />
                  <span>Create credit note</span>
                </Button>
              ) : null}

              {invoice.status !== "VOID" ? (
                <Button
                  variant="ghost"
                  size="sm"
                  className="justify-start text-[#7D2F3D]"
                  onClick={() => setVoidOpen(true)}
                >
                  <Ban className="h-3.5 w-3.5" />
                  <span>Void invoice (keep number)</span>
                </Button>
              ) : null}
            </div>
          </Card>

          <Card className="space-y-2">
            <p className="text-[12px] font-semibold text-[#252525]">Payments applied</p>
            {invoice.allocations.length === 0 ? (
              <p className="text-[12px] text-[#9A9A96]">No payments allocated yet.</p>
            ) : (
              <div className="space-y-1.5">
                {invoice.allocations.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between text-[12px] border-b border-[#EDEDEA] last:border-b-0 pb-1"
                  >
                    <span>
                      {format(new Date(a.paidAt), "dd MMM")} · {a.method.replaceAll("_", " ")}
                    </span>
                    <span className="tabular-nums font-medium">
                      {formatMoney(a.amountMinor, invoice.currency)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {invoice.versions.length > 0 ? (
            <Card className="space-y-2">
              <p className="text-[12px] font-semibold text-[#252525]">Revision history</p>
              <div className="space-y-1.5 text-[12px]">
                {invoice.versions.map((v) => (
                  <div key={v.id} className="border-b border-[#EDEDEA] last:border-b-0 pb-1">
                    <p className="font-medium text-[#252525]">
                      v{v.version} · {format(new Date(v.createdAt), "dd MMM yyyy")}
                    </p>
                    <p className="text-[#6B6B68]">{v.reason || "Revised"}</p>
                  </div>
                ))}
              </div>
            </Card>
          ) : null}
        </div>
      </div>

      {/* Record Payment Dialog */}
      <Dialog open={payOpen} onOpenChange={setPayOpen}>
        <DialogContent title={`Record payment for ${invoice.number}`}>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              const res = await recordPaymentAction({
                clientId: invoice.clientId,
                invoiceId: invoice.id,
                amountMajor: Number(payAmount) || 0,
                currency: invoice.currency,
                paidAt: payDate,
                method: payMethod,
                reference: payRef,
              });
              setBusy(false);
              if (res.ok) {
                setPayOpen(false);
                router.refresh();
              } else {
                setNotice({ tone: "rose", text: res.error });
              }
            }}
            className="space-y-3"
          >
            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">
                  Amount ({invoice.currency})
                </label>
                <Input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">Paid date</label>
                <Input
                  type="date"
                  value={payDate}
                  onChange={(e) => setPayDate(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">Method</label>
                <Select
                  value={payMethod}
                  onChange={(e) =>
                    setPayMethod(e.target.value as (typeof PAYMENT_METHODS)[number])
                  }
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {m.replaceAll("_", " ")}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">Reference</label>
                <Input
                  value={payRef}
                  onChange={(e) => setPayRef(e.target.value)}
                  placeholder="UTR / UPI Ref"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-[#EDEDEA]">
              <Button variant="secondary" size="md" onClick={() => setPayOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="md" disabled={busy}>
                Save payment
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Void Dialog */}
      <Dialog open={voidOpen} onOpenChange={setVoidOpen}>
        <DialogContent title={`Void ${invoice.number}`}>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              const res = await voidInvoiceAction(invoice.id, voidReason);
              setBusy(false);
              if (res.ok) {
                setVoidOpen(false);
                router.refresh();
              } else {
                setNotice({ tone: "rose", text: res.error });
              }
            }}
            className="space-y-3"
          >
            <p className="text-[12px] text-[#6B6B68]">
              Voiding keeps the invoice number intact in your audit sequence and sets balance due to
              zero.
            </p>
            <Input
              required
              placeholder="Reason for voiding..."
              value={voidReason}
              onChange={(e) => setVoidReason(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" size="md" onClick={() => setVoidOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="md" disabled={busy}>
                Confirm void
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
