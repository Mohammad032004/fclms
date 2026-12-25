import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { FeeRecord } from "@/models/FeeRecord";
import { Student } from "@/models/Student";
import { hasPermission } from "@/lib/permissions";
import { logActivity } from "@/lib/audit";

const createFeeSchema = z.object({
  studentId: z.string().min(10),
  totalFee: z.coerce.number().min(0),
  amountPaid: z.coerce.number().min(1),
  paymentMode: z.enum(["Cash", "Bank Transfer", "UPI", "Card", "Cheque"]),
  transactionRef: z.string().max(100).optional(),
  notes: z.string().max(300).optional(),
});

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasPermission(session.user.role, "finance:view")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await connectDB();
  const records = await FeeRecord.find({}).sort({ paymentDate: -1 }).lean();
  return NextResponse.json({ data: records });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasPermission(session.user.role, "finance:write")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsed = createFeeSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed" }, { status: 400 });
  }

  await connectDB();
  const student = await Student.findById(parsed.data.studentId).lean();
  if (!student) return NextResponse.json({ error: "Student not found" }, { status: 404 });

  const year = new Date().getFullYear();
  const count = await FeeRecord.countDocuments({});
  const receiptNumber = `FCL-RCP-${year}-${String(count + 1).padStart(4, "0")}`;

  const record = await FeeRecord.create({
    receiptNumber,
    studentId: student._id,
    studentName: student.fullName,
    studentCode: student.studentId,
    courseName: student.courseName,
    totalFee: parsed.data.totalFee,
    amountPaid: parsed.data.amountPaid,
    paymentMode: parsed.data.paymentMode,
    transactionRef: parsed.data.transactionRef,
    isGatewayVerified: false, // Manual entry only
    notes: parsed.data.notes,
    recordedBy: session.user.id,
  });

  await logActivity({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "FEE_RECORDED",
    entityType: "FeeRecord",
    entityId: record._id.toString(),
    summary: `Recorded ₹${record.amountPaid} manual payment (${receiptNumber}) for ${record.studentName}`,
  });

  return NextResponse.json({ data: record }, { status: 201 });
}
