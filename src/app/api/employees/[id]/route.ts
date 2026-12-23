import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Employee } from "@/models/Employee";
import { hasPermission } from "@/lib/permissions";
import { updateEmployeeSchema } from "@/lib/validations/employee";
import { logActivity } from "@/lib/audit";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasPermission(session.user.role, "employees:view")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid employee ID" }, { status: 400 });
  }

  await connectDB();
  const employee = await Employee.findById(id)
    .populate("userId", "role email isActive lastLoginAt")
    .lean();

  if (!employee) {
    return NextResponse.json({ error: "Employee not found" }, { status: 404 });
  }

  return NextResponse.json({ data: employee });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasPermission(session.user.role, "employees:write")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid employee ID" }, { status: 400 });
  }

  const body = await req.json();
  const parsed = updateEmployeeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  await connectDB();
  const employee = await Employee.findByIdAndUpdate(id, parsed.data, { new: true });
  if (!employee) {
    return NextResponse.json({ error: "Employee not found" }, { status: 404 });
  }

  await logActivity({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "EMPLOYEE_UPDATED",
    entityType: "Employee",
    entityId: id,
    summary: `Updated employee ${employee.fullName} (${employee.employeeId})`,
  });

  return NextResponse.json({ data: employee });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasPermission(session.user.role, "employees:write")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid employee ID" }, { status: 400 });
  }

  await connectDB();
  const employee = await Employee.findByIdAndDelete(id);
  if (!employee) {
    return NextResponse.json({ error: "Employee not found" }, { status: 404 });
  }

  await logActivity({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "EMPLOYEE_DELETED",
    entityType: "Employee",
    entityId: id,
    summary: `Deleted employee ${employee.fullName} (${employee.employeeId})`,
  });

  return NextResponse.json({ success: true });
}
