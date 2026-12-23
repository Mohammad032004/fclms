"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  LayoutGrid,
  Table2,
  Loader2,
  UserCheck,
  Phone,
  Calendar,
} from "lucide-react";
import {
  LEAD_SOURCES,
  LEAD_STATUSES,
  LEAD_STATUS_COLORS,
  type LeadStatus,
} from "@/types/admissions";
import { cn, formatDateIST } from "@/lib/utils";

interface LeadRow {
  _id: string;
  studentName: string;
  phone: string;
  email?: string;
  interestedCourse: string;
  source: string;
  status: LeadStatus;
  followUpDate?: string;
  createdAt: string;
  convertedStudentId?: string;
}

interface AdmissionsBoardProps {
  mode?: "all" | "follow-ups" | "admitted";
  title?: string;
  subtitle?: string;
}

export function AdmissionsBoard({
  mode = "all",
  title = "All Leads",
  subtitle = "Manage enquiries, follow-ups, and student admissions.",
}: AdmissionsBoardProps) {
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"table" | "kanban">("table");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sourceFilter, setSourceFilter] = useState("ALL");
  const [busyId, setBusyId] = useState<string | null>(null);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("q", search.trim());
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (sourceFilter !== "ALL") params.set("source", sourceFilter);
      if (mode !== "all") params.set("view", mode);

      const res = await fetch(`/api/leads?${params.toString()}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load leads");
      setLeads(json.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error loading leads");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, sourceFilter, mode]);

  useEffect(() => {
    const timer = setTimeout(fetchLeads, 250);
    return () => clearTimeout(timer);
  }, [fetchLeads]);

  async function handleStatusChange(id: string, status: LeadStatus) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || "Status update failed");
      }
      await fetchLeads();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status");
    } finally {
      setBusyId(null);
    }
  }

  async function handleConvert(lead: LeadRow) {
    if (!confirm(`Convert "${lead.studentName}" into an admitted Student record?`)) return;
    setBusyId(lead._id);
    try {
      const res = await fetch(`/api/leads/${lead._id}/convert`, { method: "POST" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Conversion failed");
      await fetchLeads();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to convert lead");
    } finally {
      setBusyId(null);
    }
  }

  const kanbanStatuses: LeadStatus[] = [
    "New Enquiry",
    "Contacted",
    "Follow-up",
    "Interested",
    "Admitted",
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#0F172A]">{title}</h1>
          <p className="text-sm text-slate-500">{subtitle}</p>
        </div>

        <div className="flex items-center gap-2">
          {mode === "all" && (
            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={cn(
                  "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium",
                  viewMode === "table"
                    ? "bg-[#0F172A] text-white"
                    : "text-slate-600 hover:text-[#0F172A]"
                )}
              >
                <Table2 className="h-3.5 w-3.5" />
                Table
              </button>
              <button
                type="button"
                onClick={() => setViewMode("kanban")}
                className={cn(
                  "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium",
                  viewMode === "kanban"
                    ? "bg-[#0F172A] text-white"
                    : "text-slate-600 hover:text-[#0F172A]"
                )}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Kanban
              </button>
            </div>
          )}

          <Link
            href="/admissions/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium px-3.5 py-2 transition-colors"
          >
            <Plus className="h-4 w-4" />
            New Enquiry
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-3 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student name, phone, email, or course..."
            className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
        </div>
        {mode === "all" && (
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 bg-white"
          >
            <option value="ALL">All Statuses</option>
            {LEAD_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        )}
        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 bg-white"
        >
          <option value="ALL">All Sources</option>
          {LEAD_SOURCES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Loading / Empty */}
      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 flex items-center justify-center text-slate-500 gap-2 text-sm">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading leads...
        </div>
      ) : leads.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <p className="text-sm font-medium text-[#0F172A]">No leads found</p>
          <p className="text-xs text-slate-500 mt-1">
            Add your first student enquiry to start tracking admissions.
          </p>
        </div>
      ) : viewMode === "table" || mode !== "all" ? (
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Course</th>
                <th className="px-4 py-3">Source</th>
                <th className="px-4 py-3">Follow-up</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {leads.map((lead) => (
                <tr key={lead._id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#0F172A]">{lead.studentName}</p>
                    <p className="text-xs text-slate-500">{lead.phone}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{lead.interestedCourse}</td>
                  <td className="px-4 py-3 text-slate-600">{lead.source}</td>
                  <td className="px-4 py-3 text-slate-600 text-xs">
                    {lead.followUpDate ? formatDateIST(lead.followUpDate) : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      disabled={busyId === lead._id || lead.status === "Admitted"}
                      value={lead.status}
                      onChange={(e) =>
                        handleStatusChange(lead._id, e.target.value as LeadStatus)
                      }
                      className={cn(
                        "text-xs font-medium px-2.5 py-1 rounded-full border cursor-pointer",
                        LEAD_STATUS_COLORS[lead.status]
                      )}
                    >
                      {LEAD_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {lead.status !== "Admitted" ? (
                      <button
                        type="button"
                        disabled={busyId === lead._id}
                        onClick={() => handleConvert(lead)}
                        className="inline-flex items-center gap-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium px-2.5 py-1.5 disabled:opacity-50"
                      >
                        <UserCheck className="h-3.5 w-3.5" />
                        Convert
                      </button>
                    ) : (
                      <span className="text-xs font-medium text-emerald-700">
                        Admitted
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4 overflow-x-auto pb-2">
          {kanbanStatuses.map((colStatus) => {
            const colLeads = leads.filter((l) => l.status === colStatus);
            return (
              <div
                key={colStatus}
                className="bg-slate-100/80 border border-slate-200 rounded-xl p-3 space-y-3 min-w-[230px]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#0F172A]">
                    {colStatus}
                  </span>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                    {colLeads.length}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {colLeads.map((lead) => (
                    <div
                      key={lead._id}
                      className="bg-white border border-slate-200 rounded-lg p-3 shadow-xs space-y-2"
                    >
                      <div>
                        <p className="text-sm font-medium text-[#0F172A]">
                          {lead.studentName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {lead.interestedCourse}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-slate-500">
                        <Phone className="h-3 w-3" />
                        {lead.phone}
                      </div>
                      {lead.followUpDate && (
                        <div className="flex items-center gap-2 text-[11px] text-amber-700">
                          <Calendar className="h-3 w-3" />
                          {formatDateIST(lead.followUpDate)}
                        </div>
                      )}
                      {colStatus !== "Admitted" && (
                        <button
                          type="button"
                          disabled={busyId === lead._id}
                          onClick={() => handleConvert(lead)}
                          className="w-full text-center text-xs font-medium text-[#2563EB] hover:bg-blue-50 border border-blue-200 rounded-md py-1"
                        >
                          Convert to Student
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
