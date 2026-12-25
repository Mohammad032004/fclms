import { NextResponse } from "next/server";
import { z } from "zod";
import mongoose from "mongoose";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { LeaveRequest } from "@/models/LeaveRequest";
import { hasPermission } from "@/lib/permissions";
import { logActivity } from "@/lib/audit";

const reviewSchema = z.object({
  status: z.enum(["Approved", "Rejected"]),
  reviewNote: z.string().max(300).optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasPermission(session.user.role, "leaves:approve")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid leave ID" }, { status: 400 });
  }

  const parsed = reviewSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed" }, { status: 400 });
  }

  await connectDB();
  const leave = await LeaveRequest.findByIdAndUpdate(
    id,
    {
      status: parsed.data.status,
      reviewNote: parsed.data.reviewNote,
      reviewedBy: session.user.id,
      reviewedAt: new Date(),
    },
    { new: true }
  );

  if (!leave) return NextResponse.json({ error: "Leave request not found" }, { status: 404 });

  await logActivity({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: `LEAVE_${parsed.data.status.toUpperCase()}`,
    entityType: "LeaveRequest",
    entityId: id,
    summary: `${parsed.data.status} leave request for ${leave.employeeName}`,
  });

  return NextResponse.json({ data: leave });
}
