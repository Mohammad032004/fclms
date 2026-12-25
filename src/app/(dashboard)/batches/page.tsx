"use client";

import { useEffect, useState } from "react";
import { Plus, Loader2, X } from "lucide-react";
import { formatDateIST } from "@/lib/utils";

interface BatchRow {
  _id: string;
  name: string;
  courseId?: { title: string; code: string };
  trainerId?: { fullName: string; employeeId: string };
  schedule: string;
  startDate: string;
  capacity: number;
  enrolledCount: number;
  status: string;
}

export default function BatchesPage() {
  const [batches, setBatches] = useState<BatchRow[]>([]);
  const [courses, setCourses] = useState<{ _id: string; title: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", courseId: "", schedule: "", startDate: "", capacity: "30" });

  async function load() {
    setLoading(true);
    const [bRes, cRes] = await Promise.all([fetch("/api/batches"), fetch("/api/courses")]);
    const bJson = await bRes.json();
    const cJson = await cRes.json();
    setBatches(bJson.data || []);
    setCourses(cJson.data || []);
    if (cJson.data?.[0]?._id) {
      setForm((f) => ({ ...f, courseId: f.courseId || cJson.data[0]._id }));
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/batches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, capacity: Number(form.capacity) }),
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
          <h1 className="text-2xl font-semibold text-[#0F172A]">Batches</h1>
          <p className="text-sm text-slate-500">Schedules, capacity, and trainer assignments.</p>
        </div>
        <button onClick={() => setShowModal(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] text-white text-sm font-medium px-3.5 py-2">
          <Plus className="h-4 w-4" /> New Batch
        </button>
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 flex justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading batches...
        </div>
      ) : batches.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-sm text-slate-500">
          No batches created yet.
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Batch</th>
                <th className="px-4 py-3">Course</th>
                <th className="px-4 py-3">Schedule</th>
                <th className="px-4 py-3">Start Date</th>
                <th className="px-4 py-3">Capacity</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {batches.map((b) => (
                <tr key={b._id}>
                  <td className="px-4 py-3 font-medium text-[#0F172A]">{b.name}</td>
                  <td className="px-4 py-3 text-slate-700">{b.courseId?.title ?? "—"}</td>
                  <td className="px-4 py-3 text-slate-600">{b.schedule}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">{formatDateIST(b.startDate)}</td>
                  <td className="px-4 py-3 text-slate-700">{b.enrolledCount} / {b.capacity}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-blue-50 text-[#1E3A8A] border border-blue-200">
                      {b.status}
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
              <h2 className="text-lg font-semibold text-[#0F172A]">Create Batch</h2>
              <button onClick={() => setShowModal(false)}><X className="h-5 w-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input required placeholder="Batch Name (e.g. AI-Batch-A)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <select required value={form.courseId} onChange={(e) => setForm({ ...form, courseId: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white">
                {courses.map((c) => <option key={c._id} value={c._id}>{c.title}</option>)}
              </select>
              <input required placeholder="Schedule (e.g. Mon-Wed-Fri 4 PM)" value={form.schedule} onChange={(e) => setForm({ ...form, schedule: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <input required type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <input required type="number" min={1} placeholder="Capacity" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">Cancel</button>
                <button type="submit" className="rounded-lg bg-[#2563EB] text-white px-4 py-2 text-sm font-medium">Create Batch</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
