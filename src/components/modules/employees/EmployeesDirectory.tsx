"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Search,
  UserPlus,
  KeyRound,
  Loader2,
  X,
  Eye,
  ShieldCheck,
} from "lucide-react";
import { formatDateIST, formatINR } from "@/lib/utils";
import { ROLE_LABELS, type UserRole } from "@/types/roles";

interface EmployeeRow {
  _id: string;
  employeeId: string;
  fullName: string;
  email: string;
  phone: string;
  departmentName: string;
  designation: string;
  employmentType: string;
  salary: number;
  status: string;
  joiningDate: string;
  userId?: {
    role: UserRole;
    email: string;
    isActive: boolean;
  };
}

interface EmployeesDirectoryProps {
  canCreateUsers: boolean;
  assignableRoles: UserRole[];
}

export function EmployeesDirectory({
  canCreateUsers,
  assignableRoles,
}: EmployeesDirectoryProps) {
  const [employees, setEmployees] = useState<EmployeeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("ALL");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Modals
  const [showAddEmp, setShowAddEmp] = useState(false);
  const [showCreateLogin, setShowCreateLogin] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Add Employee form state
  const [empForm, setEmpForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    departmentName: "Training & Academics",
    designation: "",
    employmentType: "Full-Time",
    salary: "",
    address: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    createLogin: false,
    loginRole: assignableRoles[0] ?? "TRAINER",
    loginPassword: "",
  });

  // Standalone Create Login form state
  const [loginForm, setLoginForm] = useState({
    name: "",
    email: "",
    password: "",
    role: assignableRoles[0] ?? "TRAINER",
    employeeCode: "",
  });

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("q", search.trim());
      if (deptFilter !== "ALL") params.set("department", deptFilter);
      const res = await fetch(`/api/employees?${params.toString()}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load employees");
      setEmployees(json.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error loading employees");
    } finally {
      setLoading(false);
    }
  }, [search, deptFilter]);

  useEffect(() => {
    const t = setTimeout(fetchEmployees, 250);
    return () => clearTimeout(t);
  }, [fetchEmployees]);

  async function handleAddEmployee(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...empForm,
          salary: Number(empForm.salary || 0),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to add employee");
      setShowAddEmp(false);
      setSuccess(`Added employee ${json.data.fullName} (${json.data.employeeId}).`);
      setEmpForm({
        fullName: "",
        email: "",
        phone: "",
        departmentName: "Training & Academics",
        designation: "",
        employmentType: "Full-Time",
        salary: "",
        address: "",
        emergencyContactName: "",
        emergencyContactPhone: "",
        createLogin: false,
        loginRole: assignableRoles[0] ?? "TRAINER",
        loginPassword: "",
      });
      await fetchEmployees();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error adding employee");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCreateLogin(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: loginForm.name,
          email: loginForm.email,
          password: loginForm.password,
          role: loginForm.role,
          employeeCode: loginForm.employeeCode || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to create login");
      setShowCreateLogin(false);
      setSuccess(`Login credentials created for ${json.data.email} (${ROLE_LABELS[json.data.role as UserRole]}).`);
      setLoginForm({
        name: "",
        email: "",
        password: "",
        role: assignableRoles[0] ?? "TRAINER",
        employeeCode: "",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error creating login");
    } finally {
      setSubmitting(false);
    }
  }

  const departments = [
    "Training & Academics",
    "Admissions & CRM",
    "HR & Operations",
    "Finance & Accounts",
    "Engineering & R&D",
    "Marketing & Seminars",
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#0F172A]">Employees & HR</h1>
          <p className="text-sm text-slate-500">
            Manage staff profiles, departments, and portal login credentials.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {canCreateUsers && (
            <button
              type="button"
              onClick={() => setShowCreateLogin(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-[#0F172A] text-sm font-medium px-3.5 py-2"
            >
              <KeyRound className="h-4 w-4 text-[#2563EB]" />
              Create Login ID
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowAddEmp(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium px-3.5 py-2"
          >
            <UserPlus className="h-4 w-4" />
            Add Employee
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700">
          {success}
        </div>
      )}

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-3 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, employee ID, email, or designation..."
            className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
        </div>
        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white text-slate-700"
        >
          <option value="ALL">All Departments</option>
          {departments.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      {/* Directory Table */}
      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 flex items-center justify-center text-slate-500 gap-2 text-sm">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading employees...
        </div>
      ) : employees.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <p className="text-sm font-medium text-[#0F172A]">No employees added yet</p>
          <p className="text-xs text-slate-500 mt-1">
            Click &quot;Add Employee&quot; to onboard staff and optionally issue login credentials.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Portal Access</th>
                <th className="px-4 py-3">Salary</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3 text-right">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {employees.map((emp) => (
                <tr key={emp._id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#0F172A]">{emp.fullName}</p>
                    <p className="text-xs text-slate-500">
                      {emp.employeeId} • {emp.email}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-slate-800">{emp.designation}</p>
                    <p className="text-xs text-slate-500">{emp.departmentName}</p>
                  </td>
                  <td className="px-4 py-3">
                    {emp.userId ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <ShieldCheck className="h-3 w-3" />
                        {ROLE_LABELS[emp.userId.role]}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">No login</span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-700">
                    {formatINR(emp.salary)}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {formatDateIST(emp.joiningDate)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/employees/${emp._id}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal: Add Employee */}
      {showAddEmp && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-[#0F172A]">Add New Employee</h2>
              <button
                type="button"
                onClick={() => setShowAddEmp(false)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddEmployee} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Full Name *"
                  value={empForm.fullName}
                  onChange={(e) => setEmpForm({ ...empForm, fullName: e.target.value })}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  required
                  type="email"
                  placeholder="Work Email *"
                  value={empForm.email}
                  onChange={(e) => setEmpForm({ ...empForm, email: e.target.value })}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Phone Number *"
                  value={empForm.phone}
                  onChange={(e) => setEmpForm({ ...empForm, phone: e.target.value })}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <select
                  value={empForm.departmentName}
                  onChange={(e) => setEmpForm({ ...empForm, departmentName: e.target.value })}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  {departments.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <input
                  required
                  placeholder="Designation * (e.g. AI Trainer)"
                  value={empForm.designation}
                  onChange={(e) => setEmpForm({ ...empForm, designation: e.target.value })}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  required
                  type="number"
                  min={0}
                  placeholder="Monthly Salary (INR) *"
                  value={empForm.salary}
                  onChange={(e) => setEmpForm({ ...empForm, salary: e.target.value })}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              {canCreateUsers && (
                <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-4 space-y-3">
                  <label className="flex items-center gap-2 text-sm font-medium text-[#0F172A] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={empForm.createLogin}
                      onChange={(e) => setEmpForm({ ...empForm, createLogin: e.target.checked })}
                      className="rounded border-slate-300"
                    />
                    Also create portal login ID & password now
                  </label>

                  {empForm.createLogin && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <select
                        value={empForm.loginRole}
                        onChange={(e) =>
                          setEmpForm({ ...empForm, loginRole: e.target.value as UserRole })
                        }
                        className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                      >
                        {assignableRoles.map((r) => (
                          <option key={r} value={r}>
                            {ROLE_LABELS[r]}
                          </option>
                        ))}
                      </select>
                      <input
                        required={empForm.createLogin}
                        type="password"
                        minLength={8}
                        placeholder="Temporary Password (min 8 chars)"
                        value={empForm.loginPassword}
                        onChange={(e) =>
                          setEmpForm({ ...empForm, loginPassword: e.target.value })
                        }
                        className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                      />
                    </div>
                  )}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddEmp(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium px-4 py-2 disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Standalone Create Login Credentials */}
      {showCreateLogin && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-[#0F172A]">
                Create Login Credentials
              </h2>
              <button
                type="button"
                onClick={() => setShowCreateLogin(false)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateLogin} className="space-y-3">
              <input
                required
                placeholder="Employee Full Name *"
                value={loginForm.name}
                onChange={(e) => setLoginForm({ ...loginForm, name: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                required
                type="email"
                placeholder="Login Email *"
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                required
                type="password"
                minLength={8}
                placeholder="Temporary Password (min 8 chars) *"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                placeholder="Employee Code (optional, e.g. FCL-EMP-0002)"
                value={loginForm.employeeCode}
                onChange={(e) =>
                  setLoginForm({ ...loginForm, employeeCode: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <select
                value={loginForm.role}
                onChange={(e) =>
                  setLoginForm({ ...loginForm, role: e.target.value as UserRole })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                {assignableRoles.map((r) => (
                  <option key={r} value={r}>
                    {ROLE_LABELS[r]}
                  </option>
                ))}
              </select>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateLogin(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium px-4 py-2 disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
