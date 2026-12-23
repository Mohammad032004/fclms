import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { USER_ROLES } from "@/types/roles";
import { getAssignableRoles, hasPermission } from "@/lib/permissions";
import { logActivity } from "@/lib/audit";

const createUserSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(USER_ROLES),
  employeeCode: z.string().trim().min(3).max(30).optional(),
});

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasPermission(session.user.role, "users:view")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await connectDB();
  const users = await User.find({})
    .select("-passwordHash")
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json({ data: users });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasPermission(session.user.role, "users:create")) {
    return NextResponse.json(
      { error: "Only Super Admin, Admin, and HR Manager can create user credentials." },
      { status: 403 }
    );
  }

  const body = await req.json();
  const parsed = createUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const allowedRoles = getAssignableRoles(session.user.role);
  if (!allowedRoles.includes(parsed.data.role)) {
    return NextResponse.json(
      { error: `Your role (${session.user.role}) cannot create a ${parsed.data.role} account.` },
      { status: 403 }
    );
  }

  await connectDB();
  const email = parsed.data.email.toLowerCase();
  const existing = await User.findOne({ email });
  if (existing) {
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);

  const newUser = await User.create({
    name: parsed.data.name,
    email,
    passwordHash,
    role: parsed.data.role,
    employeeCode: parsed.data.employeeCode,
    mustChangePassword: true,
    createdBy: session.user.id,
  });

  await logActivity({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "USER_CREATED",
    entityType: "User",
    entityId: newUser._id.toString(),
    summary: `Created login credentials for ${newUser.name} (${newUser.role})`,
  });

  return NextResponse.json(
    {
      data: {
        id: newUser._id.toString(),
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        employeeCode: newUser.employeeCode,
        isActive: newUser.isActive,
      },
    },
    { status: 201 }
  );
}
