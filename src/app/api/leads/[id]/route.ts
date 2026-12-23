import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Lead } from "@/models/Lead";
import { hasPermission } from "@/lib/permissions";
import { updateLeadSchema } from "@/lib/validations/lead";
import { logActivity } from "@/lib/audit";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasPermission(session.user.role, "admissions:write")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid lead ID" }, { status: 400 });
  }

  const body = await req.json();
  const parsed = updateLeadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  await connectDB();
  const lead = await Lead.findById(id);
  if (!lead) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }

  const updates = parsed.data;
  if (updates.status && updates.status !== lead.status) {
    lead.interactions.push({
      note: `Status changed from "${lead.status}" to "${updates.status}".`,
      channel: "System",
      createdBy: new mongoose.Types.ObjectId(session.user.id),
      createdByName: session.user.name ?? "User",
      createdAt: new Date(),
    });
    lead.status = updates.status;
  }

  if (updates.followUpDate !== undefined) {
    lead.followUpDate = updates.followUpDate ? new Date(updates.followUpDate) : undefined;
  }
  if (updates.notes !== undefined) lead.notes = updates.notes;
  if (updates.interestedCourse) lead.interestedCourse = updates.interestedCourse;

  if (updates.interactionNote) {
    lead.interactions.push({
      note: updates.interactionNote,
      channel: updates.interactionChannel ?? "Call",
      createdBy: new mongoose.Types.ObjectId(session.user.id),
      createdByName: session.user.name ?? "User",
      createdAt: new Date(),
    });
  }

  await lead.save();

  await logActivity({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "LEAD_UPDATED",
    entityType: "Lead",
    entityId: lead._id.toString(),
    summary: `Updated lead ${lead.studentName} (Status: ${lead.status})`,
  });

  return NextResponse.json({ data: lead });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasPermission(session.user.role, "admissions:write")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid lead ID" }, { status: 400 });
  }

  await connectDB();
  const lead = await Lead.findByIdAndDelete(id);
  if (!lead) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }

  await logActivity({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "LEAD_DELETED",
    entityType: "Lead",
    entityId: id,
    summary: `Deleted lead ${lead.studentName}`,
  });

  return NextResponse.json({ success: true });
}
