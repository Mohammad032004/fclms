import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Course, COURSE_CATEGORIES } from "@/models/Course";
import { hasPermission } from "@/lib/permissions";
import { logActivity } from "@/lib/audit";

const createCourseSchema = z.object({
  code: z.string().min(3).max(20),
  title: z.string().min(3).max(120),
  category: z.enum(COURSE_CATEGORIES),
  duration: z.string().min(2).max(50),
  feeAmount: z.coerce.number().min(0),
  description: z.string().max(1000).optional(),
});

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasPermission(session.user.role, "courses:view")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await connectDB();
  const courses = await Course.find({}).sort({ createdAt: -1 }).lean();
  return NextResponse.json({ data: courses });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasPermission(session.user.role, "courses:write")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsed = createCourseSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  await connectDB();
  const code = parsed.data.code.toUpperCase();
  if (await Course.findOne({ code })) {
    return NextResponse.json({ error: "Course code already exists." }, { status: 409 });
  }

  const course = await Course.create({
    ...parsed.data,
    code,
    createdBy: session.user.id,
  });

  await logActivity({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "COURSE_CREATED",
    entityType: "Course",
    entityId: course._id.toString(),
    summary: `Created course ${course.title} (${course.code})`,
  });

  return NextResponse.json({ data: course }, { status: 201 });
}
