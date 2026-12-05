"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Briefcase, ExternalLink, IndianRupee, Plus, Receipt, Trash2 } from "@/components/manage/ui/Icons";
import { formatMoney } from "@/lib/manage/money";
import {
  Button,
  Dialog,
  DialogContent,
  EmptyState,
  EnterpriseTable,
  EnterpriseTableBody,
  EnterpriseTableEmpty,
  EnterpriseTableHead,
  EnterpriseTableRow,
  Input,
  KpiTile,
  RecessedCardHeader,
  SectionHeader,
  SectionRaiser,
  SegmentedControl,
  Select,
  StatusChip,
  StatusDot,
} from "@/components/manage/ui";
import { createExpenseAction, deleteExpenseAction } from "@/app/manage/expenses/actions";

export interface ExpenseRow {
  id: string;
  date: string;
  category: string;
  vendor: string;
  description: string | null;
  amountMinor: number;
  taxMinor: number;
  currency: string;
  projectId: string | null;
  projectName: string | null;
  receiptUrl: string | null;
}

const CATEGORIES = [
  "Infrastructure",
  "Software",
  "Assets",
  "Subcontractor",
  "Travel",
  "Office",
  "Other",
] as const;

type CategoryTab = "ALL" | (typeof CATEGORIES)[number];

