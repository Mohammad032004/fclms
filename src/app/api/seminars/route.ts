import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Seminar } from "@/models/Seminar";
import { Lead } from "@/models/Lead";
import { hasPermission } from "@/lib/permissions";
import { logActivity } from "@/lib/audit";

const createSeminarSchema = z.object({
  institutionName: z.string().min(2).max(150),
  location: z.string().min(2).max(150),
  eventDate: z.string().min(4),
  attendeesCount: z.coerce.number().int().min(0).default(0),
  notes: z.string().max(1000).optional(),
});

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasPermission(session.user.role, "seminars:view")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await connectDB();
  const seminars = await Seminar.find({}).sort({ eventDate: -1 }).lean();

  // Compute linked lead & admission counts
  const enriched = await Promise.all(
    seminars.map(async (sem) => {
      const [leadsGenerated, admissionsGenerated] = await Promise.all([
        Lead.countDocuments({ seminarId: sem._id }),
        Lead.countDocuments({ seminarId: sem._id, status: "Admitted" }),
      ]);
      const conversionRate =
        leadsGenerated > 0 ? Math.round((admissionsGenerated / leadsGenerated) * 100) : 0;

      return { ...sem, leadsGenerated, admissionsGenerated, conversionRate };
    })
  );

  return NextResponse.json({ data: enriched });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasPermission(session.user.role, "seminars:write")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsed = createSeminarSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  await connectDB();
  const count = await Seminar.countDocuments({});
  const eventCode = `FCL-SEM-${String(count + 1).padStart(3, "0")}`;

  const seminar = await Seminar.create({
    eventCode,
    institutionName: parsed.data.institutionName,
    location: parsed.data.location,
    eventDate: new Date(parsed.data.eventDate),
    attendeesCount: parsed.data.attendeesCount,
    notes: parsed.data.notes,
    createdBy: session.user.id,
  });

  await logActivity({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "SEMINAR_CREATED",
    entityType: "Seminar",
    entityId: seminar._id.toString(),
    summary: `Created seminar at ${seminar.institutionName} (${eventCode})`,
  });

  return NextResponse.json({ data: seminar }, { status: 201 });
}
