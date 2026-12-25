"use client";

import { useEffect, useState } from "react";
import {
  Shield,
  KeyRound,
  Users,
  Activity as ActivityIcon,
  Loader2,
  Check,
} from "lucide-react";
import { formatDateIST } from "@/lib/utils";
import { ROLE_LABELS, USER_ROLES, type UserRole } from "@/types/roles";

const ACCESS_OPTIONS = [
  { key: "attendance:self", label: "View Own Attendance" },
  { key: "leaves:self", label: "Apply Leave" },
  { key: "admissions:view", label: "View Admissions" },
  { key: "admissions:write", label: "Manage Leads" },
  { key: "seminars:view", label: "View Seminars" },
  { key: "students:view", label: "View Students" },
  { key: "courses:view", label: "View Courses & Batches" },
  { key: "employees:view", label: "View Employees" },
  { key: "attendance:employee", label: "Mark Employee Attendance" },
  { key: "attendance:student", label: "Mark Student Attendance" },
  { key: "leaves:approve", label: "Approve Leaves" },
  { key: "finance:view", label: "View Finance" },
  { key: "payroll:view", label: "View Payroll" },
  { key: "reports:view", label: "View Reports" },
];

interface PortalUser {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  customPermissions?: string[];
}

interface AuditLog {
  _id: string;
  action: string;
  summary: string;
  actorRole: string;
  actorId?: { name: string; email: string; role: UserRole };
  createdAt: string;
}

