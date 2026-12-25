import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { LeaveRequest } from "@/models/LeaveRequest";
import { hasPermission } from "@/lib/permissions";
import { logActivity } from "@/lib/audit";

const createLeaveSchema = z.object({
  leaveType: z.enum(["Casual", "Sick", "Paid", "Unpaid"]),
  startDate: z.string().min(4),
  endDate: z.string().min(4),
  reason: z.string().min(3).max(500),
});

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  const canApprove = hasPermission(session.user.role, "leaves:approve");
  const filter = canApprove ? {} : { userId: session.user.id };

  const leaves = await LeaveRequest.find(filter).sort({ createdAt: -1 }).lean();
  return NextResponse.json({ data: leaves, canApprove });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = createLeaveSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed" }, { status: 400 });
  }

  await connectDB();
  const leave = await LeaveRequest.create({
    userId: session.user.id,
    employeeName: session.user.name ?? "Employee",
    employeeCode: session.user.employeeCode,
    leaveType: parsed.data.leaveType,
    startDate: new Date(parsed.data.startDate),
    endDate: new Date(parsed.data.endDate),
    reason: parsed.data.reason,
  });

  await logActivity({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "LEAVE_APPLIED",
    entityType: "LeaveRequest",
    entityId: leave._id.toString(),
    summary: `${leave.employeeName} applied for ${leave.leaveType} leave`,
  });

  return NextResponse.json({ data: leave }, { status: 201 });
}
