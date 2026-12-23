import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getAssignableRoles, hasPermission } from "@/lib/permissions";
import { EmployeesDirectory } from "@/components/modules/employees/EmployeesDirectory";

export default async function EmployeesPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!hasPermission(session.user.role, "employees:view")) {
    redirect("/dashboard");
  }

  return (
    <EmployeesDirectory
      canCreateUsers={hasPermission(session.user.role, "users:create")}
      assignableRoles={getAssignableRoles(session.user.role)}
    />
  );
}
