"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { format } from "date-fns";
import {
  AlertCircle,
  ArrowRightLeft,
  Check,
  Clock,
  Copy,
  Download,
  FileText,
  IndianRupee,
  Plus,
  Search,
} from "@/components/manage/ui/Icons";
import { formatMoney } from "@/lib/manage/money";
import { useManageShell } from "@/components/manage/shell/ManageShellContext";
import {
  Button,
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
  StatusChip,
  StatusDot,
  type StatusTone,
} from "@/components/manage/ui";
import { convertQuoteToInvoiceAction } from "@/app/manage/invoices/actions";

export interface InvoiceListRow {
  id: string;
  number: string;
  kind: "INVOICE" | "QUOTE";
  status: string;
  clientName: string;
  projectName: string | null;
  issueDate: string;
  dueDate: string;
  currency: string;
  totalMinor: number;
  paidMinor: number;
  balanceMinor: number;
  publicToken: string;
  viewCount: number;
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

type DocFilter = "ALL" | "OPEN" | "OVERDUE" | "PAID" | "DRAFT" | "QUOTE" | "VOID";

export function InvoicesList({ invoices }: { invoices: InvoiceListRow[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { href } = useManageShell();

  const initialFilter = (searchParams.get("status")?.toUpperCase() || "ALL") as DocFilter;
  const [search, setSearch] = React.useState("");
  const [filter, setFilter] = React.useState<DocFilter>(initialFilter);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const nonVoid = invoices.filter((i) => i.kind === "INVOICE" && i.status !== "VOID");
  const billedMinor = nonVoid.reduce((s, i) => s + i.totalMinor, 0);
  const collectedMinor = nonVoid.reduce((s, i) => s + i.paidMinor, 0);
  const outstandingMinor = nonVoid.reduce((s, i) => s + i.balanceMinor, 0);
  const overdueInvoices = nonVoid.filter((i) => i.status === "OVERDUE");
  const overdueMinor = overdueInvoices.reduce((s, i) => s + i.balanceMinor, 0);
  const openCount = nonVoid.filter((i) =>
    ["SENT", "VIEWED", "PARTIALLY_PAID", "OVERDUE"].includes(i.status)
  ).length;
  const paidCount = nonVoid.filter((i) => i.status === "PAID").length;
  const draftCount = invoices.filter((i) => i.status === "DRAFT").length;
  const quoteCount = invoices.filter((i) => i.kind === "QUOTE").length;
  const voidCount = invoices.filter((i) => i.status === "VOID").length;

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (filter === "OPEN" && !["SENT", "VIEWED", "PARTIALLY_PAID", "OVERDUE"].includes(inv.status)) {
        return false;
      } else if (filter === "QUOTE" && inv.kind !== "QUOTE") {
        return false;
      } else if (
        filter !== "ALL" &&
        filter !== "OPEN" &&
        filter !== "QUOTE" &&
        inv.status !== filter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        inv.number.toLowerCase().includes(q) ||
        inv.clientName.toLowerCase().includes(q) ||
        (inv.projectName?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [invoices, search, filter]);

  async function copyPublicLink(inv: InvoiceListRow) {
    const url = `${window.location.origin}/invoice/${inv.publicToken}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(inv.id);
    window.setTimeout(() => setCopiedId(null), 1800);
  }

  return (
    <div className="space-y-5 w-full">
      <SectionHeader
        title="Invoices & Quotes"
        subtitle="GST-ready invoicing, immutable sent revisions, PDF export, and client view tracking."
        info="Create proposals or GST tax invoices with live PDF generation and public share links."
        icon={<FileText className="h-3.5 w-3.5" />}
        actions={
          <Link href={href("/manage/invoices/new")}>
            <Button variant="primary" size="md">
              <Plus className="h-3.5 w-3.5" />
              <span>Create invoice</span>
            </Button>
          </Link>
        }
      />

      {/* Overview 4/5 KpiTile grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <KpiTile
          label="Total billed"
          value={formatMoney(billedMinor, "INR", { compact: true })}
          delta={`${nonVoid.length} docs`}
          deltaTone="neutral"
          accent="neutral"
          metaLeft="Issued invoices"
          metaRight={`${quoteCount} quotes`}
          icon={<FileText className="h-4 w-4" />}
        />
        <KpiTile
          label="Collected"
          value={formatMoney(collectedMinor, "INR", { compact: true })}
          delta={`${paidCount} paid`}
          deltaTone="mint"
          accent="emerald"
          metaLeft="Collection rate"
          metaRight={
            billedMinor > 0 ? `${Math.round((collectedMinor / billedMinor) * 100)}%` : "0%"
          }
          icon={<IndianRupee className="h-4 w-4" />}
        />
        <KpiTile
          label="Outstanding"
          value={formatMoney(outstandingMinor, "INR", { compact: true })}
          delta={`${openCount} open`}
          deltaTone="sky"
          accent="sky"
          metaLeft="Receivable"
          metaRight="Awaiting payment"
          icon={<Clock className="h-4 w-4" />}
        />
        <KpiTile
          label="Overdue"
          value={formatMoney(overdueMinor, "INR", { compact: true })}
          delta={overdueInvoices.length > 0 ? `${overdueInvoices.length} overdue` : "Clear"}
          deltaTone={overdueInvoices.length > 0 ? "rose" : "mint"}
          accent={overdueInvoices.length > 0 ? "rose" : "emerald"}
          metaLeft="Past due date"
          metaRight={overdueInvoices.length > 0 ? "Follow up" : "On track"}
          icon={<AlertCircle className="h-4 w-4" />}
        />
      </div>

      <SectionRaiser />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          value={filter}
          onChange={setFilter}
          options={[
            { id: "ALL", label: "All", count: invoices.length },
            { id: "OPEN", label: "Open", count: openCount },
            { id: "OVERDUE", label: "Overdue", count: overdueInvoices.length },
            { id: "PAID", label: "Paid", count: paidCount },
            { id: "DRAFT", label: "Drafts", count: draftCount },
            { id: "QUOTE", label: "Quotes", count: quoteCount },
            ...(voidCount > 0 ? [{ id: "VOID" as const, label: "Void", count: voidCount }] : []),
          ]}
        />

        <div className="relative flex-1 min-w-[200px] max-w-[300px]">
          <Search className="h-3.5 w-3.5 text-[#9A9A96] absolute left-2.5 top-1/2 -translate-y-1/2" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search invoice #, client, project..."
            className="pl-7"
          />
        </div>
      </div>

      {invoices.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-4 w-4" />}
          title="No invoices yet"
          description="Build your first GST-ready invoice or proposal with live PDF preview."
          action={
            <Link href={href("/manage/invoices/new")}>
              <Button variant="primary" size="md">
                <Plus className="h-3.5 w-3.5" />
                <span>Create invoice</span>
              </Button>
            </Link>
          }
        />
      ) : (
        <EnterpriseTable>
          <RecessedCardHeader>
            <span className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[#1D1D1F]">
              <StatusDot tone={overdueInvoices.length > 0 ? "rose" : "mint"} />
              <span>Billing Ledger</span>
              <span className="text-[11px] text-[#86868B] tabular-nums">({filtered.length})</span>
            </span>
            <span className="text-[11px] text-[#86868B]">Click an invoice # to inspect</span>
          </RecessedCardHeader>

          {filtered.length === 0 ? (
            <EnterpriseTableEmpty title="No matching documents" />
          ) : (
            <>
              <EnterpriseTableHead>
                <span className="col-span-2">Number</span>
                <span className="col-span-3">Client &amp; Project</span>
                <span className="col-span-2">Status</span>
                <span className="col-span-1">Due</span>
                <span className="col-span-1 text-right">Total</span>
                <span className="col-span-1 text-right">Balance</span>
                <span className="col-span-2 text-right">Actions</span>
              </EnterpriseTableHead>

              <EnterpriseTableBody>
                {filtered.map((inv) => {
                  const tone = STATUS_TONE[inv.status] ?? "neutral";
                  return (
                    <EnterpriseTableRow key={inv.id}>
                      <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-2">
                        <div className="md:col-span-2 flex items-center gap-1.5 min-w-0">
                          <StatusDot tone={tone} />
                          <Link
                            href={href(`/manage/invoices/${inv.id}`)}
                            className="font-medium text-[13px] text-[#1D1D1F] hover:underline truncate"
                          >
                            {inv.number}
                          </Link>
                          {inv.kind === "QUOTE" ? (
                            <span className="text-[9.5px] font-semibold uppercase tracking-[0.04em] text-[#86868B]">
                              Quote
                            </span>
                          ) : null}
                        </div>

                        <div className="md:col-span-3 min-w-0">
                          <p className="text-[13px] text-[#1D1D1F] truncate">{inv.clientName}</p>
                          {inv.projectName ? (
                            <p className="text-[11px] text-[#86868B] truncate">{inv.projectName}</p>
                          ) : null}
                        </div>

                        <div className="md:col-span-2 flex items-center gap-1.5 flex-wrap">
                          <StatusChip tone={tone}>{inv.status.replaceAll("_", " ")}</StatusChip>
                          {inv.viewCount > 0 ? (
                            <span className="text-[10px] text-[#86868B] tabular-nums">
                              {inv.viewCount}× viewed
                            </span>
                          ) : null}
                        </div>

                        <span className="md:col-span-1 text-[11.5px] text-[#6E6E73] tabular-nums">
                          {format(new Date(inv.dueDate), "dd MMM")}
                        </span>

                        <span className="md:col-span-1 md:text-right text-[12px] text-[#6E6E73] tabular-nums">
                          {formatMoney(inv.totalMinor, inv.currency, { compact: true })}
                        </span>

                        <span className="md:col-span-1 md:text-right text-[12.5px] font-semibold text-[#1D1D1F] tabular-nums">
                          {formatMoney(inv.balanceMinor, inv.currency, { compact: true })}
                        </span>

                        <div className="md:col-span-2 flex items-center justify-end gap-1">
                          {inv.kind === "QUOTE" && inv.status !== "PAID" ? (
                            <Button
                              variant="subtle"
                              size="sm"
                              onClick={async () => {
                                const res = await convertQuoteToInvoiceAction(inv.id);
                                if (res.ok && res.data) {
                                  router.push(href(`/manage/invoices/${res.data.id}`));
                                }
                              }}
                            >
                              <ArrowRightLeft className="h-3 w-3" />
                              <span>Convert</span>
                            </Button>
                          ) : null}
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Copy public invoice link"
                            onClick={() => void copyPublicLink(inv)}
                          >
                            {copiedId === inv.id ? (
                              <Check className="h-3.5 w-3.5 text-[#16A34A]" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </Button>
                          <a href={`/api/manage/invoices/${inv.id}/pdf`} title="Download PDF">
                            <Button variant="ghost" size="icon">
                              <Download className="h-3.5 w-3.5" />
                            </Button>
                          </a>
                        </div>
                      </div>
                    </EnterpriseTableRow>
                  );
                })}
              </EnterpriseTableBody>
            </>
          )}
        </EnterpriseTable>
      )}
    </div>
  );
}
