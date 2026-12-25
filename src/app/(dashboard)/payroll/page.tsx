"use client";

import { useEffect, useState } from "react";
import { Plus, Loader2, X } from "lucide-react";
import { formatINR } from "@/lib/utils";

interface PayrollRow {
  _id: string;
  employeeName: string;
  employeeCode: string;
  month: number;
  year: number;
  baseSalary: number;
  allowances: number;
  deductions: number;
  netPay: number;
  status: string;
}

export default function PayrollPage() {
  const [records, setRecords] = useState<PayrollRow[]>([]);
  const [employees, setEmployees] = useState<{ _id: string; fullName: string; employeeId: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const now = new Date();
  const [form, setForm] = useState({
    employeeId: "",
    month: String(now.getMonth() + 1),
    year: String(now.getFullYear()),
    allowances: "0",
    deductions: "0",
    status: "Pending",
  });

  async function load() {
    setLoading(true);
    const [pRes, eRes] = await Promise.all([fetch("/api/payroll"), fetch("/api/employees")]);
    const pJson = await pRes.json();
    const eJson = await eRes.json();
    setRecords(pJson.data || []);
    setEmployees(eJson.data || []);
    if (eJson.data?.[0]?._id) {
      setForm((prev) => ({ ...prev, employeeId: prev.employeeId || eJson.data[0]._id }));
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/payroll", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        month: Number(form.month),
        year: Number(form.year),
        allowances: Number(form.allowances || 0),
        deductions: Number(form.deductions || 0),
      }),
    });
    if (res.ok) {
      setShowModal(false);
      load();
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#0F172A]">Payroll</h1>
          <p className="text-sm text-slate-500">Monthly employee salaries, allowances, and deductions.</p>
        </div>
        <button onClick={() => setShowModal(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] text-white text-sm font-medium px-3.5 py-2">
          <Plus className="h-4 w-4" /> Generate Salary
        </button>
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 flex justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading payroll...
        </div>
      ) : records.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-sm text-slate-500">
          No salary records generated yet.
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Period</th>
                <th className="px-4 py-3">Base</th>
                <th className="px-4 py-3">Net Pay</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.map((r) => (
                <tr key={r._id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#0F172A]">{r.employeeName}</p>
                    <p className="text-xs text-slate-500">{r.employeeCode}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{r.month}/{r.year}</td>
                  <td className="px-4 py-3 text-slate-600">{formatINR(r.baseSalary)}</td>
                  <td className="px-4 py-3 font-semibold text-[#0F172A]">{formatINR(r.netPay)}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-[#0F172A]">Generate Salary Record</h2>
              <button onClick={() => setShowModal(false)}><X className="h-5 w-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <select required value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white">
                {employees.map((emp) => (
                  <option key={emp._id} value={emp._id}>{emp.fullName} ({emp.employeeId})</option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input required type="number" min={1} max={12} placeholder="Month (1-12)" value={form.month} onChange={(e) => setForm({ ...form, month: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <input required type="number" min={2020} max={2100} placeholder="Year" value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="number" min={0} placeholder="Allowances (INR)" value={form.allowances} onChange={(e) => setForm({ ...form, allowances: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <input type="number" min={0} placeholder="Deductions (INR)" value={form.deductions} onChange={(e) => setForm({ ...form, deductions: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white">
                <option value="Pending">Pending</option>
                <option value="Paid">Paid</option>
              </select>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">Cancel</button>
                <button type="submit" className="rounded-lg bg-[#2563EB] text-white px-4 py-2 text-sm font-medium">Generate</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
