"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export interface MonthlyRevExpPoint {
  month: string;
  revenue: number;
  expenses: number;
}

export function RevenueExpensesChart({ data }: { data: MonthlyRevExpPoint[] }) {
  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 6, left: -14, bottom: 0 }} barGap={6}>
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
          <Bar dataKey="expenses" fill="#E3E3DE" radius={[6, 6, 0, 0]} maxBarSize={22} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
