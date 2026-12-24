import type { UserRole } from "@/types/roles";

export type AppPermission =
  | "users:create"
  | "users:view"
  | "admissions:view"
  | "admissions:write"
  | "seminars:view"
  | "seminars:write"
  | "students:view"
  | "students:write"
  | "courses:view"
  | "courses:write"
  | "employees:view"
  | "employees:write"
  | "attendance:employee"
  | "attendance:student"
  | "leaves:approve"
  | "finance:view"
  | "finance:write"
  | "payroll:view"
  | "payroll:write"
  | "reports:view"
  | "settings:manage";

export const ROLE_PERMISSIONS: Record<UserRole, AppPermission[]> = {
  SUPER_ADMIN: [
    "users:create", "users:view", "admissions:view", "admissions:write",
    "seminars:view", "seminars:write", "students:view", "students:write",
    "courses:view", "courses:write", "employees:view", "employees:write",
    "attendance:employee", "attendance:student", "leaves:approve",
    "finance:view", "finance:write", "payroll:view", "payroll:write",
    "reports:view", "settings:manage",
  ],
  ADMIN: [
    "users:create", "users:view", "admissions:view", "admissions:write",
    "seminars:view", "seminars:write", "students:view", "students:write",
    "courses:view", "courses:write", "employees:view", "employees:write",
    "attendance:employee", "attendance:student", "leaves:approve",
    "finance:view", "finance:write", "payroll:view", "reports:view",
  ],
  HR_MANAGER: [
    "users:create", "users:view", "employees:view", "employees:write",
    "attendance:employee", "leaves:approve", "payroll:view", "reports:view",
  ],
  ADMISSION_EXECUTIVE: [
    "admissions:view", "admissions:write", "seminars:view", "seminars:write",
    "students:view", "students:write", "courses:view", "reports:view",
  ],
  TRAINER: [
    "students:view", "courses:view", "attendance:student", "reports:view",
  ],
  ACCOUNTANT: [
    "students:view", "courses:view", "finance:view", "finance:write",
    "payroll:view", "payroll:write", "reports:view",
  ],
};

export function hasPermission(role: UserRole, permission: AppPermission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

/**
 * Only Super Admin, Admin, and HR Manager can create login IDs/passwords.
 * HR Managers cannot create SUPER_ADMIN or ADMIN accounts.
 */
export function getAssignableRoles(actorRole: UserRole): UserRole[] {
  if (actorRole === "SUPER_ADMIN") {
    return ["SUPER_ADMIN", "ADMIN", "HR_MANAGER", "ADMISSION_EXECUTIVE", "TRAINER", "ACCOUNTANT"];
  }
  if (actorRole === "ADMIN") {
    return ["HR_MANAGER", "ADMISSION_EXECUTIVE", "TRAINER", "ACCOUNTANT"];
  }
  if (actorRole === "HR_MANAGER") {
    return ["ADMISSION_EXECUTIVE", "TRAINER", "ACCOUNTANT"];
  }
  return [];
}
