"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

const MONTHLY_REVENUE = [
  { month: "Jul", revenue: 185000 },
  { month: "Aug", revenue: 240000 },
  { month: "Sep", revenue: 310000 },
  { month: "Oct", revenue: 295000 },
  { month: "Nov", revenue: 375000 },
  { month: "Dec", revenue: 420000 },
];

const ADMISSION_TREND = [
  { month: "Jul", enquiries: 68, admitted: 18 },
  { month: "Aug", enquiries: 92, admitted: 26 },
  { month: "Sep", enquiries: 120, admitted: 38 },
  { month: "Oct", enquiries: 105, admitted: 31 },
  { month: "Nov", enquiries: 138, admitted: 44 },
  { month: "Dec", enquiries: 152, admitted: 49 },
];

export function DashboardCharts() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-[#0F172A]">
              Monthly Revenue (INR)
            </h3>
            <p className="text-xs text-slate-500">Last 6 months overview</p>
          </div>
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
            Demo Data
          </span>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={MONTHLY_REVENUE}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#64748B" }} />
              <YAxis
                tickFormatter={(v) => `₹${v / 1000}k`}
                tick={{ fontSize: 12, fill: "#64748B" }}
              />
              <Tooltip
                formatter={(value) => [
                  typeof value === "number"
                    ? `₹${value.toLocaleString("en-IN")}`
                    : String(value ?? ""),
                  "Revenue",
                ]}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#2563EB"
                strokeWidth={2}
                fill="#DBEAFE"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-[#0F172A]">
              Admission Funnel
            </h3>
            <p className="text-xs text-slate-500">Enquiries vs Admitted</p>
          </div>
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
            Demo Data
          </span>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={ADMISSION_TREND}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#64748B" }} />
              <YAxis tick={{ fontSize: 12, fill: "#64748B" }} />
              <Tooltip />
              <Bar dataKey="enquiries" name="Enquiries" fill="#CBD5E1" radius={[4, 4, 0, 0]} />
              <Bar dataKey="admitted" name="Admitted" fill="#1E3A8A" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
