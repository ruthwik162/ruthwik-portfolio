"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, Download, Plus, Send, Trash2 } from "@/components/manage/ui/Icons";
import { cn } from "@/lib/manage/cn";
import { computeInvoiceTotals, formatMoney, toMinorUnits } from "@/lib/manage/money";
import { INVOICE_KINDS, INVOICE_RECURRENCES, TAX_MODES } from "@/lib/manage/validation";
import { useManageShell } from "@/components/manage/shell/ManageShellContext";
import { Button } from "@/components/manage/ui/Button";
import { Card } from "@/components/manage/ui/Card";
import { Input, Select, Textarea } from "@/components/manage/ui/Input";
import { StatusChip } from "@/components/manage/ui/StatusChip";
import { saveInvoiceAction, sendInvoiceAction } from "@/app/manage/invoices/actions";

export interface BuilderClientOption {
  id: string;
  label: string;
  currency: string;
  paymentTermsDays: number;
  address: string | null;
  gstin: string | null;
}

export interface BuilderProjectOption {
  id: string;
  clientId: string;
  name: string;
  hourlyRateMinor: number | null;
  milestones: Array<{ id: string; title: string; amountMinor: number }>;
  scopeChanges: Array<{ id: string; title: string; amountMinor: number }>;
  timeEntries: Array<{
    id: string;
    description: string | null;
    durationMinutes: number;
    hourlyRateMinor: number | null;
  }>;
}

export interface BuilderBusinessDefaults {
  businessName: string;
  ownerName: string;
  email: string;
  address: string | null;
  gstin: string | null;
  bankName: string | null;
  accountNumber: string | null;
  ifscCode: string | null;
  upiId: string | null;
  gstEnabled: boolean;
  tdsEnabled: boolean;
  tdsBps: number;
  defaultNotes: string | null;
  defaultTerms: string | null;
}

export interface BuilderInitialInvoice {
  id: string;
  number: string;
  status: string;
  clientId: string;
  projectId: string | null;
  kind: (typeof INVOICE_KINDS)[number];
  issueDate: string;
  dueDate: string;
  currency: string;
  taxMode: (typeof TAX_MODES)[number];
  invoiceDiscountMajor: number;
  tdsBps: number;
  recurrence: (typeof INVOICE_RECURRENCES)[number];
  notes: string;
  terms: string;
  items: Array<{
    description: string;
    hsnSac: string;
    quantity: number;
    unitRateMajor: number;
    taxRateBps: number;
    discountMajor: number;
    sourceType?: string;
    sourceId?: string;
  }>;
}

const STEPS = [
  { num: 1, label: "Client & project" },
  { num: 2, label: "Line items" },
  { num: 3, label: "Terms & tax" },
  { num: 4, label: "Review & send" },
];

