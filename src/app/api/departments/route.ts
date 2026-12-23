import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Department } from "@/models/Department";
import { hasPermission } from "@/lib/permissions";
import { createDepartmentSchema } from "@/lib/validations/employee";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasPermission(session.user.role, "employees:view")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await connectDB();
  const departments = await Department.find({}).sort({ name: 1 }).lean();
  return NextResponse.json({ data: departments });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasPermission(session.user.role, "employees:write")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = createDepartmentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  await connectDB();
  const existing = await Department.findOne({ name: parsed.data.name.trim() });
  if (existing) {
    return NextResponse.json({ error: "Department already exists" }, { status: 409 });
  }

  const dept = await Department.create(parsed.data);
  return NextResponse.json({ data: dept }, { status: 201 });
}
