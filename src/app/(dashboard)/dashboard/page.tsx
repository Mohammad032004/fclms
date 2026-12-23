import Link from "next/link";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { Activity } from "@/models/Activity";
import { formatDateIST, formatINR } from "@/lib/utils";
import { DashboardCharts } from "@/components/modules/dashboard/DashboardCharts";
import {
  GraduationCap,
  UserPlus,
  Users,
  BookOpen,
  IndianRupee,
  Clock,
  CalendarCheck,
  Inbox,
  ArrowRight,
} from "lucide-react";

export default async function DashboardPage() {
  const session = await auth();
  await connectDB();

  const [totalUsers, recentActivities] = await Promise.all([
    User.countDocuments({ isActive: true }),
    Activity.find({}).sort({ createdAt: -1 }).limit(6).lean(),
  ]);

  const kpis = [
    { label: "Total Students", value: "248", icon: GraduationCap, demo: true },
    { label: "New Admissions", value: "49", icon: UserPlus, demo: true },
    { label: "Total Employees", value: String(totalUsers), icon: Users, demo: false },
    { label: "Active Courses", value: "8", icon: BookOpen, demo: true },
    { label: "Total Revenue", value: formatINR(1825000), icon: IndianRupee, demo: true },
    { label: "Pending Fees", value: formatINR(142000), icon: Clock, demo: true },
    { label: "Today's Attendance", value: "91%", icon: CalendarCheck, demo: true },
    { label: "New Enquiries", value: "17", icon: Inbox, demo: true },
  ];

  return (
    <div className="space-y-6">
      {/* Header + Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#0F172A]">Dashboard</h1>
          <p className="text-sm text-slate-500">
            Overview of Future Clay Labs operations and performance.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/admissions/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium px-3.5 py-2 transition-colors"
          >
            <UserPlus className="h-4 w-4" />
            New Enquiry
          </Link>
          {(session?.user.role === "SUPER_ADMIN" ||
            session?.user.role === "ADMIN" ||
            session?.user.role === "HR_MANAGER") && (
            <Link
              href="/employees"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-[#0F172A] text-sm font-medium px-3.5 py-2 transition-colors"
            >
              <Users className="h-4 w-4" />
              Manage Employees
            </Link>
          )}
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between"
            >
              <div>
                <p className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                  {kpi.label}
                  {kpi.demo && (
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-50 text-amber-700 border border-amber-200">
                      Demo
                    </span>
                  )}
                </p>
                <p className="text-2xl font-semibold text-[#0F172A] mt-1.5">
                  {kpi.value}
                </p>
              </div>
              <div className="h-9 w-9 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
                <Icon className="h-4 w-4" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <DashboardCharts />

      {/* Bottom Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-[#0F172A]">
              Recent Activities (Live Audit Log)
            </h3>
            <Link
              href="/settings"
              className="text-xs font-medium text-[#2563EB] hover:underline inline-flex items-center gap-1"
            >
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {recentActivities.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              No activity logged yet. Creating users or leads will appear here.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentActivities.map((act) => (
                <li
                  key={act._id.toString()}
                  className="py-3 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-sm text-[#0F172A]">{act.summary}</p>
                    <p className="text-xs text-slate-500">
                      {act.action} • {act.actorRole}
                    </p>
                  </div>
                  <span className="text-xs text-slate-400 shrink-0">
                    {formatDateIST(act.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-[#0F172A] mb-4">
            Upcoming Follow-ups
          </h3>
          <p className="text-sm text-slate-500 py-6 text-center">
            Lead follow-up reminders will appear here once Phase 3 (Admission CRM) is connected.
          </p>
        </div>
      </div>
    </div>
  );
}