export default function SettingsPage() {
  const [tab, setTab] = useState<"account" | "access" | "logs">("account");

  // Account form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [accBusy, setAccBusy] = useState(false);
  const [accMsg, setAccMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Employee Access state
  const [users, setUsers] = useState<PortalUser[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersErr, setUsersErr] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  // Audit logs state
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [logsErr, setLogsErr] = useState<string | null>(null);

  async function handleAccountSave(e: React.FormEvent) {
    e.preventDefault();
    setAccBusy(true);
    setAccMsg(null);
    const res = await fetch("/api/settings/account", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newEmail, newPassword }),
    });
    const json = await res.json();
    setAccBusy(false);
    if (!res.ok) {
      setAccMsg({ type: "err", text: json.error || "Update failed." });
    } else {
      setAccMsg({ type: "ok", text: json.message });
      setCurrentPassword("");
      setNewEmail("");
      setNewPassword("");
    }
  }

  async function loadUsers() {
    setUsersLoading(true);
    setUsersErr(null);
    const res = await fetch("/api/users");
    const json = await res.json();
    if (!res.ok) {
      setUsersErr(json.error || "You do not have permission to manage access.");
    } else {
      setUsers(json.data || []);
    }
    setUsersLoading(false);
  }

  async function loadLogs() {
    setLogsLoading(true);
    setLogsErr(null);
    const res = await fetch("/api/activities?limit=100");
    const json = await res.json();
    if (!res.ok) {
      setLogsErr(json.error || "Only Super Admin can view audit logs.");
    } else {
      setLogs(json.data || []);
    }
    setLogsLoading(false);
  }

  useEffect(() => {
    if (tab === "access" && users.length === 0) loadUsers();
    if (tab === "logs" && logs.length === 0) loadLogs();
  }, [tab]);

  function togglePermission(userId: string, perm: string) {
    setUsers((prev) =>
      prev.map((u) => {
        if (u._id !== userId) return u;
        const current = u.customPermissions || ["attendance:self", "leaves:self"];
        const exists = current.includes(perm);
        return {
          ...u,
          customPermissions: exists
            ? current.filter((p) => p !== perm)
            : [...current, perm],
        };
      })
    );
  }

  async function saveUserAccess(user: PortalUser) {
    setSavingId(user._id);
    setUsersErr(null);
    const res = await fetch(`/api/users/${user._id}/permissions`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        role: user.role,
        isActive: user.isActive,
        customPermissions: user.customPermissions || [],
      }),
    });
    const json = await res.json();
    setSavingId(null);
    if (!res.ok) {
      setUsersErr(json.error || "Could not save access.");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#0F172A]">Settings</h1>
        <p className="text-sm text-slate-500">
          Update your email and password, manage employee access, and review audit logs.
        </p>
      </div>

      {/* Tabs */}
      <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 gap-1">
        <button
          type="button"
          onClick={() => setTab("account")}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
            tab === "account" ? "bg-[#0F172A] text-white" : "text-slate-600 hover:text-[#0F172A]"
          }`}
        >
          <KeyRound className="h-4 w-4" /> Email & Password
        </button>
        <button
          type="button"
          onClick={() => setTab("access")}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
            tab === "access" ? "bg-[#0F172A] text-white" : "text-slate-600 hover:text-[#0F172A]"
          }`}
        >
          <Users className="h-4 w-4" /> Employee Access
        </button>
        <button
          type="button"
          onClick={() => setTab("logs")}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
            tab === "logs" ? "bg-[#0F172A] text-white" : "text-slate-600 hover:text-[#0F172A]"
          }`}
        >
          <ActivityIcon className="h-4 w-4" /> Audit Logs
        </button>
      </div>

      {/* TAB 1: ACCOUNT (Email & Password) */}
      {tab === "account" && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 max-w-lg space-y-4">
          <div className="flex items-center gap-2.5">
            <Shield className="h-5 w-5 text-[#2563EB]" />
            <h2 className="text-base font-semibold text-[#0F172A]">
              Change Email or Password
            </h2>
          </div>

          {accMsg && (
            <div
              className={`rounded-lg px-3 py-2 text-sm border ${
                accMsg.type === "ok"
                  ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                  : "bg-red-50 border-red-200 text-red-700"
              }`}
            >
              {accMsg.text}
            </div>
          )}

          <form onSubmit={handleAccountSave} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Current Password *
              </label>
              <input
                required
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                New Email (optional)
              </label>
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="new-email@futureclaylabs.com"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                New Password (optional, min 8 characters)
              </label>
              <input
                type="password"
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Leave blank to keep current password"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={accBusy}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium px-4 py-2 disabled:opacity-60"
            >
              {accBusy && <Loader2 className="h-4 w-4 animate-spin" />}
              Update Account
            </button>
          </form>
        </div>
      )}

      {/* TAB 2: EMPLOYEE ACCESS */}
      {tab === "access" && (
        <div className="space-y-4">
          {usersErr && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
              {usersErr}
            </div>
          )}

          {usersLoading ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 flex justify-center gap-2 text-sm text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading employees...
            </div>
          ) : (
            <div className="space-y-4">
              {users.map((u) => {
                const perms = u.customPermissions || ["attendance:self", "leaves:self"];
                return (
                  <div
                    key={u._id}
                    className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-[#0F172A]">{u.name}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={u.role}
                          onChange={(e) =>
                            setUsers((prev) =>
                              prev.map((x) =>
                                x._id === u._id ? { ...x, role: e.target.value as UserRole } : x
                              )
                            )
                          }
                          className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
                        >
                          {USER_ROLES.map((r) => (
                            <option key={r} value={r}>
                              {ROLE_LABELS[r]}
                            </option>
                          ))}
                        </select>

                        <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 px-2">
                          <input
                            type="checkbox"
                            checked={u.isActive}
                            onChange={(e) =>
                              setUsers((prev) =>
                                prev.map((x) =>
                                  x._id === u._id ? { ...x, isActive: e.target.checked } : x
                                )
                              )
                            }
                          />
                          Active
                        </label>

                        <button
                          type="button"
                          disabled={savingId === u._id}
                          onClick={() => saveUserAccess(u)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium px-3 py-1.5 disabled:opacity-60"
                        >
                          {savingId === u._id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Check className="h-3.5 w-3.5" />
                          )}
                          Save Access
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-2 border-t border-slate-100">
                      {ACCESS_OPTIONS.map((opt) => (
                        <label
                          key={opt.key}
                          className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={perms.includes(opt.key)}
                            onChange={() => togglePermission(u._id, opt.key)}
                            className="rounded border-slate-300"
                          />
                          {opt.label}
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: AUDIT LOGS */}
      {tab === "logs" && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {logsLoading ? (
            <div className="p-12 flex justify-center gap-2 text-sm text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading audit logs...
            </div>
          ) : logsErr ? (
            <div className="p-8 text-center text-sm text-red-600">{logsErr}</div>
          ) : logs.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No audit events recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500 uppercase">
                  <tr>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Summary</th>
                    <th className="px-4 py-3">Actor</th>
                    <th className="px-4 py-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {logs.map((log) => (
                    <tr key={log._id}>
                      <td className="px-4 py-3">
                        <span className="text-xs font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                          {log.action}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-800">{log.summary}</td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {log.actorId?.name || "System"} •{" "}
                        {ROLE_LABELS[log.actorRole as UserRole] || log.actorRole}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {formatDateIST(log.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
