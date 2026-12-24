export const USER_ROLES = [
  "SUPER_ADMIN",
  "ADMIN",
  "HR_MANAGER",
  "ADMISSION_EXECUTIVE",
  "TRAINER",
  "ACCOUNTANT",
] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const ROLE_LABELS: Record<UserRole, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "Admin",
  HR_MANAGER: "HR Manager",
  ADMISSION_EXECUTIVE: "Admission Executive",
  TRAINER: "Trainer",
  ACCOUNTANT: "Accountant",
};
