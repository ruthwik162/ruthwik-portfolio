"use client";

import * as React from "react";
import Link from "next/link";
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { ArrowUpRight } from "@/components/manage/ui/Icons";
import { cn } from "@/lib/manage/cn";
import {
  Card,
  EnterpriseTable,
  EnterpriseTableBody,
  EnterpriseTableHead,
  EnterpriseTableRow,
  InfoHint,
  SegmentedControl,
} from "@/components/manage/ui";

export interface MonthlyConsolePoint {
  month: string;
  revenue: number;
  expenses: number;
  net: number;
}

export interface AgeingBucketRow {
  label: string;
  count: number;
  amountMinor: number;
  formattedAmount: string;
}

interface FinancialConsoleCardProps {
  data: MonthlyConsolePoint[];
  ageingBuckets: AgeingBucketRow[];
  totalReceivableFormatted: string;
  reportsHref: string;
  paymentsHref: string;
  className?: string;
}

type ConsoleTab = "rev_exp" | "cashflow" | "ageing";

export function FinancialConsoleCard({
  data,
  ageingBuckets,
  totalReceivableFormatted,
  reportsHref,
  paymentsHref,
  className,
}: FinancialConsoleCardProps) {
  const [tab, setTab] = React.useState<ConsoleTab>("rev_exp");
  const [range, setRange] = React.useState<"3m" | "6m">("6m");

  const slicedData = range === "3m" ? data.slice(-3) : data;

  const totalRev = slicedData.reduce((s, d) => s + d.revenue, 0);
  const totalExp = slicedData.reduce((s, d) => s + d.expenses, 0);
  const netProfit = totalRev - totalExp;
  const marginPct = totalRev > 0 ? Math.round((netProfit / totalRev) * 100) : 0;

  const maxAgeingMinor = Math.max(...ageingBuckets.map((b) => b.amountMinor), 1);

  return (
    <Card className={cn("flex flex-col justify-between space-y-4", className)}>
      {/* Header + New Underline Tab Switcher & Compact Pill Range Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <InfoHint text="Switch between Revenue & Spend, monthly Net Cashflow, and unpaid invoice Ageing buckets." />
          <SegmentedControl
            value={tab}
            onChange={setTab}
            options={[
              { id: "rev_exp", label: "Revenue & Spend" },
              { id: "cashflow", label: "Net Cashflow" },
              { id: "ageing", label: "Ageing" },
            ]}
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {tab !== "ageing" ? (
            <SegmentedControl
              variant="pill"
              size="xs"
              value={range}
              onChange={setRange}
              options={[
                { id: "3m", label: "3M" },
                { id: "6m", label: "6M" },
              ]}
            />
          ) : null}

          <Link
            href={tab === "ageing" ? paymentsHref : reportsHref}
            className="inline-flex items-center gap-1 rounded-[7px] bg-[#F2F2F5] px-2 py-1 text-[11px] font-medium text-[#1D1D1F] hover:bg-[#E7E7EC] transition-colors"
          >
            <span>{tab === "ageing" ? "Open ledger" : "Full reports"}</span>
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      </div>

      {/* Inline Executive Summary Strip */}
      {tab !== "ageing" ? (
        <div className="grid grid-cols-3 divide-x divide-black/[0.06] rounded-[14px] border border-black/[0.06] bg-[#F9F9FB] px-3.5 py-2.5">
          <div className="pr-3">
            <p className="text-[10px] font-medium uppercase tracking-[0.04em] text-[#86868B]">
              Collected ({range.toUpperCase()})
            </p>
            <p className="text-[14px] font-semibold text-[#1D1D1F] tabular-nums mt-0.5">
              ₹{totalRev.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="px-3">
            <p className="text-[10px] font-medium uppercase tracking-[0.04em] text-[#86868B]">
              Expenses ({range.toUpperCase()})
            </p>
            <p className="text-[14px] font-semibold text-[#6E6E73] tabular-nums mt-0.5">
              ₹{totalExp.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="pl-3 flex items-center justify-between gap-2">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.04em] text-[#86868B]">
                Net Margin
              </p>
              <p className="text-[14px] font-semibold text-[#1D1D1F] tabular-nums mt-0.5">
                {marginPct}%
              </p>
            </div>
            {tab === "rev_exp" ? (
              <div className="hidden sm:flex flex-col items-end gap-0.5 text-[10.5px] text-[#6E6E73]">
                <span className="inline-flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1D1D1F]" /> Rev
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D1D1D6]" /> Exp
                </span>
              </div>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between rounded-[14px] border border-black/[0.06] bg-[#F9F9FB] px-4 py-2.5">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.04em] text-[#86868B]">
              Total Open Receivables
            </p>
            <p className="text-[15px] font-semibold text-[#1D1D1F] tabular-nums mt-0.5">
              {totalReceivableFormatted}
            </p>
          </div>
          <span className="text-[11px] text-[#6E6E73]">Across unpaid sent &amp; overdue invoices</span>
        </div>
      )}

      {/* Visualization Area */}
      {tab === "rev_exp" ? (
        <div className="h-[225px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={slicedData} margin={{ top: 8, right: 6, left: -14, bottom: 0 }} barGap={6}>
              <CartesianGrid stroke="#F0F0EC" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 11.5, fill: "#6B6B68" }}
                axisLine={{ stroke: "#EBEBE8" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#9A9A96" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(v))}
              />
              <Tooltip
                cursor={{ fill: "rgba(245, 245, 243, 0.7)" }}
                contentStyle={{
                  backgroundColor: "#FFFFFF",
                  borderColor: "#EBEBE8",
                  borderRadius: "12px",
                  fontSize: "12px",
                  boxShadow: "0 10px 28px -6px rgba(37, 37, 37, 0.1)",
                }}
                formatter={(value: unknown, name: unknown) => [
                  `₹${Number(value ?? 0).toLocaleString("en-IN")}`,
                  String(name ?? "") === "revenue" ? "Revenue" : "Expenses",
                ]}
              />
              <Bar dataKey="revenue" fill="#252525" radius={[6, 6, 0, 0]} maxBarSize={22} />
              <Bar dataKey="expenses" fill="#DEDED8" radius={[6, 6, 0, 0]} maxBarSize={22} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : null}

      {tab === "cashflow" ? (
        <div className="h-[225px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={slicedData} margin={{ top: 8, right: 6, left: -14, bottom: 0 }}>
              <defs>
                <linearGradient id="manageNetFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#252525" stopOpacity={0.14} />
                  <stop offset="95%" stopColor="#252525" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#F0F0EC" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 11.5, fill: "#6B6B68" }}
                axisLine={{ stroke: "#EBEBE8" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#9A9A96" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => (Math.abs(v) >= 1000 ? `${Math.round(v / 1000)}k` : String(v))}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#FFFFFF",
                  borderColor: "#EBEBE8",
                  borderRadius: "12px",
                  fontSize: "12px",
                  boxShadow: "0 10px 28px -6px rgba(37, 37, 37, 0.1)",
                }}
                formatter={(value: unknown) => [
                  `₹${Number(value ?? 0).toLocaleString("en-IN")}`,
                  "Net Cashflow",
                ]}
              />
              <Area
                type="monotone"
                dataKey="net"
                stroke="#252525"
                strokeWidth={2}
                fill="url(#manageNetFill)"
                activeDot={{ r: 4, fill: "#252525", stroke: "#FFFFFF", strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      ) : null}

      {tab === "ageing" ? (
        <EnterpriseTable nested>
          <EnterpriseTableHead hideOnMobile={false} className="bg-[#F9F9FB] px-3.5 py-2">
            <span className="col-span-3">Bucket</span>
            <span className="col-span-5">Distribution</span>
            <span className="col-span-2 text-right">Invoices</span>
            <span className="col-span-2 text-right">Balance</span>
          </EnterpriseTableHead>
          <EnterpriseTableBody>
            {ageingBuckets.map((bucket) => {
              const widthPct =
                bucket.amountMinor > 0
                  ? Math.max(6, Math.round((bucket.amountMinor / maxAgeingMinor) * 100))
                  : 0;
              return (
                <EnterpriseTableRow
                  key={bucket.label}
                  padding="compact"
                  className="grid grid-cols-12 items-center gap-2 text-[12px]"
                >
                  <span className="col-span-3 font-medium text-[#1D1D1F] truncate">
                    {bucket.label}
                  </span>
                  <div className="col-span-5">
                    <div className="h-1.5 rounded-full bg-[#F2F2F5] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#1D1D1F] transition-all duration-300"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                  <span className="col-span-2 text-right text-[11.5px] text-[#86868B] tabular-nums">
                    {bucket.count}
                  </span>
                  <span className="col-span-2 text-right font-semibold text-[#1D1D1F] tabular-nums">
                    {bucket.formattedAmount}
                  </span>
                </EnterpriseTableRow>
              );
            })}
          </EnterpriseTableBody>
        </EnterpriseTable>
      ) : null}
    </Card>
  );
}
