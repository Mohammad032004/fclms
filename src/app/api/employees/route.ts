import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Employee } from "@/models/Employee";
import { User } from "@/models/User";
import { Activity } from "@/models/Activity";
import { getAssignableRoles, hasPermission } from "@/lib/permissions";
import { createEmployeeSchema } from "@/lib/validations/employee";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasPermission(session.user.role, "employees:view")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  const dept = searchParams.get("department")?.trim();
  const status = searchParams.get("status")?.trim();

  const filter: Record<string, unknown> = {};
  if (dept && dept !== "ALL") filter.departmentName = dept;
  if (status && status !== "ALL") filter.status = status;
  if (q) {
    filter.$or = [
      { fullName: { $regex: q, $options: "i" } },
      { employeeId: { $regex: q, $options: "i" } },
      { email: { $regex: q, $options: "i" } },
      { designation: { $regex: q, $options: "i" } },
    ];
  }

  await connectDB();
  const employees = await Employee.find(filter)
    .populate("userId", "role email isActive")
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json({ data: employees });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasPermission(session.user.role, "employees:write")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = createEmployeeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const data = parsed.data;

  // Validate login creation permissions if requested
  if (data.createLogin) {
    if (!hasPermission(session.user.role, "users:create")) {
      return NextResponse.json(
        { error: "You do not have permission to create login credentials." },
        { status: 403 }
      );
    }
    if (!data.loginRole || !data.loginPassword) {
      return NextResponse.json(
        { error: "Login role and password (min 8 chars) are required to create credentials." },
        { status: 400 }
      );
    }
    const allowedRoles = getAssignableRoles(session.user.role);
    if (!allowedRoles.includes(data.loginRole)) {
      return NextResponse.json(
        { error: `Your role (${session.user.role}) cannot assign role ${data.loginRole}.` },
        { status: 403 }
      );
    }
  }

  await connectDB();
  const email = data.email.toLowerCase();

  const existingEmp = await Employee.findOne({ email });
  if (existingEmp) {
    return NextResponse.json(
      { error: "An employee with this email already exists." },
      { status: 409 }
    );
  }

  const dbSession = await mongoose.startSession();
  try {
    let createdEmployee: unknown = null;

    await dbSession.withTransaction(async () => {
      // Generate next unused FCL-EMP-XXXX across both Employees and Users
      const lastEmployee = await Employee.findOne({ employeeId: /^FCL-EMP-\d+$/ })
        .sort({ employeeId: -1 })
        .select("employeeId")
        .session(dbSession)
        .lean();

      const lastUser = await User.findOne({ employeeCode: /^FCL-EMP-\d+$/ })
        .sort({ employeeCode: -1 })
        .select("employeeCode")
        .session(dbSession)
        .lean();

      const empNum = lastEmployee?.employeeId
        ? parseInt(lastEmployee.employeeId.replace("FCL-EMP-", ""), 10)
        : 0;
      const userNum = lastUser?.employeeCode
        ? parseInt(lastUser.employeeCode.replace("FCL-EMP-", ""), 10)
        : 0;

      const nextNum = Math.max(empNum, userNum) + 1;
      const employeeId = `FCL-EMP-${String(nextNum).padStart(4, "0")}`;

      let userId: mongoose.Types.ObjectId | undefined;
      if (data.createLogin && data.loginRole && data.loginPassword) {
        const existingUser = await User.findOne({ email }).session(dbSession);
        if (existingUser) {
          throw new Error("USER_EXISTS");
        }
        const passwordHash = await bcrypt.hash(data.loginPassword, 12);
        const [newUser] = await User.create(
          [
            {
              name: data.fullName,
              email,
              passwordHash,
              role: data.loginRole,
              employeeCode: employeeId,
              mustChangePassword: true,
              createdBy: new mongoose.Types.ObjectId(session.user.id),
            },
          ],
          { session: dbSession }
        );
        userId = newUser._id as mongoose.Types.ObjectId;
      }

      const [employee] = await Employee.create(
        [
          {
            employeeId,
            userId,
            fullName: data.fullName,
            email,
            phone: data.phone,
            departmentName: data.departmentName,
            designation: data.designation,
            joiningDate: data.joiningDate ? new Date(data.joiningDate) : new Date(),
            employmentType: data.employmentType,
            salary: data.salary,
            address: data.address,
            emergencyContactName: data.emergencyContactName,
            emergencyContactPhone: data.emergencyContactPhone,
            createdBy: new mongoose.Types.ObjectId(session.user.id),
          },
        ],
        { session: dbSession }
      );

      await Activity.create(
        [
          {
            actorId: new mongoose.Types.ObjectId(session.user.id),
            actorRole: session.user.role,
            action: "EMPLOYEE_CREATED",
            entityType: "Employee",
            entityId: employee._id.toString(),
            summary: `Added employee ${employee.fullName} (${employeeId})${
              userId ? ` with login account (${data.loginRole})` : ""
            }`,
          },
        ],
        { session: dbSession }
      );

      createdEmployee = employee;
    });

    return NextResponse.json({ data: createdEmployee }, { status: 201 });
  } catch (err: unknown) {
    if (err instanceof Error && err.message === "USER_EXISTS") {
      return NextResponse.json(
        { error: "A login account with this email already exists." },
        { status: 409 }
      );
    }
    console.error("Create employee error:", err);
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Failed to create employee.",
      },
      { status: 500 }
    );
  } finally {
    await dbSession.endSession();
  }
}
