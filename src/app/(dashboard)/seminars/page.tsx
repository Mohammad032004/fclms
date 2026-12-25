"use client";

import { useEffect, useState } from "react";
import { Plus, Loader2, X } from "lucide-react";
import { formatDateIST } from "@/lib/utils";

interface SeminarRow {
  _id: string;
  eventCode: string;
  institutionName: string;
  location: string;
  eventDate: string;
  attendeesCount: number;
  leadsGenerated: number;
  admissionsGenerated: number;
  conversionRate: number;
}

export default function SeminarsPage() {
  const [seminars, setSeminars] = useState<SeminarRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ institutionName: "", location: "", eventDate: "", attendeesCount: "0", notes: "" });

  async function load() {
    setLoading(true);
    const res = await fetch("/api/seminars");
    const json = await res.json();
    setSeminars(json.data || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/seminars", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, attendeesCount: Number(form.attendeesCount || 0) }),
    });
    if (res.ok) {
      setShowModal(false);
      setForm({ institutionName: "", location: "", eventDate: "", attendeesCount: "0", notes: "" });
      load();
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#0F172A]">Seminars & Campaigns</h1>
          <p className="text-sm text-slate-500">Track school/college events, leads generated, and conversion rates.</p>
        </div>
        <button onClick={() => setShowModal(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] text-white text-sm font-medium px-3.5 py-2">
          <Plus className="h-4 w-4" /> Add Seminar
        </button>
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 flex justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading seminars...
        </div>
      ) : seminars.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-sm text-slate-500">
          No seminars recorded yet.
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Institution</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Attendees</th>
                <th className="px-4 py-3">Leads</th>
                <th className="px-4 py-3">Admitted</th>
                <th className="px-4 py-3">Conversion</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {seminars.map((s) => (
                <tr key={s._id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#0F172A]">{s.institutionName}</p>
                    <p className="text-xs text-slate-500">{s.eventCode} • {s.location}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">{formatDateIST(s.eventDate)}</td>
                  <td className="px-4 py-3 text-slate-700">{s.attendeesCount}</td>
                  <td className="px-4 py-3 text-slate-700">{s.leadsGenerated}</td>
                  <td className="px-4 py-3 text-emerald-700 font-medium">{s.admissionsGenerated}</td>
                  <td className="px-4 py-3 font-medium text-[#1E3A8A]">{s.conversionRate}%</td>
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
              <h2 className="text-lg font-semibold text-[#0F172A]">Add Seminar</h2>
              <button onClick={() => setShowModal(false)}><X className="h-5 w-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input required placeholder="School / College Name" value={form.institutionName} onChange={(e) => setForm({ ...form, institutionName: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input required placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <input required type="date" value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <input type="number" min={0} placeholder="Attendees" value={form.attendeesCount} onChange={(e) => setForm({ ...form, attendeesCount: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <textarea rows={2} placeholder="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">Cancel</button>
                <button type="submit" className="rounded-lg bg-[#2563EB] text-white px-4 py-2 text-sm font-medium">Save Seminar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
