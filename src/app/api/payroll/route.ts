import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { SalaryRecord } from "@/models/SalaryRecord";
import { Employee } from "@/models/Employee";
import { hasPermission } from "@/lib/permissions";
import { logActivity } from "@/lib/audit";

const createPayrollSchema = z.object({
  employeeId: z.string().min(10),
  month: z.coerce.number().int().min(1).max(12),
  year: z.coerce.number().int().min(2020).max(2100),
  allowances: z.coerce.number().min(0).default(0),
  deductions: z.coerce.number().min(0).default(0),
  status: z.enum(["Pending", "Paid"]).default("Pending"),
  notes: z.string().max(300).optional(),
});

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasPermission(session.user.role, "payroll:view")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await connectDB();
  const records = await SalaryRecord.find({}).sort({ year: -1, month: -1, createdAt: -1 }).lean();
  return NextResponse.json({ data: records });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasPermission(session.user.role, "payroll:write")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsed = createPayrollSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed" }, { status: 400 });
  }

  await connectDB();
  const emp = await Employee.findById(parsed.data.employeeId).lean();
  if (!emp) return NextResponse.json({ error: "Employee not found" }, { status: 404 });

  const exists = await SalaryRecord.findOne({
    employeeId: emp._id,
    month: parsed.data.month,
    year: parsed.data.year,
  });
  if (exists) {
    return NextResponse.json(
      { error: "Payroll record already exists for this employee and month." },
      { status: 409 }
    );
  }

  const netPay = Math.max(0, emp.salary + parsed.data.allowances - parsed.data.deductions);

  const record = await SalaryRecord.create({
    employeeId: emp._id,
    employeeName: emp.fullName,
    employeeCode: emp.employeeId,
    month: parsed.data.month,
    year: parsed.data.year,
    baseSalary: emp.salary,
    allowances: parsed.data.allowances,
    deductions: parsed.data.deductions,
    netPay,
    status: parsed.data.status,
    paidAt: parsed.data.status === "Paid" ? new Date() : undefined,
    notes: parsed.data.notes,
    createdBy: session.user.id,
  });

  await logActivity({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "PAYROLL_CREATED",
    entityType: "SalaryRecord",
    entityId: record._id.toString(),
    summary: `Generated payroll for ${emp.fullName} (${parsed.data.month}/${parsed.data.year}) — ₹${netPay}`,
  });

  return NextResponse.json({ data: record }, { status: 201 });
}
