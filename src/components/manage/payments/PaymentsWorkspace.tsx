"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { format } from "date-fns";
import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  CreditCard,
  IndianRupee,
  List,
  Plus,
  Trash2,
  Wallet,
} from "@/components/manage/ui/Icons";
import { formatMoney } from "@/lib/manage/money";
import { PAYMENT_METHODS } from "@/lib/manage/validation";
import { useManageShell } from "@/components/manage/shell/ManageShellContext";
import { TopBarViewSwitcher } from "@/components/manage/shell/RightPanelSync";
import {
  Button,
  Dialog,
  DialogContent,
  EnterpriseTable,
  EnterpriseTableBody,
  EnterpriseTableEmpty,
  EnterpriseTableHead,
  EnterpriseTableRow,
  Input,
  KpiTile,
  RecessedCard,
  RecessedCardHeader,
  SectionHeader,
  SectionRaiser,
  SegmentedControl,
  Select,
  StatusChip,
  StatusDot,
} from "@/components/manage/ui";
import {
  allocatePaymentAction,
  deletePaymentAction,
  recordPaymentAction,
} from "@/app/manage/payments/actions";

export interface PaymentRow {
  id: string;
  clientId: string | null;
  clientName: string;
  amountMinor: number;
  unallocatedMinor: number;
  currency: string;
  paidAt: string;
  method: string;
  reference: string | null;
  allocations: Array<{ invoiceId: string; invoiceNumber: string; amountMinor: number }>;
}

export interface OpenInvoiceRef {
  id: string;
  number: string;
  clientId: string;
  clientName: string;
  dueDate: string;
  balanceMinor: number;
  currency: string;
  daysPastDue: number;
}

