"use client";

import { useEffect, useState } from "react";
import { Plus, Loader2, X, Check, Ban } from "lucide-react";
import { formatDateIST } from "@/lib/utils";

interface LeaveRow {
  _id: string;
  employeeName: string;
  employeeCode?: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: "Pending" | "Approved" | "Rejected";
}

export default function LeavesPage() {
  const [leaves, setLeaves] = useState<LeaveRow[]>([]);
  const [canApprove, setCanApprove] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ leaveType: "Casual", startDate: "", endDate: "", reason: "" });

  async function load() {
    setLoading(true);
    const res = await fetch("/api/leaves");
    const json = await res.json();
    setLeaves(json.data || []);
    setCanApprove(Boolean(json.canApprove));
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleApply(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/leaves", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setShowModal(false);
      setForm({ leaveType: "Casual", startDate: "", endDate: "", reason: "" });
      load();
    }
  }

  async function handleReview(id: string, status: "Approved" | "Rejected") {
    const res = await fetch(`/api/leaves/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) load();
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#0F172A]">Leave Management</h1>
          <p className="text-sm text-slate-500">Apply for leave and manage HR/Admin approvals.</p>
        </div>
        <button onClick={() => setShowModal(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] text-white text-sm font-medium px-3.5 py-2">
          <Plus className="h-4 w-4" /> Apply Leave
        </button>
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 flex justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading leave requests...
        </div>
      ) : leaves.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-sm text-slate-500">
          No leave requests yet.
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Dates</th>
                <th className="px-4 py-3">Reason</th>
                <th className="px-4 py-3">Status</th>
                {canApprove && <th className="px-4 py-3 text-right">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {leaves.map((l) => (
                <tr key={l._id}>
                  <td className="px-4 py-3 font-medium text-[#0F172A]">{l.employeeName}</td>
                  <td className="px-4 py-3 text-slate-700">{l.leaveType}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {formatDateIST(l.startDate)} – {formatDateIST(l.endDate)}
                  </td>
                  <td className="px-4 py-3 text-slate-600 max-w-xs truncate">{l.reason}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {l.status}
                    </span>
                  </td>
                  {canApprove && (
                    <td className="px-4 py-3 text-right space-x-1.5">
                      {l.status === "Pending" && (
                        <>
                          <button onClick={() => handleReview(l._id, "Approved")} className="inline-flex items-center gap-1 rounded bg-emerald-600 text-white text-xs px-2 py-1">
                            <Check className="h-3 w-3" /> Approve
                          </button>
                          <button onClick={() => handleReview(l._id, "Rejected")} className="inline-flex items-center gap-1 rounded bg-red-600 text-white text-xs px-2 py-1">
                            <Ban className="h-3 w-3" /> Reject
                          </button>
                        </>
                      )}
                    </td>
                  )}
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
              <h2 className="text-lg font-semibold text-[#0F172A]">Apply for Leave</h2>
              <button onClick={() => setShowModal(false)}><X className="h-5 w-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleApply} className="space-y-3">
              <select value={form.leaveType} onChange={(e) => setForm({ ...form, leaveType: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white">
                <option value="Casual">Casual</option>
                <option value="Sick">Sick</option>
                <option value="Paid">Paid</option>
                <option value="Unpaid">Unpaid</option>
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input required type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <input required type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <textarea required rows={3} placeholder="Reason" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">Cancel</button>
                <button type="submit" className="rounded-lg bg-[#2563EB] text-white px-4 py-2 text-sm font-medium">Submit Request</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
