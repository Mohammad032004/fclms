import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Lead } from "@/models/Lead";
import { hasPermission } from "@/lib/permissions";
import { createLeadSchema } from "@/lib/validations/lead";
import { logActivity } from "@/lib/audit";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasPermission(session.user.role, "admissions:view")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  const status = searchParams.get("status")?.trim();
  const source = searchParams.get("source")?.trim();
  const view = searchParams.get("view")?.trim(); // "follow-ups" | "admitted"

  const filter: Record<string, unknown> = {};

  if (status && status !== "ALL") filter.status = status;
  if (source && source !== "ALL") filter.source = source;

  if (view === "follow-ups") {
    filter.followUpDate = { $exists: true, $ne: null };
    filter.status = { $nin: ["Admitted", "Lost", "Not Interested"] };
  } else if (view === "admitted") {
    filter.status = "Admitted";
  }

  if (q) {
    filter.$or = [
      { studentName: { $regex: q, $options: "i" } },
      { phone: { $regex: q, $options: "i" } },
      { email: { $regex: q, $options: "i" } },
      { interestedCourse: { $regex: q, $options: "i" } },
    ];
  }

  await connectDB();
  const leads = await Lead.find(filter)
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();

  return NextResponse.json({ data: leads });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasPermission(session.user.role, "admissions:write")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = createLeadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  await connectDB();
  const data = parsed.data;

  const lead = await Lead.create({
    studentName: data.studentName,
    phone: data.phone,
    email: data.email || undefined,
    age: data.age,
    qualification: data.qualification,
    interestedCourse: data.interestedCourse,
    source: data.source,
    status: data.status,
    followUpDate: data.followUpDate ? new Date(data.followUpDate) : undefined,
    notes: data.notes,
    createdBy: session.user.id,
    assignedTo: session.user.id,
    interactions: [
      {
        note: `Enquiry created via ${data.source}.`,
        channel: "System",
        createdBy: session.user.id,
        createdByName: session.user.name ?? "User",
      },
    ],
  });

  await logActivity({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "LEAD_CREATED",
    entityType: "Lead",
    entityId: lead._id.toString(),
    summary: `Added lead ${lead.studentName} for ${lead.interestedCourse} (${lead.source})`,
  });

  return NextResponse.json({ data: lead }, { status: 201 });
}
