import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Student } from "@/models/Student";
import { hasPermission } from "@/lib/permissions";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasPermission(session.user.role, "students:view")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  const status = searchParams.get("status")?.trim();

  const filter: Record<string, unknown> = {};
  if (status && status !== "ALL") filter.status = status;
  if (q) {
    filter.$or = [
      { fullName: { $regex: q, $options: "i" } },
      { studentId: { $regex: q, $options: "i" } },
      { phone: { $regex: q, $options: "i" } },
      { courseName: { $regex: q, $options: "i" } },
    ];
  }

  await connectDB();
  const students = await Student.find(filter)
    .populate("batchId", "name schedule")
    .sort({ admissionDate: -1 })
    .lean();

  return NextResponse.json({ data: students });
}