export function PaymentsWorkspace({
  payments,
  openInvoices,
  clients,
  todayIso,
  thisMonthMinor,
  razorpayEnabled,
}: {
  payments: PaymentRow[];
  openInvoices: OpenInvoiceRef[];
  clients: Array<{ id: string; label: string; currency: string }>;
  todayIso: string;
  thisMonthMinor: number;
  razorpayEnabled: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { href } = useManageShell();

  const [view, setView] = React.useState<"ledger" | "ageing" | "expected">("ledger");
  const [recordOpen, setRecordOpen] = React.useState(searchParams.get("new") === "1");
  const [allocatingPayment, setAllocatingPayment] = React.useState<PaymentRow | null>(null);

  // Record form
  const [clientId, setClientId] = React.useState(clients[0]?.id ?? "");
  const [invoiceId, setInvoiceId] = React.useState("");
  const [amountMajor, setAmountMajor] = React.useState("");
  const [paidAt, setPaidAt] = React.useState(todayIso);
  const [method, setMethod] = React.useState<(typeof PAYMENT_METHODS)[number]>("BANK_TRANSFER");
  const [reference, setReference] = React.useState("");
  const [allocInvoiceId, setAllocInvoiceId] = React.useState(openInvoices[0]?.id ?? "");
  const [allocAmount, setAllocAmount] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const totalCollectedMinor = payments.reduce((s, p) => s + p.amountMinor, 0);
  const unallocatedTotalMinor = payments.reduce((s, p) => s + p.unallocatedMinor, 0);
  const overdueTotalMinor = openInvoices
    .filter((i) => i.daysPastDue > 0)
    .reduce((s, i) => s + i.balanceMinor, 0);

  const buckets = [
    {
      label: "Current (Not due)",
      tone: "mint" as const,
      items: openInvoices.filter((i) => i.daysPastDue <= 0),
    },
    {
      label: "0–30 days past due",
      tone: "peach" as const,
      items: openInvoices.filter((i) => i.daysPastDue >= 1 && i.daysPastDue <= 30),
    },
    {
      label: "31–60 days past due",
      tone: "peach" as const,
      items: openInvoices.filter((i) => i.daysPastDue >= 31 && i.daysPastDue <= 60),
    },
    {
      label: "61–90 days past due",
      tone: "rose" as const,
      items: openInvoices.filter((i) => i.daysPastDue >= 61 && i.daysPastDue <= 90),
    },
    {
      label: "90+ days past due",
      tone: "rose" as const,
      items: openInvoices.filter((i) => i.daysPastDue > 90),
    },
  ];

  const viewPill = (
    <SegmentedControl
      size="xs"
      value={view}
      onChange={setView}
      options={[
        { id: "ledger", label: "Ledger", icon: <List className="h-3 w-3" /> },
        { id: "ageing", label: "Ageing", icon: <AlertCircle className="h-3 w-3" /> },
        { id: "expected", label: "Expected", icon: <CalendarClock className="h-3 w-3" /> },
      ]}
    />
  );

  return (
    <div className="space-y-5 w-full">
      <TopBarViewSwitcher>{viewPill}</TopBarViewSwitcher>

      <SectionHeader
        title="Payments & Receivables"
        subtitle="Reconciled ledger, partial payments, advance allocations, and receivables ageing."
        info="Track cash inflow, allocate advances across open invoices, and inspect overdue ageing buckets."
        icon={<CreditCard className="h-3.5 w-3.5" />}
        actions={
          <>
            <div className="lg:hidden">{viewPill}</div>
            <Button variant="primary" size="md" onClick={() => setRecordOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              <span>Record payment</span>
            </Button>
          </>
        }
      />

      {/* Overview 4/5 KpiTile grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <KpiTile
          label="Total collected"
          value={formatMoney(totalCollectedMinor, "INR", { compact: true })}
          delta={`${payments.length} receipts`}
          deltaTone="mint"
          accent="emerald"
          metaLeft="Settled volume"
          metaRight="All time"
          icon={<IndianRupee className="h-4 w-4" />}
        />
        <KpiTile
          label="This month"
          value={formatMoney(thisMonthMinor, "INR", { compact: true })}
          delta="Cash in"
          deltaTone="sky"
          accent="sky"
          metaLeft="Monthly receipts"
          metaRight="Current period"
          icon={<CreditCard className="h-4 w-4" />}
        />
        <KpiTile
          label="Unallocated advances"
          value={formatMoney(unallocatedTotalMinor, "INR", { compact: true })}
          delta={unallocatedTotalMinor > 0 ? "Allocatable" : "None"}
          deltaTone={unallocatedTotalMinor > 0 ? "lilac" : "neutral"}
          accent={unallocatedTotalMinor > 0 ? "violet" : "neutral"}
          metaLeft="Advance retainers"
          metaRight="Ready to match"
          icon={<Wallet className="h-4 w-4" />}
        />
        <KpiTile
          label="Overdue receivables"
          value={formatMoney(overdueTotalMinor, "INR", { compact: true })}
          delta={overdueTotalMinor > 0 ? "Follow up" : "Clear"}
          deltaTone={overdueTotalMinor > 0 ? "rose" : "mint"}
          accent={overdueTotalMinor > 0 ? "rose" : "emerald"}
          metaLeft="Past due invoices"
          metaRight={`${openInvoices.filter((i) => i.daysPastDue > 0).length} docs`}
          icon={<AlertCircle className="h-4 w-4" />}
        />
      </div>

      <SectionRaiser />

      <div className="flex items-center justify-between gap-2">
        <SegmentedControl
          value={view}
          onChange={setView}
          options={[
            { id: "ledger", label: "Payment Ledger", count: payments.length },
            { id: "ageing", label: "Ageing Buckets", count: buckets.length },
            { id: "expected", label: "Expected Inflow", count: openInvoices.length },
          ]}
        />
      </div>

      {view === "ledger" ? (
        <EnterpriseTable>
          <RecessedCardHeader>
            <span className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[#1D1D1F]">
              <StatusDot tone="mint" />
              <span>Receipt Ledger</span>
              <span className="text-[11px] text-[#86868B] tabular-nums">({payments.length})</span>
            </span>
            <span className="text-[11px] text-[#86868B]">Latest receipts first</span>
          </RecessedCardHeader>

          {payments.length === 0 ? (
            <EnterpriseTableEmpty title="No payments recorded yet" />
          ) : (
            <>
              <EnterpriseTableHead>
                <span className="col-span-2">Date</span>
                <span className="col-span-2">Client</span>
                <span className="col-span-2">Method</span>
                <span className="col-span-2">Applied To</span>
                <span className="col-span-1">Reference</span>
                <span className="col-span-1 text-right">Amount</span>
                <span className="col-span-2 text-right">Actions</span>
              </EnterpriseTableHead>
              <EnterpriseTableBody>
                {payments.map((p) => (
                  <EnterpriseTableRow key={p.id}>
                    <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-2">
                      <span className="md:col-span-2 text-[12px] text-[#6E6E73] tabular-nums">
                        {format(new Date(p.paidAt), "dd MMM yyyy")}
                      </span>

                      <span className="md:col-span-2 text-[13px] font-medium text-[#1D1D1F] truncate">
                        {p.clientName}
                      </span>

                      <div className="md:col-span-2">
                        <StatusChip tone="mint">{p.method.replaceAll("_", " ")}</StatusChip>
                      </div>

                      <div className="md:col-span-2 min-w-0">
                        {p.allocations.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {p.allocations.map((a) => (
                              <Link
                                key={a.invoiceId}
                                href={href(`/manage/invoices/${a.invoiceId}`)}
                                className="text-[12px] font-medium text-[#1D1D1F] hover:underline"
                              >
                                {a.invoiceNumber}
                              </Link>
                            ))}
                          </div>
                        ) : (
                          <StatusChip tone="lilac">Advance</StatusChip>
                        )}
                        {p.unallocatedMinor > 0 ? (
                          <p className="text-[10.5px] text-[#86868B] mt-0.5 tabular-nums">
                            {formatMoney(p.unallocatedMinor, p.currency)} unallocated
                          </p>
                        ) : null}
                      </div>

                      <span className="md:col-span-1 text-[11.5px] text-[#6E6E73] truncate">
                        {p.reference || "—"}
                      </span>

                      <span className="md:col-span-1 md:text-right text-[12.5px] font-semibold tabular-nums text-[#1D1D1F]">
                        {formatMoney(p.amountMinor, p.currency, { compact: true })}
                      </span>

                      <div className="md:col-span-2 flex items-center justify-end gap-1">
                        {p.unallocatedMinor > 0 && openInvoices.length > 0 ? (
                          <Button
                            variant="subtle"
                            size="sm"
                            onClick={() => {
                              setAllocatingPayment(p);
                              setAllocAmount(String(p.unallocatedMinor / 100));
                              setAllocInvoiceId(openInvoices[0]?.id ?? "");
                            }}
                          >
                            <ArrowRight className="h-3 w-3" />
                            <span>Allocate</span>
                          </Button>
                        ) : null}
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Delete payment"
                          onClick={async () => {
                            await deletePaymentAction(p.id);
                            router.refresh();
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </EnterpriseTableRow>
                ))}
              </EnterpriseTableBody>
            </>
          )}
        </EnterpriseTable>
      ) : null}

      {view === "ageing" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {buckets.map((bucket) => {
            const sum = bucket.items.reduce((s, i) => s + i.balanceMinor, 0);
            return (
              <RecessedCard key={bucket.label}>
                <RecessedCardHeader>
                  <span className="inline-flex items-center gap-2 font-medium text-[#1D1D1F]">
                    <StatusDot tone={bucket.tone} />
                    <span>{bucket.label}</span>
                  </span>
                  <span className="font-semibold tabular-nums text-[#1D1D1F]">
                    {formatMoney(sum, "INR")}
                  </span>
                </RecessedCardHeader>

                {bucket.items.length === 0 ? (
                  <EnterpriseTableEmpty title="No invoices" subtitle="Bucket is empty." />
                ) : (
                  <EnterpriseTableBody>
                    {bucket.items.map((inv) => (
                      <EnterpriseTableRow
                        key={inv.id}
                        href={href(`/manage/invoices/${inv.id}`)}
                        padding="compact"
                      >
                        <div className="flex items-center justify-between gap-2 text-[12px]">
                          <span className="truncate">
                            <span className="font-medium text-[#1D1D1F]">{inv.number}</span> ·{" "}
                            <span className="text-[#6E6E73]">{inv.clientName}</span>
                          </span>
                          <span className="tabular-nums font-semibold text-[#1D1D1F] shrink-0">
                            {formatMoney(inv.balanceMinor, inv.currency)}
                          </span>
                        </div>
                      </EnterpriseTableRow>
                    ))}
                  </EnterpriseTableBody>
                )}
              </RecessedCard>
            );
          })}
        </div>
      ) : null}

      {view === "expected" ? (
        <EnterpriseTable>
          <RecessedCardHeader>
            <span className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[#1D1D1F]">
              <StatusDot tone="sky" />
              <span>Expected Receivables</span>
              <span className="text-[11px] text-[#86868B] tabular-nums">
                ({openInvoices.length})
              </span>
            </span>
            <span className="text-[11px] text-[#86868B]">Open unpaid balances</span>
          </RecessedCardHeader>

          {openInvoices.length === 0 ? (
            <EnterpriseTableEmpty title="No open receivables" />
          ) : (
            <>
              <EnterpriseTableHead>
                <span className="col-span-3">Invoice</span>
                <span className="col-span-4">Client</span>
                <span className="col-span-2">Due Date</span>
                <span className="col-span-3 text-right">Expected Balance</span>
              </EnterpriseTableHead>
              <EnterpriseTableBody>
                {openInvoices.map((inv) => (
                  <EnterpriseTableRow key={inv.id} href={href(`/manage/invoices/${inv.id}`)}>
                    <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-2">
                      <span className="md:col-span-3 font-medium text-[13px] text-[#1D1D1F]">
                        {inv.number}
                      </span>
                      <span className="md:col-span-4 text-[12.5px] text-[#6E6E73] truncate">
                        {inv.clientName}
                      </span>
                      <div className="md:col-span-2">
                        <StatusChip tone={inv.daysPastDue > 0 ? "rose" : "neutral"}>
                          {format(new Date(inv.dueDate), "dd MMM yyyy")}
                        </StatusChip>
                      </div>
                      <span className="md:col-span-3 md:text-right tabular-nums font-semibold text-[#1D1D1F]">
                        {formatMoney(inv.balanceMinor, inv.currency)}
                      </span>
                    </div>
                  </EnterpriseTableRow>
                ))}
              </EnterpriseTableBody>
            </>
          )}
        </EnterpriseTable>
      ) : null}

      {/* Record Payment Dialog */}
      <Dialog open={recordOpen} onOpenChange={setRecordOpen}>
        <DialogContent
          title="Record payment"
          description="Link directly to an open invoice or store as an unallocated client advance."
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setError(null);
              setBusy(true);
              const res = await recordPaymentAction({
                clientId,
                invoiceId: invoiceId || undefined,
                amountMajor: Number(amountMajor) || 0,
                currency: "INR",
                paidAt,
                method,
                reference,
              });
              setBusy(false);
              if (!res.ok) {
                setError(res.error);
                return;
              }
              setRecordOpen(false);
              setAmountMajor("");
              setReference("");
              router.refresh();
            }}
            className="space-y-3"
          >
            <div className="space-y-1">
              <label className="block text-[12px] font-medium text-[#252525]">
                Apply to invoice (optional)
              </label>
              <Select
                value={invoiceId}
                onChange={(e) => {
                  const id = e.target.value;
                  setInvoiceId(id);
                  const found = openInvoices.find((i) => i.id === id);
                  if (found) {
                    setClientId(found.clientId);
                    setAmountMajor(String(found.balanceMinor / 100));
                  }
                }}
              >
                <option value="">Advance / Unallocated payment</option>
                {openInvoices.map((inv) => (
                  <option key={inv.id} value={inv.id}>
                    {inv.number} · {inv.clientName} ({formatMoney(inv.balanceMinor, inv.currency)})
                  </option>
                ))}
              </Select>
            </div>

            {!invoiceId ? (
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">Client</label>
                <Select value={clientId} onChange={(e) => setClientId(e.target.value)}>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </Select>
              </div>
            ) : null}

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">Amount *</label>
                <Input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={amountMajor}
                  onChange={(e) => setAmountMajor(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">Date *</label>
                <Input
                  type="date"
                  required
                  value={paidAt}
                  onChange={(e) => setPaidAt(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">Method</label>
                <Select
                  value={method}
                  onChange={(e) =>
                    setMethod(e.target.value as (typeof PAYMENT_METHODS)[number])
                  }
                >
                  {PAYMENT_METHODS.filter((m) => m !== "RAZORPAY" || razorpayEnabled).map((m) => (
                    <option key={m} value={m}>
                      {m.replaceAll("_", " ")}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">Reference</label>
                <Input
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder="NEFT / UPI Ref"
                />
              </div>
            </div>

            {error ? (
              <div className="rounded-[8px] bg-[#FAE7EA] px-2.5 py-2 text-[12px] text-[#7D2F3D]">
                {error}
              </div>
            ) : null}

            <div className="flex justify-end gap-2 pt-2 border-t border-[#EDEDEA]">
              <Button variant="secondary" size="md" onClick={() => setRecordOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="md" disabled={busy}>
                {busy ? "Saving..." : "Record payment"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Allocate Advance Dialog */}
      <Dialog
        open={Boolean(allocatingPayment)}
        onOpenChange={(o) => !o && setAllocatingPayment(null)}
      >
        <DialogContent title="Allocate advance payment to invoice">
          {allocatingPayment ? (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                const res = await allocatePaymentAction({
                  paymentId: allocatingPayment.id,
                  invoiceId: allocInvoiceId,
                  amountMajor: Number(allocAmount) || 0,
                });
                setBusy(false);
                if (res.ok) {
                  setAllocatingPayment(null);
                  router.refresh();
                } else {
                  setError(res.error);
                }
              }}
              className="space-y-3"
            >
              <p className="text-[12px] text-[#6B6B68]">
                Unallocated balance:{" "}
                <strong className="text-[#252525]">
                  {formatMoney(allocatingPayment.unallocatedMinor, allocatingPayment.currency)}
                </strong>
              </p>
              <Select
                value={allocInvoiceId}
                onChange={(e) => setAllocInvoiceId(e.target.value)}
              >
                {openInvoices.map((inv) => (
                  <option key={inv.id} value={inv.id}>
                    {inv.number} · {inv.clientName} ({formatMoney(inv.balanceMinor, inv.currency)})
                  </option>
                ))}
              </Select>
              <Input
                type="number"
                step="0.01"
                min="0.01"
                value={allocAmount}
                onChange={(e) => setAllocAmount(e.target.value)}
                required
              />
              <div className="flex justify-end gap-2">
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => setAllocatingPayment(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="md" disabled={busy}>
                  Apply allocation
                </Button>
              </div>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