export function ExpensesWorkspace({
  expenses,
  projects,
  todayIso,
  thisMonthMinor,
}: {
  expenses: ExpenseRow[];
  projects: Array<{ id: string; name: string }>;
  todayIso: string;
  thisMonthMinor: number;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [categoryFilter, setCategoryFilter] = React.useState<CategoryTab>("ALL");

  const [date, setDate] = React.useState(todayIso);
  const [category, setCategory] = React.useState("Infrastructure");
  const [vendor, setVendor] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [amountMajor, setAmountMajor] = React.useState("");
  const [taxMajor, setTaxMajor] = React.useState("0");
  const [projectId, setProjectId] = React.useState("");
  const [receiptUrl, setReceiptUrl] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const filtered = expenses.filter(
    (e) => categoryFilter === "ALL" || e.category === categoryFilter
  );
  const totalMinor = expenses.reduce((s, e) => s + e.amountMinor, 0);
  const totalTaxMinor = expenses.reduce((s, e) => s + e.taxMinor, 0);
  const projectLinkedMinor = expenses
    .filter((e) => e.projectId !== null)
    .reduce((s, e) => s + e.amountMinor, 0);

  return (
    <div className="space-y-5 w-full">
      <SectionHeader
        title="Expenses"
        subtitle="Track studio overhead and project-linked costs feeding real profitability."
        info="Every project-linked expense deducts automatically from net project margin in Reports and Overview."
        icon={<Receipt className="h-3.5 w-3.5" />}
        actions={
          <Button variant="primary" size="md" onClick={() => setOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            <span>Log expense</span>
          </Button>
        }
      />

      {/* Overview 4/5 KpiTile grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <KpiTile
          label="This month"
          value={formatMoney(thisMonthMinor, "INR", { compact: true })}
          delta="Spend"
          deltaTone="peach"
          accent="amber"
          metaLeft="Monthly outflow"
          metaRight="Current month"
          icon={<Receipt className="h-4 w-4" />}
        />
        <KpiTile
          label="Total expenses"
          value={formatMoney(totalMinor, "INR", { compact: true })}
          delta={`${expenses.length} items`}
          deltaTone="neutral"
          accent="neutral"
          metaLeft="Tracked entries"
          metaRight="All categories"
          icon={<IndianRupee className="h-4 w-4" />}
        />
        <KpiTile
          label="Input GST / Tax"
          value={formatMoney(totalTaxMinor, "INR", { compact: true })}
          delta="Tax credit"
          deltaTone="sky"
          accent="sky"
          metaLeft="Claimable tax"
          metaRight="Logged GST"
          icon={<Receipt className="h-4 w-4" />}
        />
        <KpiTile
          label="Project-linked"
          value={formatMoney(projectLinkedMinor, "INR", { compact: true })}
          delta="Direct cost"
          deltaTone="lilac"
          accent="violet"
          metaLeft="Share of total"
          metaRight={
            totalMinor > 0 ? `${Math.round((projectLinkedMinor / totalMinor) * 100)}%` : "0%"
          }
          icon={<Briefcase className="h-4 w-4" />}
        />
      </div>

      <SectionRaiser />

      <div>
        <SegmentedControl
          value={categoryFilter}
          onChange={setCategoryFilter}
          options={[
            { id: "ALL", label: "All", count: expenses.length },
            ...CATEGORIES.map((c) => ({
              id: c,
              label: c,
              count: expenses.filter((e) => e.category === c).length,
            })),
          ]}
        />
      </div>

      {expenses.length === 0 ? (
        <EmptyState
          icon={<Receipt className="h-4 w-4" />}
          title="No expenses logged"
          description="Record infrastructure, software, or subcontractor costs to compute net project margin."
          action={
            <Button variant="primary" size="md" onClick={() => setOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              <span>Log expense</span>
            </Button>
          }
        />
      ) : (
        <EnterpriseTable>
          <RecessedCardHeader>
            <span className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[#1D1D1F]">
              <StatusDot tone="peach" />
              <span>Expense Ledger</span>
              <span className="text-[11px] text-[#86868B] tabular-nums">({filtered.length})</span>
            </span>
            <span className="text-[11px] text-[#86868B]">Latest logged first</span>
          </RecessedCardHeader>

          {filtered.length === 0 ? (
            <EnterpriseTableEmpty title="No expenses in this category" />
          ) : (
            <>
              <EnterpriseTableHead>
                <span className="col-span-2">Date</span>
                <span className="col-span-3">Vendor &amp; Description</span>
                <span className="col-span-2">Category</span>
                <span className="col-span-2">Allocation</span>
                <span className="col-span-1 text-right">Amount</span>
                <span className="col-span-1 text-right">Tax</span>
                <span className="col-span-1 text-right">Actions</span>
              </EnterpriseTableHead>
              <EnterpriseTableBody>
                {filtered.map((ex) => (
                  <EnterpriseTableRow key={ex.id}>
                    <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-2">
                      <span className="md:col-span-2 text-[12px] text-[#6E6E73] tabular-nums">
                        {format(new Date(ex.date), "dd MMM yyyy")}
                      </span>

                      <div className="md:col-span-3 min-w-0">
                        <p className="font-medium text-[13px] text-[#1D1D1F] truncate">
                          {ex.vendor}
                        </p>
                        {ex.description ? (
                          <p className="text-[11px] text-[#86868B] truncate">{ex.description}</p>
                        ) : null}
                      </div>

                      <div className="md:col-span-2">
                        <StatusChip tone="neutral">{ex.category}</StatusChip>
                      </div>

                      <span className="md:col-span-2 text-[12px] text-[#6E6E73] truncate">
                        {ex.projectName || "Studio overhead"}
                      </span>

                      <span className="md:col-span-1 md:text-right tabular-nums text-[12.5px] font-semibold text-[#1D1D1F]">
                        {formatMoney(ex.amountMinor, ex.currency, { compact: true })}
                      </span>

                      <span className="md:col-span-1 md:text-right tabular-nums text-[12px] text-[#6E6E73]">
                        {formatMoney(ex.taxMinor, ex.currency, { compact: true })}
                      </span>

                      <div className="md:col-span-1 flex items-center justify-end gap-1">
                        {ex.receiptUrl ? (
                          <a href={ex.receiptUrl} target="_blank" rel="noreferrer">
                            <Button variant="ghost" size="icon" title="Open receipt">
                              <ExternalLink className="h-3.5 w-3.5" />
                            </Button>
                          </a>
                        ) : null}
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Delete expense"
                          onClick={async () => {
                            await deleteExpenseAction(ex.id);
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
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent title="Log expense">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setError(null);
              setBusy(true);
              const res = await createExpenseAction({
                date,
                category,
                vendor,
                description,
                amountMajor: Number(amountMajor) || 0,
                taxMajor: Number(taxMajor) || 0,
                currency: "INR",
                projectId: projectId || undefined,
                receiptUrl,
              });
              setBusy(false);
              if (!res.ok) {
                setError(res.error);
                return;
              }
              setOpen(false);
              setVendor("");
              setDescription("");
              setAmountMajor("");
              setTaxMajor("0");
              setReceiptUrl("");
              router.refresh();
            }}
            className="space-y-3"
          >
            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">Date *</label>
                <Input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">Category</label>
                <Select value={category} onChange={(e) => setCategory(e.target.value)}>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">Vendor *</label>
                <Input
                  required
                  value={vendor}
                  onChange={(e) => setVendor(e.target.value)}
                  placeholder="Vercel / Neon / Type Foundry"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">
                  Project (optional)
                </label>
                <Select value={projectId} onChange={(e) => setProjectId(e.target.value)}>
                  <option value="">Studio overhead</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="block text-[12px] font-medium text-[#252525]">
                  Amount (INR) *
                </label>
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
                <label className="block text-[12px] font-medium text-[#252525]">Tax (INR)</label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={taxMajor}
                  onChange={(e) => setTaxMajor(e.target.value)}
                />
              </div>
            </div>

            <Input
              placeholder="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <Input
              type="url"
              placeholder="Receipt link (https://...)"
              value={receiptUrl}
              onChange={(e) => setReceiptUrl(e.target.value)}
            />

            {error ? (
              <div className="rounded-[8px] bg-[#FAE7EA] px-2.5 py-2 text-[12px] text-[#7D2F3D]">
                {error}
              </div>
            ) : null}

            <div className="flex justify-end gap-2 pt-2 border-t border-[#EDEDEA]">
              <Button variant="secondary" size="md" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="md" disabled={busy}>
                {busy ? "Saving..." : "Save expense"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
