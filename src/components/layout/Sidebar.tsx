"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  UserPlus,
  GraduationCap,
  BookOpen,
  Layers,
  Megaphone,
  Users,
  CalendarCheck,
  CalendarOff,
  IndianRupee,
  Wallet,
  BarChart3,
  Settings,
  ShieldCheck,
  ChevronDown,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SIDEBAR_NAV, type NavItem } from "@/lib/navigation";
import { hasPermission } from "@/lib/permissions";
import type { UserRole } from "@/types/roles";

const ICON_MAP: Record<string, React.ElementType> = {
  LayoutDashboard,
  UserPlus,
  GraduationCap,
  BookOpen,
  Layers,
  Megaphone,
  Users,
  CalendarCheck,
  CalendarOff,
  IndianRupee,
  Wallet,
  BarChart3,
  Settings,
};

interface SidebarProps {
  role: UserRole;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ role, mobileOpen, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({
    Admissions: true,
  });

  const visibleItems = SIDEBAR_NAV.filter(
    (item) => !item.permission || hasPermission(role, item.permission)
  );

  const toggleMenu = (title: string) =>
    setOpenMenus((prev) => ({ ...prev, [title]: !prev[title] }));

  const renderNavItem = (item: NavItem) => {
    const Icon = ICON_MAP[item.icon] || LayoutDashboard;
    const isActive =
      pathname === item.href ||
      (item.href !== "/dashboard" && pathname.startsWith(item.href));

    if (item.children?.length) {
      const visibleChildren = item.children.filter(
        (child) => !child.permission || hasPermission(role, child.permission)
      );
      const isExpanded = openMenus[item.title];

      return (
        <div key={item.title} className="space-y-1">
          <button
            type="button"
            onClick={() => toggleMenu(item.title)}
            className={cn(
              "w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors",
              isActive
                ? "bg-blue-50 text-[#1E3A8A]"
                : "text-slate-600 hover:bg-slate-100 hover:text-[#0F172A]"
            )}
          >
            <span className="flex items-center gap-3">
              <Icon className="h-4 w-4 shrink-0" />
              {item.title}
            </span>
            <ChevronDown
              className={cn(
                "h-4 w-4 transition-transform",
                isExpanded && "rotate-180"
              )}
            />
          </button>

          {isExpanded && (
            <div className="pl-9 space-y-1">
              {visibleChildren.map((child) => (
                <Link
                  key={child.href}
                  href={child.href}
                  onClick={onCloseMobile}
                  className={cn(
                    "block px-3 py-1.5 rounded-md text-sm transition-colors",
                    pathname === child.href
                      ? "text-[#2563EB] font-medium bg-blue-50/70"
                      : "text-slate-500 hover:text-[#0F172A] hover:bg-slate-50"
                  )}
                >
                  {child.title}
                </Link>
              ))}
            </div>
          )}
        </div>
      );
    }

    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onCloseMobile}
        className={cn(
          "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
          isActive
            ? "bg-[#2563EB] text-white shadow-sm"
            : "text-slate-600 hover:bg-slate-100 hover:text-[#0F172A]"
        )}
      >
        <Icon className="h-4 w-4 shrink-0" />
        {item.title}
      </Link>
    );
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200 lg:translate-x-0 lg:static lg:z-auto",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 shrink-0">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-[#0F172A] flex items-center justify-center text-white">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#0F172A] leading-tight">
                Future Clay Labs
              </p>
              <p className="text-[11px] text-slate-500">FCLMS ERP</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1 text-slate-500 hover:text-[#0F172A]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {visibleItems.map(renderNavItem)}
        </nav>

        <div className="p-4 border-t border-slate-200 text-xs text-slate-400">
          Future Clay Labs • v1.0
        </div>
      </aside>
    </>
  );
}
