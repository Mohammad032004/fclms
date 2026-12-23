"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { Menu, LogOut, Bell } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { ROLE_LABELS, type UserRole } from "@/types/roles";

interface DashboardShellProps {
  user: {
    name: string;
    email: string;
    role: UserRole;
    employeeCode?: string;
  };
  children: React.ReactNode;
}

export function DashboardShell({ user, children }: DashboardShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">
      <Sidebar
        role={user.role}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 lg:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:block">
              <p className="text-sm font-medium text-[#0F172A]">
                Welcome back, {user.name.split(" ")[0]}
              </p>
              <p className="text-xs text-slate-500">
                {ROLE_LABELS[user.role]}
                {user.employeeCode ? ` • ${user.employeeCode}` : ""}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#0F172A]"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
            </button>

            <div className="hidden md:flex items-center gap-2.5 pl-3 border-l border-slate-200">
              <div className="h-8 w-8 rounded-full bg-[#1E3A8A] text-white flex items-center justify-center text-xs font-semibold">
                {user.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="text-right leading-tight">
                <p className="text-xs font-medium text-[#0F172A]">{user.name}</p>
                <p className="text-[11px] text-slate-500">{user.email}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
