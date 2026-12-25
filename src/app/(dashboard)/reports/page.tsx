"use client";

import { useEffect, useState, useCallback } from "react";
import { Download, Loader2, RefreshCw } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { formatINR } from "@/lib/utils";
import { downloadCsv } from "@/lib/exportCsv";

interface ReportData {
  summary: {
    totalLeads: number;
    admittedLeads: number;
    conversionRate: number;
    totalStudents: number;
    totalEmployees: number;
    totalCollected: number;
    totalBilled: number;
    receiptCount: number;
  };
  leadsBySource: { name: string; count: number }[];
  leadsByStatus: { name: string; count: number }[];
  payrollStats: { status: string; totalNetPay: number; count: number }[];
  attendanceStats: { status: string; count: number }[];
}

export default function ReportsPage() {
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    const res = await fetch(`/api/reports?${params.toString()}`);
    const json = await res.json();
    if (res.ok) setData(json.data);
    setLoading(false);
  }, [from, to]);

  useEffect(() => {
    load();
  }, [load]);

  function handleExportSummaryCsv() {
    if (!data) return;
    downloadCsv(
      `fclms-report-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Metric", "Value"],
      [
        ["Total Leads", data.summary.totalLeads],
        ["Admitted Leads", data.summary.admittedLeads],
        ["Conversion Rate (%)", data.summary.conversionRate],
        ["Total Students", data.summary.totalStudents],
        ["Active Employees", data.summary.totalEmployees],
        ["Total Fee Collected (INR)", data.summary.totalCollected],
        ["Total Fee Billed (INR)", data.summary.totalBilled],
        ["Payment Receipts", data.summary.receiptCount],
        ...data.leadsBySource.map((s) => [`Source: ${s.name}`, s.count]),
      ]
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#0F172A]">Reports & Analytics</h1>
          <p className="text-sm text-slate-500">
            Live business intelligence across admissions, students, HR, and finance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm bg-white"
          />
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm bg-white"
          />
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
          <button
            type="button"
            onClick={handleExportSummaryCsv}
            disabled={!data}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-3.5 py-1.5 text-sm font-medium disabled:opacity-50"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
        </div>
      </div>

      {loading || !data ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 flex justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Generating report...
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Total Leads</p>
              <p className="text-2xl font-semibold text-[#0F172A] mt-1">
                {data.summary.totalLeads}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Conversion Rate</p>
              <p className="text-2xl font-semibold text-[#1E3A8A] mt-1">
                {data.summary.conversionRate}%
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Fees Collected (Manual)</p>
              <p className="text-2xl font-semibold text-emerald-700 mt-1">
                {formatINR(data.summary.totalCollected)}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Active Employees</p>
              <p className="text-2xl font-semibold text-[#0F172A] mt-1">
                {data.summary.totalEmployees}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-[#0F172A] mb-4">
                Leads by Source
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.leadsBySource}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748B" }} />
                    <YAxis tick={{ fontSize: 12, fill: "#64748B" }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#2563EB" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-[#0F172A] mb-4">
                Leads by Status
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.leadsByStatus}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748B" }} />
                    <YAxis tick={{ fontSize: 12, fill: "#64748B" }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#1E3A8A" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
