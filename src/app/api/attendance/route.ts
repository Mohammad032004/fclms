import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Attendance, ATTENDANCE_STATUSES } from "@/models/Attendance";
import { hasPermission } from "@/lib/permissions";
import { logActivity } from "@/lib/audit";

const markSchema = z.object({
  entityType: z.enum(["employee", "student"]),
  dateKey: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  records: z.array(
    z.object({
      entityId: z.string().min(10),
      entityName: z.string().min(1),
      entityCode: z.string().min(1),
      status: z.enum(ATTENDANCE_STATUSES),
      remarks: z.string().max(200).optional(),
    })
  ),
});

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const entityType = searchParams.get("entityType") === "student" ? "student" : "employee";
  const dateKey = searchParams.get("dateKey") || new Date().toISOString().slice(0, 10);

  await connectDB();
  const records = await Attendance.find({ entityType, dateKey }).lean();
  return NextResponse.json({ data: records });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = markSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed" }, { status: 400 });
  }

  const perm =
    parsed.data.entityType === "employee" ? "attendance:employee" : "attendance:student";
  if (!hasPermission(session.user.role, perm)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await connectDB();
  const ops = parsed.data.records.map((r) => ({
    updateOne: {
      filter: {
        entityType: parsed.data.entityType,
        entityId: r.entityId,
        dateKey: parsed.data.dateKey,
      },
      update: {
        $set: {
          entityName: r.entityName,
          entityCode: r.entityCode,
          status: r.status,
          remarks: r.remarks,
          markedBy: session.user.id,
        },
      },
      upsert: true,
    },
  }));

  if (ops.length > 0) {
    await Attendance.bulkWrite(ops);
  }

  await logActivity({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "ATTENDANCE_MARKED",
    entityType: "Attendance",
    summary: `Marked ${parsed.data.entityType} attendance for ${parsed.data.dateKey} (${ops.length} records)`,
  });

  return NextResponse.json({ success: true, count: ops.length });
}
