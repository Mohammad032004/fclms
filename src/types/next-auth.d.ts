import type { DefaultSession } from "next-auth";
import type { UserRole } from "@/types/roles";

declare module "next-auth" {
  interface User {
    role: UserRole;
    employeeCode?: string;
    mustChangePassword?: boolean;
  }
  interface Session {
    user: {
      id: string;
      role: UserRole;
      employeeCode?: string;
      mustChangePassword?: boolean;
    } & DefaultSession["user"];
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id: string;
    role: UserRole;
    employeeCode?: string;
    mustChangePassword?: boolean;
  }
}
