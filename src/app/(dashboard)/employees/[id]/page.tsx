import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import mongoose from "mongoose";
import { ArrowLeft, Mail, Phone, Building2, Calendar, ShieldCheck } from "lucide-react";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Employee } from "@/models/Employee";
import { hasPermission } from "@/lib/permissions";
import { formatDateIST, formatINR } from "@/lib/utils";
import { ROLE_LABELS, type UserRole } from "@/types/roles";

export default async function EmployeeProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!hasPermission(session.user.role, "employees:view")) redirect("/dashboard");

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) notFound();

  await connectDB();
  const emp = await Employee.findById(id)
    .populate("userId", "role email isActive lastLoginAt")
    .lean();

  if (!emp) notFound();
  const loginAccount = emp.userId as unknown as {
    role: UserRole;
    email: string;
    isActive: boolean;
  } | null;

  return (
    <div className="max-w-4xl space-y-5">
      <div className="flex items-center gap-3">
        <Link
          href="/employees"
          className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-semibold text-[#0F172A]">{emp.fullName}</h1>
          <p className="text-sm text-slate-500">
            {emp.employeeId} • {emp.designation}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h2 className="text-sm font-semibold text-[#0F172A]">Contact & Role</h2>
          <p className="text-sm text-slate-700 flex items-center gap-2">
            <Mail className="h-4 w-4 text-slate-400" /> {emp.email}
          </p>
          <p className="text-sm text-slate-700 flex items-center gap-2">
            <Phone className="h-4 w-4 text-slate-400" /> {emp.phone}
          </p>
          <p className="text-sm text-slate-700 flex items-center gap-2">
            <Building2 className="h-4 w-4 text-slate-400" /> {emp.departmentName}
          </p>
          <p className="text-sm text-slate-700 flex items-center gap-2">
            <Calendar className="h-4 w-4 text-slate-400" /> Joined {formatDateIST(emp.joiningDate)}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h2 className="text-sm font-semibold text-[#0F172A]">Employment & Access</h2>
          <p className="text-sm text-slate-700">
            Type: <span className="font-medium">{emp.employmentType}</span>
          </p>
          <p className="text-sm text-slate-700">
            Monthly Salary: <span className="font-medium">{formatINR(emp.salary)}</span>
          </p>
          <p className="text-sm text-slate-700">
            Status: <span className="font-medium">{emp.status}</span>
          </p>
          <p className="text-sm text-slate-700 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Portal Login:{" "}
            {loginAccount
              ? `${ROLE_LABELS[loginAccount.role]} (${loginAccount.isActive ? "Active" : "Inactive"})`
              : "Not provisioned"}
          </p>
        </div>
      </div>
    </div>
  );
}
