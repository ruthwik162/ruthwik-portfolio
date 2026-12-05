"use client";

import * as React from "react";
import { BarChart3, Download } from "@/components/manage/ui/Icons";
import { formatMoney } from "@/lib/manage/money";
import {
  Button,
  Card,
  EnterpriseTable,
  EnterpriseTableBody,
  EnterpriseTableEmpty,
  EnterpriseTableHead,
  EnterpriseTableRow,
  InfoHint,
  MetricStrip,
  MetricStripItem,
  RecessedCard,
  RecessedCardHeader,
  SectionHeader,
  SectionRaiser,
  SegmentedControl,
  StatusChip,
  StatusDot,
} from "@/components/manage/ui";
import {
  RevenueExpensesChart,
  type MonthlyRevExpPoint,
} from "@/components/manage/dashboard/RevenueExpensesChart";

export interface ReportsDataPayload {
  monthlyChart: MonthlyRevExpPoint[];
  revenueByClient: Array<{ clientName: string; paidMinor: number; billedMinor: number }>;
  profitability: Array<{
    id: string;
    name: string;
    clientName: string;
    budgetMinor: number;
    invoicedMinor: number;
    paidMinor: number;
    expensesMinor: number;
  }>;
  ageingBuckets: Array<{ label: string; count: number; totalMinor: number }>;
  timeByProject: Array<{
    name: string;
    billableMinutes: number;
    nonBillableMinutes: number;
  }>;
  taxSummary: {
    taxableMinor: number;
    cgstMinor: number;
    sgstMinor: number;
    igstMinor: number;
    tdsMinor: number;
  };
  pipelineStages: Array<{ stage: string; count: number }>;
  winRatePct: number;
}

type ReportsTab = "all" | "profitability" | "revenue" | "tax_pipeline";

function CsvButton({ type }: { type: string }) {
  return (
    <a href={`/api/manage/reports/csv?type=${type}`}>
      <Button variant="secondary" size="sm">
        <Download className="h-3 w-3" />
        <span>CSV</span>
      </Button>
    </a>
  );
}