export function InvoiceBuilder({
  clients,
  projects,
  business,
  initial,
  todayIso,
  defaultDueIso,
}: {
  clients: BuilderClientOption[];
  projects: BuilderProjectOption[];
  business: BuilderBusinessDefaults;
  initial?: BuilderInitialInvoice | null;
  todayIso: string;
  defaultDueIso: string;
}) {
  const router = useRouter();
  const { href } = useManageShell();

  const [step, setStep] = React.useState(1);
  const [clientId, setClientId] = React.useState(initial?.clientId ?? clients[0]?.id ?? "");
  const [projectId, setProjectId] = React.useState(initial?.projectId ?? "");
  const [kind, setKind] = React.useState<(typeof INVOICE_KINDS)[number]>(
    initial?.kind ?? "INVOICE"
  );
  const [issueDate, setIssueDate] = React.useState(initial?.issueDate ?? todayIso);
  const [dueDate, setDueDate] = React.useState(initial?.dueDate ?? defaultDueIso);
  const [currency, setCurrency] = React.useState(
    initial?.currency ?? clients[0]?.currency ?? "INR"
  );
  const [recurrence, setRecurrence] = React.useState<(typeof INVOICE_RECURRENCES)[number]>(
    initial?.recurrence ?? "NONE"
  );

  const [taxMode, setTaxMode] = React.useState<(typeof TAX_MODES)[number]>(
    initial?.taxMode ?? (business.gstEnabled ? "CGST_SGST" : "NONE")
  );
  const [invoiceDiscountMajor, setInvoiceDiscountMajor] = React.useState(
    String(initial?.invoiceDiscountMajor ?? 0)
  );
  const [tdsBps, setTdsBps] = React.useState(
    String(initial?.tdsBps ?? (business.tdsEnabled ? business.tdsBps : 0))
  );
  const [notes, setNotes] = React.useState(initial?.notes ?? business.defaultNotes ?? "");
  const [terms, setTerms] = React.useState(initial?.terms ?? business.defaultTerms ?? "");
  const [revisionReason, setRevisionReason] = React.useState("");

  const [items, setItems] = React.useState(
    initial?.items ?? [
      {
        description: "",
        hsnSac: "998314",
        quantity: 1,
        unitRateMajor: 0,
        taxRateBps: business.gstEnabled ? 1800 : 0,
        discountMajor: 0,
      },
    ]
  );

  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const selectedClient = clients.find((c) => c.id === clientId);
  const clientProjects = projects.filter((p) => p.clientId === clientId);
  const selectedProject = projects.find((p) => p.id === projectId);

  const computed = React.useMemo(
    () =>
      computeInvoiceTotals({
        items: items.map((it) => ({
          quantity: Number(it.quantity) || 0,
          unitRateMinor: toMinorUnits(Number(it.unitRateMajor) || 0),
          taxRateBps: Number(it.taxRateBps) || 0,
          discountMinor: toMinorUnits(Number(it.discountMajor) || 0),
        })),
        invoiceDiscountMinor: toMinorUnits(Number(invoiceDiscountMajor) || 0),
        taxMode,
        tdsBps: Number(tdsBps) || 0,
      }),
    [items, invoiceDiscountMajor, taxMode, tdsBps]
  );

  function addLineItem(item: (typeof items)[number]) {
    setItems((prev) => {
      if (prev.length === 1 && !prev[0].description.trim() && prev[0].unitRateMajor === 0) {
        return [item];
      }
      return [...prev, item];
    });
  }

  async function handleSave(sendMode: "DRAFT" | "MARK_SENT" | "EMAIL") {
    setError(null);
    setBusy(true);
    try {
      const res = await saveInvoiceAction({
        id: initial?.id,
        clientId,
        projectId,
        kind,
        issueDate,
        dueDate,
        currency,
        taxMode,
        invoiceDiscountMajor: Number(invoiceDiscountMajor) || 0,
        tdsBps: Number(tdsBps) || 0,
        recurrence,
        notes,
        terms,
        revisionReason,
        items: items.map((it) => ({
          description: it.description,
          hsnSac: it.hsnSac,
          quantity: Number(it.quantity) || 1,
          unitRateMajor: Number(it.unitRateMajor) || 0,
          taxRateBps: Number(it.taxRateBps) || 0,
          discountMajor: Number(it.discountMajor) || 0,
          sourceType: it.sourceType,
          sourceId: it.sourceId,
        })),
      });

      if (!res.ok || !res.data) {
        setError(!res.ok ? res.error : "Failed to save invoice.");
        return;
      }

      if (sendMode === "MARK_SENT" || sendMode === "EMAIL") {
        const sendRes = await sendInvoiceAction(res.data.id, {
          emailClient: sendMode === "EMAIL",
        });
        if (!sendRes.ok) {
          setError(sendRes.error);
          router.push(href(`/manage/invoices/${res.data.id}`));
          return;
        }
      }

      router.push(href(`/manage/invoices/${res.data.id}`));
      router.refresh();
    } catch {
      setError("Failed to save invoice.");
    } finally {
      setBusy(false);
    }
  }

  const isSentRevision = Boolean(initial && initial.status !== "DRAFT");

  return (
    <div className="space-y-4 w-full">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-semibold tracking-[-0.02em] text-[#252525]">
            {initial
              ? isSentRevision
                ? `Revise ${initial.number}`
                : `Edit ${initial.number}`
              : "New Invoice / Quote"}
          </h1>
          <p className="text-[13px] text-[#6B6B68]">
            {isSentRevision
              ? "Sent invoices are immutable — saving creates a tracked revision snapshot."
              : "Step through client, line items, and tax terms with live preview."}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {STEPS.map((s) => (
            <button
              key={s.num}
              type="button"
              onClick={() => setStep(s.num)}
              className={cn(
                "h-7 px-2.5 rounded-[8px] text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors",
                step === s.num
                  ? "bg-[#252525] text-white"
                  : step > s.num
                    ? "bg-[#E4F3EA] text-[#1F5E3B]"
                    : "bg-white border border-[#EDEDEA] text-[#6B6B68]"
              )}
            >
              {step > s.num ? <Check className="h-3 w-3" /> : <span>{s.num}.</span>}
              <span>{s.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_440px] gap-4 items-start">
        {/* Left: Stepper Form */}
        <Card className="space-y-4">
          {step === 1 ? (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[12px] font-medium text-[#252525]">
                    Document type
                  </label>
                  <Select
                    value={kind}
                    onChange={(e) => setKind(e.target.value as (typeof INVOICE_KINDS)[number])}
                  >
                    <option value="INVOICE">Tax Invoice</option>
                    <option value="QUOTE">Quote / Proposal</option>
                  </Select>
                </div>
                <div className="space-y-1">
                  <label className="block text-[12px] font-medium text-[#252525]">Client *</label>
                  <Select
                    value={clientId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setClientId(nextId);
                      setProjectId("");
                      const found = clients.find((c) => c.id === nextId);
                      if (found) setCurrency(found.currency);
                    }}
                  >
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[12px] font-medium text-[#252525]">
                    Project (optional)
                  </label>
                  <Select value={projectId} onChange={(e) => setProjectId(e.target.value)}>
                    <option value="">No project linked</option>
                    {clientProjects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1">
                  <label className="block text-[12px] font-medium text-[#252525]">Currency</label>
                  <Select value={currency} onChange={(e) => setCurrency(e.target.value)}>
                    <option value="INR">INR (₹)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="block text-[12px] font-medium text-[#252525]">Issue date</label>
                  <Input
                    type="date"
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[12px] font-medium text-[#252525]">Due date</label>
                  <Input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[12px] font-medium text-[#252525]">
                    Recurring retainer
                  </label>
                  <Select
                    value={recurrence}
                    onChange={(e) =>
                      setRecurrence(e.target.value as (typeof INVOICE_RECURRENCES)[number])
                    }
                  >
                    <option value="NONE">One-time</option>
                    <option value="MONTHLY">Monthly</option>
                    <option value="QUARTERLY">Quarterly</option>
                  </Select>
                </div>
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-3">
              {/* Importers from selected project */}
              {selectedProject &&
              (selectedProject.milestones.length > 0 ||
                selectedProject.scopeChanges.length > 0 ||
                selectedProject.timeEntries.length > 0) ? (
                <div className="rounded-[10px] border border-[#EDEDEA] bg-[#F5F5F3]/70 p-3 space-y-2">
                  <p className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#9A9A96]">
                    Import from {selectedProject.name}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedProject.milestones.map((ms) => (
                      <Button
                        key={ms.id}
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          addLineItem({
                            description: `${selectedProject.name} — ${ms.title}`,
                            hsnSac: "998314",
                            quantity: 1,
                            unitRateMajor: ms.amountMinor / 100,
                            taxRateBps: taxMode === "NONE" ? 0 : 1800,
                            discountMajor: 0,
                            sourceType: "MILESTONE",
                            sourceId: ms.id,
                          })
                        }
                      >
                        <Plus className="h-3 w-3" />
                        <span>
                          Milestone: {ms.title} ({formatMoney(ms.amountMinor, currency)})
                        </span>
                      </Button>
                    ))}
                    {selectedProject.scopeChanges.map((sc) => (
                      <Button
                        key={sc.id}
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          addLineItem({
                            description: `Scope Change: ${sc.title}`,
                            hsnSac: "998314",
                            quantity: 1,
                            unitRateMajor: sc.amountMinor / 100,
                            taxRateBps: taxMode === "NONE" ? 0 : 1800,
                            discountMajor: 0,
                            sourceType: "SCOPE_CHANGE",
                            sourceId: sc.id,
                          })
                        }
                      >
                        <Plus className="h-3 w-3" />
                        <span>
                          Scope: {sc.title} ({formatMoney(sc.amountMinor, currency)})
                        </span>
                      </Button>
                    ))}
                    {selectedProject.timeEntries.map((te) => {
                      const rate =
                        (te.hourlyRateMinor ?? selectedProject.hourlyRateMinor ?? 250_000) / 100;
                      const hrs = Number((te.durationMinutes / 60).toFixed(2));
                      return (
                        <Button
                          key={te.id}
                          variant="secondary"
                          size="sm"
                          onClick={() =>
                            addLineItem({
                              description: te.description || "Billable engineering time",
                              hsnSac: "998314",
                              quantity: hrs,
                              unitRateMajor: rate,
                              taxRateBps: taxMode === "NONE" ? 0 : 1800,
                              discountMajor: 0,
                              sourceType: "TIME_ENTRY",
                              sourceId: te.id,
                            })
                          }
                        >
                          <Plus className="h-3 w-3" />
                          <span>
                            Time ({hrs}h): {te.description || "Session"}
                          </span>
                        </Button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              <div className="space-y-2">
                {items.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-[10px] border border-[#EDEDEA] p-2.5 space-y-2"
                  >
                    <div className="grid grid-cols-[1fr_100px_28px] gap-2 items-center">
                      <Input
                        placeholder="Line item description *"
                        value={item.description}
                        onChange={(e) =>
                          setItems((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, description: e.target.value } : row
                            )
                          )
                        }
                      />
                      <Input
                        placeholder="HSN/SAC"
                        value={item.hsnSac}
                        onChange={(e) =>
                          setItems((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, hsnSac: e.target.value } : row
                            )
                          )
                        }
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        disabled={items.length === 1}
                        onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <div>
                        <label className="block text-[10px] text-[#9A9A96]">Qty</label>
                        <Input
                          type="number"
                          step="0.25"
                          min="0.01"
                          value={item.quantity}
                          onChange={(e) =>
                            setItems((prev) =>
                              prev.map((row, i) =>
                                i === idx ? { ...row, quantity: Number(e.target.value) } : row
                              )
                            )
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-[#9A9A96]">
                          Rate ({currency})
                        </label>
                        <Input
                          type="number"
                          min="0"
                          value={item.unitRateMajor}
                          onChange={(e) =>
                            setItems((prev) =>
                              prev.map((row, i) =>
                                i === idx
                                  ? { ...row, unitRateMajor: Number(e.target.value) }
                                  : row
                              )
                            )
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-[#9A9A96]">GST %</label>
                        <Select
                          value={String(item.taxRateBps)}
                          onChange={(e) =>
                            setItems((prev) =>
                              prev.map((row, i) =>
                                i === idx
                                  ? { ...row, taxRateBps: Number(e.target.value) }
                                  : row
                              )
                            )
                          }
                        >
                          <option value="0">0%</option>
                          <option value="500">5%</option>
                          <option value="1200">12%</option>
                          <option value="1800">18%</option>
                          <option value="2800">28%</option>
                        </Select>
                      </div>
                      <div>
                        <label className="block text-[10px] text-[#9A9A96]">Line discount</label>
                        <Input
                          type="number"
                          min="0"
                          value={item.discountMajor}
                          onChange={(e) =>
                            setItems((prev) =>
                              prev.map((row, i) =>
                                i === idx
                                  ? { ...row, discountMajor: Number(e.target.value) }
                                  : row
                              )
                            )
                          }
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  setItems((prev) => [
                    ...prev,
                    {
                      description: "",
                      hsnSac: "998314",
                      quantity: 1,
                      unitRateMajor: 0,
                      taxRateBps: taxMode === "NONE" ? 0 : 1800,
                      discountMajor: 0,
                    },
                  ])
                }
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add line item</span>
              </Button>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="space-y-1">
                  <label className="block text-[12px] font-medium text-[#252525]">Tax mode</label>
                  <Select
                    value={taxMode}
                    onChange={(e) => setTaxMode(e.target.value as (typeof TAX_MODES)[number])}
                  >
                    <option value="CGST_SGST">CGST + SGST (Intra-state)</option>
                    <option value="IGST">IGST (Inter-state)</option>
                    <option value="NONE">No Tax / Export</option>
                  </Select>
                </div>
                <div className="space-y-1">
                  <label className="block text-[12px] font-medium text-[#252525]">
                    Invoice discount ({currency})
                  </label>
                  <Input
                    type="number"
                    min="0"
                    value={invoiceDiscountMajor}
                    onChange={(e) => setInvoiceDiscountMajor(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[12px] font-medium text-[#252525]">TDS deduction</label>
                  <Select value={tdsBps} onChange={(e) => setTdsBps(e.target.value)}>
                    <option value="0">None (0%)</option>
                    <option value="200">2% (Sec 194C)</option>
                    <option value="1000">10% (Sec 194J)</option>
                  </Select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">Notes</label>
                <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>

              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">
                  Terms &amp; bank/late-fee instructions
                </label>
                <Textarea value={terms} onChange={(e) => setTerms(e.target.value)} />
              </div>

              {isSentRevision ? (
                <div className="space-y-1">
                  <label className="block text-[12px] font-medium text-[#252525]">
                    Revision reason (recorded in version history)
                  </label>
                  <Input
                    value={revisionReason}
                    onChange={(e) => setRevisionReason(e.target.value)}
                    placeholder="Updated scope item or GST details"
                  />
                </div>
              ) : null}
            </div>
          ) : null}

          {step === 4 ? (
            <div className="space-y-4">
              <div className="rounded-[10px] border border-[#EDEDEA] bg-[#F5F5F3]/70 p-3 space-y-2 text-[13px]">
                <div className="flex items-center justify-between">
                  <span className="text-[#6B6B68]">Recipient</span>
                  <span className="font-medium text-[#252525]">
                    {selectedClient?.label || "—"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#6B6B68]">Line items</span>
                  <span className="font-medium text-[#252525]">{items.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#6B6B68]">Grand Total</span>
                  <span className="font-semibold text-[#252525] tabular-nums">
                    {formatMoney(computed.totalMinor, currency)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="secondary"
                  size="md"
                  disabled={busy}
                  onClick={() => handleSave("DRAFT")}
                >
                  {isSentRevision ? "Save revision" : "Save as draft"}
                </Button>
                {!isSentRevision ? (
                  <>
                    <Button
                      variant="secondary"
                      size="md"
                      disabled={busy}
                      onClick={() => handleSave("MARK_SENT")}
                    >
                      Save &amp; mark sent
                    </Button>
                    <Button
                      variant="primary"
                      size="md"
                      disabled={busy}
                      onClick={() => handleSave("EMAIL")}
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>Save &amp; email PDF</span>
                    </Button>
                  </>
                ) : null}
              </div>
            </div>
          ) : null}

          {error ? (
            <div className="rounded-[8px] bg-[#FAE7EA] px-3 py-2 text-[12px] text-[#7D2F3D]">
              {error}
            </div>
          ) : null}

          <div className="flex items-center justify-between pt-3 border-t border-[#EDEDEA]">
            <Button
              variant="secondary"
              size="md"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
            >
              Previous
            </Button>
            {step < 4 ? (
              <Button variant="primary" size="md" onClick={() => setStep((s) => s + 1)}>
                Next step
              </Button>
            ) : (
              <Button
                variant="primary"
                size="md"
                disabled={busy}
                onClick={() => handleSave("DRAFT")}
              >
                {busy ? "Saving..." : isSentRevision ? "Save revision" : "Save draft"}
              </Button>
            )}
          </div>
        </Card>

        {/* Right: Live PDF-style preview */}
        <div className="rounded-[12px] border border-[#EDEDEA] bg-white p-5 space-y-4 sticky top-4">
          <div className="flex items-start justify-between border-b border-[#EDEDEA] pb-3">
            <div>
              <p className="text-[14px] font-semibold text-[#252525]">{business.businessName}</p>
              <p className="text-[11px] text-[#6B6B68]">{business.ownerName}</p>
              {business.gstin ? (
                <p className="text-[11px] text-[#9A9A96]">GSTIN {business.gstin}</p>
              ) : null}
            </div>
            <div className="text-right">
              <StatusChip tone="neutral">{kind}</StatusChip>
              <p className="text-[12px] font-semibold text-[#252525] mt-1">
                {initial?.number ?? "AUTO-NUMBER"}
              </p>
              <p className="text-[11px] text-[#9A9A96]">Due {dueDate}</p>
            </div>
          </div>

          <div className="text-[12px]">
            <p className="text-[10px] uppercase tracking-[0.04em] text-[#9A9A96]">Bill to</p>
            <p className="font-medium text-[#252525]">{selectedClient?.label || "Select client"}</p>
            {selectedClient?.gstin ? (
              <p className="text-[11px] text-[#6B6B68]">GSTIN {selectedClient.gstin}</p>
            ) : null}
          </div>

          <div className="border-t border-b border-[#EDEDEA] py-2 space-y-1.5 text-[12px]">
            {items.map((it, idx) => (
              <div key={idx} className="flex items-start justify-between gap-2">
                <span className="text-[#252525] truncate">
                  {it.description || "Untitled line item"} × {it.quantity}
                </span>
                <span className="tabular-nums font-medium shrink-0">
                  {formatMoney(computed.lineTotalsMinor[idx] ?? 0, currency)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-1 text-[12px]">
            <div className="flex justify-between text-[#6B6B68]">
              <span>Subtotal</span>
              <span className="tabular-nums">
                {formatMoney(computed.subtotalMinor, currency)}
              </span>
            </div>
            {computed.discountMinor > 0 ? (
              <div className="flex justify-between text-[#6B6B68]">
                <span>Discount</span>
                <span className="tabular-nums">
                  -{formatMoney(computed.discountMinor, currency)}
                </span>
              </div>
            ) : null}
            {computed.taxMinor > 0 ? (
              <div className="flex justify-between text-[#6B6B68]">
                <span>{taxMode === "CGST_SGST" ? "CGST + SGST" : "IGST"}</span>
                <span className="tabular-nums">{formatMoney(computed.taxMinor, currency)}</span>
              </div>
            ) : null}
            {computed.tdsMinor > 0 ? (
              <div className="flex justify-between text-[#6B6B68]">
                <span>TDS</span>
                <span className="tabular-nums">-{formatMoney(computed.tdsMinor, currency)}</span>
              </div>
            ) : null}
            <div className="flex justify-between pt-2 border-t border-[#252525] text-[14px] font-semibold text-[#252525]">
              <span>Total</span>
              <span className="tabular-nums">{formatMoney(computed.totalMinor, currency)}</span>
            </div>
          </div>

          {business.upiId || business.bankName ? (
            <div className="pt-2 border-t border-[#EDEDEA] text-[11px] text-[#9A9A96] space-y-0.5">
              {business.bankName ? (
                <p>
                  {business.bankName} · A/C {business.accountNumber} · {business.ifscCode}
                </p>
              ) : null}
              {business.upiId ? <p>UPI: {business.upiId}</p> : null}
            </div>
          ) : null}

          {initial?.id ? (
            <a href={`/api/manage/invoices/${initial.id}/pdf`} className="block">
              <Button variant="secondary" size="sm" className="w-full">
                <Download className="h-3.5 w-3.5" />
                <span>Download PDF</span>
              </Button>
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}
