import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Lead } from "@/models/Lead";
import { Student } from "@/models/Student";
import { Activity } from "@/models/Activity";
import { hasPermission } from "@/lib/permissions";

export async function POST(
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
  const dbSession = await mongoose.startSession();

  try {
    let createdStudent: unknown = null;

    await dbSession.withTransaction(async () => {
      const lead = await Lead.findById(id).session(dbSession);
      if (!lead) {
        throw new Error("NOT_FOUND");
      }
      if (lead.convertedStudentId || lead.status === "Admitted") {
        throw new Error("ALREADY_CONVERTED");
      }

      const year = new Date().getFullYear();
      const count = await Student.countDocuments({}).session(dbSession);
      const studentId = `FCL-STU-${year}-${String(count + 1).padStart(4, "0")}`;

      const [student] = await Student.create(
        [
          {
            studentId,
            leadId: lead._id,
            fullName: lead.studentName,
            phone: lead.phone,
            email: lead.email,
            age: lead.age,
            qualification: lead.qualification,
            courseName: lead.interestedCourse,
            admissionDate: new Date(),
            status: "Active",
            createdBy: new mongoose.Types.ObjectId(session.user.id),
          },
        ],
        { session: dbSession }
      );

      lead.status = "Admitted";
      lead.convertedStudentId = student._id as mongoose.Types.ObjectId;
      lead.interactions.push({
        note: `Converted to Student (${studentId}).`,
        channel: "System",
        createdBy: new mongoose.Types.ObjectId(session.user.id),
        createdByName: session.user.name ?? "User",
        createdAt: new Date(),
      });
      await lead.save({ session: dbSession });

      await Activity.create(
        [
          {
            actorId: new mongoose.Types.ObjectId(session.user.id),
            actorRole: session.user.role,
            action: "LEAD_CONVERTED",
            entityType: "Student",
            entityId: student._id.toString(),
            summary: `Converted lead ${lead.studentName} to Student ${studentId}`,
          },
        ],
        { session: dbSession }
      );

      createdStudent = student;
    });

    return NextResponse.json({ data: createdStudent }, { status: 201 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "NOT_FOUND") {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }
    if (msg === "ALREADY_CONVERTED") {
      return NextResponse.json({ error: "Lead is already admitted." }, { status: 409 });
    }
    console.error("Lead conversion failed:", err);
    return NextResponse.json({ error: "Conversion failed." }, { status: 500 });
  } finally {
    await dbSession.endSession();
  }
}
