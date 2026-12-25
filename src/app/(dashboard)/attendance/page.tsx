"use client";

import { useEffect, useState, useCallback } from "react";
import { Loader2, Save } from "lucide-react";

const STATUSES = ["Present", "Absent", "Half Day", "Late"] as const;

interface PersonRow {
  _id: string;
  name: string;
  code: string;
  status: (typeof STATUSES)[number];
}

export default function AttendancePage() {
  const [entityType, setEntityType] = useState<"employee" | "student">("employee");
  const [dateKey, setDateKey] = useState(new Date().toISOString().slice(0, 10));
  const [rows, setRows] = useState<PersonRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setMessage(null);
    const listUrl = entityType === "employee" ? "/api/employees" : "/api/students";
    const [listRes, attRes] = await Promise.all([
      fetch(listUrl),
      fetch(`/api/attendance?entityType=${entityType}&dateKey=${dateKey}`),
    ]);
    const listJson = await listRes.json();
    const attJson = await attRes.json();

    const attMap = new Map<string, (typeof STATUSES)[number]>();
    for (const r of attJson.data || []) {
      attMap.set(String(r.entityId), r.status);
    }

    const mapped: PersonRow[] = (listJson.data || []).map(
      (item: { _id: string; fullName: string; employeeId?: string; studentId?: string }) => ({
        _id: item._id,
        name: item.fullName,
        code: item.employeeId || item.studentId || "—",
        status: attMap.get(String(item._id)) || "Present",
      })
    );
    setRows(mapped);
    setLoading(false);
  }, [entityType, dateKey]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSave() {
    setSaving(true);
    setMessage(null);
    const res = await fetch("/api/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entityType,
        dateKey,
        records: rows.map((r) => ({
          entityId: r._id,
          entityName: r.name,
          entityCode: r.code,
          status: r.status,
        })),
      }),
    });
    const json = await res.json();
    setSaving(false);
    setMessage(res.ok ? `Saved attendance for ${dateKey}.` : json.error || "Permission denied.");
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#0F172A]">Attendance</h1>
          <p className="text-sm text-slate-500">Mark daily attendance for employees and students.</p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={entityType}
            onChange={(e) => setEntityType(e.target.value as "employee" | "student")}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="employee">Employees</option>
            <option value="student">Students</option>
          </select>
          <input
            type="date"
            value={dateKey}
            onChange={(e) => setDateKey(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
          />
          <button
            onClick={handleSave}
            disabled={saving || rows.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium px-3.5 py-2 disabled:opacity-50"
          >
            <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>

      {message && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm text-[#1E3A8A]">
          {message}
        </div>
      )}

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 flex justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading list...
        </div>
      ) : rows.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-sm text-slate-500">
          No records found to mark attendance.
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r, idx) => (
                <tr key={r._id}>
                  <td className="px-4 py-3 font-medium text-[#0F172A]">{r.name}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs">{r.code}</td>
                  <td className="px-4 py-3">
                    <select
                      value={r.status}
                      onChange={(e) => {
                        const updated = [...rows];
                        updated[idx].status = e.target.value as (typeof STATUSES)[number];
                        setRows(updated);
                      }}
                      className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs bg-white"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
