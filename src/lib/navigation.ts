import type { AppPermission } from "@/lib/permissions";

export interface NavItem {
  title: string;
  href: string;
  icon: string;
  permission?: AppPermission; // Omit = visible to all logged-in roles
  children?: { title: string; href: string; permission?: AppPermission }[];
}

export const SIDEBAR_NAV: NavItem[] = [
  { title: "Dashboard", href: "/dashboard", icon: "LayoutDashboard" },
  {
    title: "Admissions",
    href: "/admissions",
    icon: "UserPlus",
    permission: "admissions:view",
    children: [
      { title: "All Leads", href: "/admissions" },
      { title: "New Enquiry", href: "/admissions/new", permission: "admissions:write" },
      { title: "Follow-ups", href: "/admissions/follow-ups" },
      { title: "Admitted Students", href: "/admissions/admitted" },
    ],
  },
  { title: "Students", href: "/students", icon: "GraduationCap", permission: "students:view" },
  { title: "Courses", href: "/courses", icon: "BookOpen", permission: "courses:view" },
  { title: "Batches", href: "/batches", icon: "Layers", permission: "courses:view" },
  { title: "Seminars & Campaigns", href: "/seminars", icon: "Megaphone", permission: "seminars:view" },
  { title: "Employees", href: "/employees", icon: "Users", permission: "employees:view" },
  { title: "Attendance", href: "/attendance", icon: "CalendarCheck" },
  { title: "Leave Management", href: "/leaves", icon: "CalendarOff" },
  { title: "Finance", href: "/finance", icon: "IndianRupee", permission: "finance:view" },
  { title: "Payroll", href: "/payroll", icon: "Wallet", permission: "payroll:view" },
  { title: "Reports", href: "/reports", icon: "BarChart3", permission: "reports:view" },
  { title: "Settings", href: "/settings", icon: "Settings", permission: "settings:manage" },
];
