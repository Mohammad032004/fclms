import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Lead } from "@/models/Lead";
import { Student } from "@/models/Student";
import { Employee } from "@/models/Employee";
import { FeeRecord } from "@/models/FeeRecord";
import { SalaryRecord } from "@/models/SalaryRecord";
import { Attendance } from "@/models/Attendance";
import { hasPermission } from "@/lib/permissions";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasPermission(session.user.role, "reports:view")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  const dateFilter: Record<string, Date> = {};
  if (from) dateFilter.$gte = new Date(from);
  if (to) {
    const end = new Date(to);
    end.setHours(23, 59, 59, 999);
    dateFilter.$lte = end;
  }
  const hasDate = Object.keys(dateFilter).length > 0;

  await connectDB();

  const [
    totalLeads,
    admittedLeads,
    leadsBySource,
    leadsByStatus,
    totalStudents,
    totalEmployees,
    feeStats,
    payrollStats,
    attendanceStats,
  ] = await Promise.all([
    Lead.countDocuments(hasDate ? { createdAt: dateFilter } : {}),
    Lead.countDocuments({
      status: "Admitted",
      ...(hasDate ? { createdAt: dateFilter } : {}),
    }),
    Lead.aggregate([
      ...(hasDate ? [{ $match: { createdAt: dateFilter } }] : []),
      { $group: { _id: "$source", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Lead.aggregate([
      ...(hasDate ? [{ $match: { createdAt: dateFilter } }] : []),
      { $group: { _id: "$status", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Student.countDocuments(hasDate ? { admissionDate: dateFilter } : {}),
    Employee.countDocuments({ status: "Active" }),
    FeeRecord.aggregate([
      ...(hasDate ? [{ $match: { paymentDate: dateFilter } }] : []),
      {
        $group: {
          _id: null,
          totalCollected: { $sum: "$amountPaid" },
          totalBilled: { $sum: "$totalFee" },
          count: { $sum: 1 },
        },
      },
    ]),
    SalaryRecord.aggregate([
      {
        $group: {
          _id: "$status",
          totalNetPay: { $sum: "$netPay" },
          count: { $sum: 1 },
        },
      },
    ]),
    Attendance.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
  ]);

  const conversionRate =
    totalLeads > 0 ? Math.round((admittedLeads / totalLeads) * 100) : 0;

  return NextResponse.json({
    data: {
      summary: {
        totalLeads,
        admittedLeads,
        conversionRate,
        totalStudents,
        totalEmployees,
        totalCollected: feeStats[0]?.totalCollected ?? 0,
        totalBilled: feeStats[0]?.totalBilled ?? 0,
        receiptCount: feeStats[0]?.count ?? 0,
      },
      leadsBySource: leadsBySource.map((s) => ({ name: s._id || "Unknown", count: s.count })),
      leadsByStatus: leadsByStatus.map((s) => ({ name: s._id || "Unknown", count: s.count })),
      payrollStats: payrollStats.map((p) => ({
        status: p._id,
        totalNetPay: p.totalNetPay,
        count: p.count,
      })),
      attendanceStats: attendanceStats.map((a) => ({ status: a._id, count: a.count })),
    },
  });
}