export function ReportsWorkspace({ data }: { data: ReportsDataPayload }) {
  const [tab, setTab] = React.useState<ReportsTab>("all");

  const totalRevenue6m = data.monthlyChart.reduce((s, d) => s + (d.revenue ?? 0), 0);
  const totalGstMinor =
    data.taxSummary.cgstMinor + data.taxSummary.sgstMinor + data.taxSummary.igstMinor;
  const totalReceivableMinor = data.ageingBuckets.reduce((s, b) => s + b.totalMinor, 0);

  return (
    <div className="space-y-5 w-full">
      <SectionHeader
        title="Reports"
        subtitle="Revenue, profitability, receivables ageing, time utilization, GST summary, and pipeline conversion."
        info="Audit monthly cashflow, GST liabilities, project unit economics, and export CSV ledgers."
        icon={<BarChart3 className="h-3.5 w-3.5" />}
        actions={
          <SegmentedControl
            value={tab}
            onChange={setTab}
            options={[
              { id: "all", label: "All Views" },
              { id: "revenue", label: "Cashflow & Tax" },
              { id: "profitability", label: "Profitability", count: data.profitability.length },
              { id: "tax_pipeline", label: "Clients & Ageing" },
            ]}
          />
        }
      />

      <MetricStrip columns={4}>
        <MetricStripItem
          label="Cash In (6m)"
          value={formatMoney(Math.round(totalRevenue6m * 100), "INR", { compact: true })}
          info="Total receipts recorded across the trailing six months."
        />
        <MetricStripItem
          label="Taxable Base"
          value={formatMoney(data.taxSummary.taxableMinor, "INR", { compact: true })}
          info="Cumulative pre-tax billing across non-void issued invoices."
        />
        <MetricStripItem
          label="Total GST Collected"
          value={formatMoney(totalGstMinor, "INR", { compact: true })}
          info="Combined CGST, SGST, and IGST collected across issued invoices."
        />
        <MetricStripItem
          label="Pipeline Win Rate"
          value={`${data.winRatePct}%`}
          info="Percentage of closed deals marked as Won."
          badge={<StatusChip tone="mint">{formatMoney(totalReceivableMinor, "INR", { compact: true })} open</StatusChip>}
        />
      </MetricStrip>

      <SectionRaiser />

      {tab === "all" || tab === "revenue" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <Card className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5">
                  <h2 className="text-[14.5px] font-semibold text-[#1D1D1F]">
                    Revenue vs Expenses (6 months)
                  </h2>
                  <InfoHint text="Monthly cash receipts compared against logged operating expenses." />
                </div>
                <p className="text-[12px] text-[#86868B]">Cash receipts vs logged expenses</p>
              </div>
              <CsvButton type="revenue" />
            </div>
            <RevenueExpensesChart data={data.monthlyChart} />
          </Card>

          <RecessedCard className="lg:col-span-5 flex flex-col justify-between">
            <RecessedCardHeader>
              <span className="inline-flex items-center gap-2 font-medium text-[#1D1D1F]">
                <StatusDot tone="sky" />
                <span>Tax Summary (GST &amp; TDS)</span>
              </span>
              <CsvButton type="tax" />
            </RecessedCardHeader>

            <div className="divide-y divide-black/[0.05] px-4 py-1 flex-1">
              {[
                { label: "Taxable base", val: data.taxSummary.taxableMinor },
                { label: "CGST collected", val: data.taxSummary.cgstMinor },
                { label: "SGST collected", val: data.taxSummary.sgstMinor },
                { label: "IGST collected", val: data.taxSummary.igstMinor },
                { label: "TDS deducted", val: data.taxSummary.tdsMinor },
              ].map((row) => (
                <div
                  key={row.label}
                  className="py-2.5 flex items-center justify-between text-[12.5px]"
                >
                  <span className="text-[#6E6E73]">{row.label}</span>
                  <span className="font-semibold tabular-nums text-[#1D1D1F]">
                    {formatMoney(row.val, "INR")}
                  </span>
                </div>
              ))}
            </div>
          </RecessedCard>
        </div>
      ) : null}

      {/* Project Profitability as Overview EnterpriseTable */}
      {tab === "all" || tab === "profitability" ? (
        <EnterpriseTable>
          <RecessedCardHeader>
            <span className="inline-flex items-center gap-2 font-medium text-[#1D1D1F]">
              <StatusDot tone="mint" />
              <span>Project Profitability</span>
              <span className="text-[11px] text-[#86868B] tabular-nums">
                ({data.profitability.length})
              </span>
            </span>
            <CsvButton type="profitability" />
          </RecessedCardHeader>

          {data.profitability.length === 0 ? (
            <EnterpriseTableEmpty title="No project profitability records yet" />
          ) : (
            <>
              <EnterpriseTableHead>
                <span className="col-span-3">Project</span>
                <span className="col-span-2">Client</span>
                <span className="col-span-1 text-right">Budget</span>
                <span className="col-span-2 text-right">Invoiced</span>
                <span className="col-span-1 text-right">Paid</span>
                <span className="col-span-1 text-right">Expenses</span>
                <span className="col-span-2 text-right">Net Collected</span>
              </EnterpriseTableHead>
              <EnterpriseTableBody>
                {data.profitability.map((row) => {
                  const netMinor = row.paidMinor - row.expensesMinor;
                  return (
                    <EnterpriseTableRow key={row.id}>
                      <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-2">
                        <span className="md:col-span-3 font-medium text-[13px] text-[#1D1D1F] truncate">
                          {row.name}
                        </span>
                        <span className="md:col-span-2 text-[12px] text-[#6E6E73] truncate">
                          {row.clientName}
                        </span>
                        <span className="md:col-span-1 md:text-right text-[12px] tabular-nums text-[#6E6E73]">
                          {formatMoney(row.budgetMinor, "INR", { compact: true })}
                        </span>
                        <span className="md:col-span-2 md:text-right text-[12px] tabular-nums text-[#6E6E73]">
                          {formatMoney(row.invoicedMinor, "INR")}
                        </span>
                        <span className="md:col-span-1 md:text-right text-[12px] tabular-nums text-[#1D1D1F]">
                          {formatMoney(row.paidMinor, "INR", { compact: true })}
                        </span>
                        <span className="md:col-span-1 md:text-right text-[12px] tabular-nums text-[#6E6E73]">
                          {formatMoney(row.expensesMinor, "INR", { compact: true })}
                        </span>
                        <span className="md:col-span-2 md:text-right text-[12.5px] tabular-nums font-semibold text-[#1D1D1F]">
                          {formatMoney(netMinor, "INR")}
                        </span>
                      </div>
                    </EnterpriseTableRow>
                  );
                })}
              </EnterpriseTableBody>
            </>
          )}
        </EnterpriseTable>
      ) : null}

      {tab === "all" || tab === "tax_pipeline" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Revenue by Client */}
          <RecessedCard>
            <RecessedCardHeader>
              <span className="inline-flex items-center gap-2 font-medium text-[#1D1D1F]">
                <StatusDot tone="mint" />
                <span>Revenue by Client</span>
              </span>
              <CsvButton type="revenue" />
            </RecessedCardHeader>
            {data.revenueByClient.length === 0 ? (
              <EnterpriseTableEmpty title="No client receipts yet" />
            ) : (
              <div className="divide-y divide-black/[0.05] px-4 py-1">
                {data.revenueByClient.map((c) => (
                  <div
                    key={c.clientName}
                    className="py-2.5 flex items-center justify-between gap-2 text-[12px]"
                  >
                    <span className="font-medium text-[#1D1D1F] truncate">{c.clientName}</span>
                    <span className="tabular-nums font-semibold shrink-0 text-[#1D1D1F]">
                      {formatMoney(c.paidMinor, "INR")}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </RecessedCard>

          {/* Receivables Ageing */}
          <RecessedCard>
            <RecessedCardHeader>
              <span className="inline-flex items-center gap-2 font-medium text-[#1D1D1F]">
                <StatusDot tone="rose" />
                <span>Receivables Ageing</span>
              </span>
              <CsvButton type="ageing" />
            </RecessedCardHeader>
            <div className="divide-y divide-black/[0.05] px-4 py-1">
              {data.ageingBuckets.map((b) => (
                <div
                  key={b.label}
                  className="py-2.5 flex items-center justify-between gap-2 text-[12px]"
                >
                  <span className="text-[#6E6E73]">
                    {b.label} ({b.count})
                  </span>
                  <span className="tabular-nums font-semibold text-[#1D1D1F]">
                    {formatMoney(b.totalMinor, "INR")}
                  </span>
                </div>
              ))}
            </div>
          </RecessedCard>

          {/* Time & Pipeline */}
          <RecessedCard>
            <RecessedCardHeader>
              <span className="inline-flex items-center gap-2 font-medium text-[#1D1D1F]">
                <StatusDot tone="lilac" />
                <span>Pipeline &amp; Time</span>
              </span>
              <div className="flex items-center gap-1">
                <CsvButton type="time" />
                <CsvButton type="pipeline" />
              </div>
            </RecessedCardHeader>

            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between rounded-[10px] border border-black/[0.05] bg-[#F9F9FB] px-3 py-2 text-[12px]">
                <span className="text-[#6E6E73]">Pipeline Win Rate</span>
                <StatusChip tone="mint">{data.winRatePct}% won</StatusChip>
              </div>

              <div className="space-y-1.5 text-[12px]">
                {data.pipelineStages.map((s) => (
                  <div key={s.stage} className="flex items-center justify-between">
                    <span className="text-[#6E6E73]">{s.stage.replaceAll("_", " ")}</span>
                    <span className="font-medium tabular-nums text-[#1D1D1F]">{s.count}</span>
                  </div>
                ))}
              </div>

              {data.timeByProject.length > 0 ? (
                <div className="pt-2.5 border-t border-black/[0.05] space-y-1.5 text-[12px]">
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[#86868B]">
                    Time by project
                  </p>
                  {data.timeByProject.map((tp) => (
                    <div key={tp.name} className="flex items-center justify-between">
                      <span className="truncate text-[#1D1D1F]">{tp.name}</span>
                      <span className="tabular-nums text-[#6E6E73]">
                        {((tp.billableMinutes + tp.nonBillableMinutes) / 60).toFixed(1)}h
                      </span>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </RecessedCard>
        </div>
      ) : null}
    </div>
  );
}
