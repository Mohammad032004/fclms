"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Loader2, X, Printer } from "lucide-react";
import { formatDateIST, formatINR } from "@/lib/utils";

interface FeeRow {
  _id: string;
  receiptNumber: string;
  studentName: string;
  studentCode: string;
  courseName: string;
  totalFee: number;
  amountPaid: number;
  paymentMode: string;
  paymentDate: string;
  isGatewayVerified: boolean;
}

export default function FinancePage() {
  const [records, setRecords] = useState<FeeRow[]>([]);
  const [students, setStudents] = useState<{ _id: string; fullName: string; studentId: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ studentId: "", totalFee: "", amountPaid: "", paymentMode: "UPI", transactionRef: "", notes: "" });

  async function load() {
    setLoading(true);
    const [fRes, sRes] = await Promise.all([fetch("/api/finance"), fetch("/api/students")]);
    const fJson = await fRes.json();
    const sJson = await sRes.json();
    setRecords(fJson.data || []);
    setStudents(sJson.data || []);
    if (sJson.data?.[0]?._id) {
      setForm((prev) => ({ ...prev, studentId: prev.studentId || sJson.data[0]._id }));
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/finance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        totalFee: Number(form.totalFee || 0),
        amountPaid: Number(form.amountPaid || 0),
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
          <h1 className="text-2xl font-semibold text-[#0F172A]">Finance & Fees</h1>
          <p className="text-sm text-slate-500">
            Student fee ledger. Entries recorded here are manual until a payment gateway webhook is connected.
          </p>
        </div>
        <button onClick={() => setShowModal(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] text-white text-sm font-medium px-3.5 py-2">
          <Plus className="h-4 w-4" /> Record Payment
        </button>
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 flex justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading fee records...
        </div>
      ) : records.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-sm text-slate-500">
          No payment records yet.
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Receipt</th>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Amount Paid</th>
                <th className="px-4 py-3">Mode</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Verification</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.map((r) => (
                <tr key={r._id}>
                  <td className="px-4 py-3 font-medium text-[#0F172A]">{r.receiptNumber}</td>
                  <td className="px-4 py-3">
                    <p className="text-slate-800">{r.studentName}</p>
                    <p className="text-xs text-slate-500">{r.studentCode}</p>
                  </td>
                  <td className="px-4 py-3 font-semibold text-emerald-700">{formatINR(r.amountPaid)}</td>
                  <td className="px-4 py-3 text-slate-600">{r.paymentMode}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">{formatDateIST(r.paymentDate)}</td>
                  <td className="px-4 py-3">
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                      {r.isGatewayVerified ? "Verified" : "Manual Entry"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/finance/${r._id}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      View / Print
                    </Link>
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
              <h2 className="text-lg font-semibold text-[#0F172A]">Record Manual Payment</h2>
              <button onClick={() => setShowModal(false)}><X className="h-5 w-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <select required value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white">
                {students.map((s) => (
                  <option key={s._id} value={s._id}>{s.fullName} ({s.studentId})</option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input required type="number" min={0} placeholder="Total Fee (INR)" value={form.totalFee} onChange={(e) => setForm({ ...form, totalFee: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <input required type="number" min={1} placeholder="Amount Paid (INR)" value={form.amountPaid} onChange={(e) => setForm({ ...form, amountPaid: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <select value={form.paymentMode} onChange={(e) => setForm({ ...form, paymentMode: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white">
                <option value="UPI">UPI</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Cash">Cash</option>
                <option value="Card">Card</option>
                <option value="Cheque">Cheque</option>
              </select>
              <input placeholder="Transaction Ref (optional)" value={form.transactionRef} onChange={(e) => setForm({ ...form, transactionRef: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">Cancel</button>
                <button type="submit" className="rounded-lg bg-[#2563EB] text-white px-4 py-2 text-sm font-medium">Save Receipt</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
