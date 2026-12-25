import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Batch } from "@/models/Batch";
import { hasPermission } from "@/lib/permissions";
import { logActivity } from "@/lib/audit";

const createBatchSchema = z.object({
  name: z.string().min(2).max(100),
  courseId: z.string().min(10),
  trainerId: z.string().optional().or(z.literal("")),
  schedule: z.string().min(3).max(120),
  startDate: z.string().min(4),
  capacity: z.coerce.number().int().min(1),
  status: z.enum(["Upcoming", "Ongoing", "Completed", "Cancelled"]).default("Upcoming"),
});

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasPermission(session.user.role, "courses:view")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await connectDB();
  const batches = await Batch.find({})
    .populate("courseId", "title code")
    .populate("trainerId", "fullName employeeId")
    .sort({ startDate: -1 })
    .lean();

  return NextResponse.json({ data: batches });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasPermission(session.user.role, "courses:write")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsed = createBatchSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  await connectDB();
  const batch = await Batch.create({
    name: parsed.data.name,
    courseId: parsed.data.courseId,
    trainerId: parsed.data.trainerId || undefined,
    schedule: parsed.data.schedule,
    startDate: new Date(parsed.data.startDate),
    capacity: parsed.data.capacity,
    status: parsed.data.status,
    createdBy: session.user.id,
  });

  await logActivity({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "BATCH_CREATED",
    entityType: "Batch",
    entityId: batch._id.toString(),
    summary: `Created batch ${batch.name}`,
  });

  return NextResponse.json({ data: batch }, { status: 201 });
}
