import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import mongoose from "mongoose";
import { ShieldCheck, Loader2 } from "lucide-react";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { FeeRecord } from "@/models/FeeRecord";
import { hasPermission } from "@/lib/permissions";
import { formatDateIST, formatINR } from "@/lib/utils";
import { PrintReceiptButton } from "@/components/modules/finance/PrintReceiptButton";

async function ReceiptContent({ id }: { id: string }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!hasPermission(session.user.role, "finance:view")) {
    redirect("/dashboard");
  }

  if (!mongoose.Types.ObjectId.isValid(id)) notFound();

  await connectDB();
  const record = await FeeRecord.findById(id)
    .populate("recordedBy", "name email")
    .lean();

  if (!record) notFound();

  const balanceDue = Math.max(0, record.totalFee - record.amountPaid);
  const recorder = record.recordedBy as unknown as { name?: string; email?: string } | null;

  return (
    <div className="py-2">
      <PrintReceiptButton />

      {/* Printable A4 Sheet */}
      <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-xl p-8 sm:p-10 shadow-xs print:shadow-none print:border-0 print:rounded-none print:p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-slate-200 pb-6">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-lg bg-[#0F172A] flex items-center justify-center text-white shrink-0">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#0F172A] tracking-tight">
                Future Clay Labs
              </h1>
              <p className="text-xs text-slate-500">
                AI, IoT & Robotics Education & Training
              </p>
            </div>
          </div>

          <div className="sm:text-right">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              Fee Payment Receipt
            </p>
            <p className="text-lg font-semibold text-[#0F172A] mt-0.5">
              {record.receiptNumber}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              Date: {formatDateIST(record.paymentDate)}
            </p>
          </div>
        </div>

        {/* Student & Payment Metadata */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-b border-slate-200 text-sm">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Student Details
            </p>
            <p className="font-semibold text-[#0F172A]">{record.studentName}</p>
            <p className="text-slate-600">Student ID: {record.studentCode}</p>
            <p className="text-slate-600">Course: {record.courseName}</p>
          </div>

          <div className="space-y-1.5 sm:text-right">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Payment Info
            </p>
            <p className="text-slate-700">
              Mode: <span className="font-medium text-[#0F172A]">{record.paymentMode}</span>
            </p>
            <p className="text-slate-700">
              Ref:{" "}
              <span className="font-medium text-[#0F172A]">
                {record.transactionRef || "N/A"}
              </span>
            </p>
            <p className="text-slate-700">
              Status:{" "}
              <span
                className={
                  record.isGatewayVerified
                    ? "font-medium text-emerald-700"
                    : "font-medium text-amber-700"
                }
              >
                {record.isGatewayVerified ? "Gateway Verified" : "Manual Entry (Unverified)"}
              </span>
            </p>
          </div>
        </div>

        {/* Fee Breakdown Table */}
        <div className="py-6">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                <th className="py-2.5">Description</th>
                <th className="py-2.5 text-right">Amount (INR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="py-3 text-[#0F172A]">
                  <p className="font-medium">{record.courseName}</p>
                  <p className="text-xs text-slate-500">Total course fee</p>
                </td>
                <td className="py-3 text-right text-slate-700">
                  {formatINR(record.totalFee)}
                </td>
              </tr>
              <tr>
                <td className="py-3 text-[#0F172A]">
                  <p className="font-medium">Amount Received (This Receipt)</p>
                  <p className="text-xs text-slate-500">
                    Paid via {record.paymentMode}
                    {record.transactionRef ? ` (${record.transactionRef})` : ""}
                  </p>
                </td>
                <td className="py-3 text-right font-semibold text-emerald-700">
                  {formatINR(record.amountPaid)}
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-[#0F172A]">
                <td className="pt-3 font-semibold text-[#0F172A]">
                  Remaining Balance (vs. Receipt Total)
                </td>
                <td className="pt-3 text-right font-bold text-[#0F172A]">
                  {formatINR(balanceDue)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {record.notes && (
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-600 mb-6">
            <span className="font-semibold text-[#0F172A]">Notes: </span>
            {record.notes}
          </div>
        )}

        {/* Footer */}
        <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-xs text-slate-500">
          <div>
            <p>
              Recorded by:{" "}
              <span className="font-medium text-slate-700">
                {recorder?.name || "Authorized Staff"}
              </span>
            </p>
            <p className="mt-1">
              This is a computer-generated receipt from Future Clay Labs Management System (FCLMS).
            </p>
          </div>
          <div className="sm:text-right">
            <div className="w-40 border-b border-slate-300 mb-1 sm:ml-auto" />
            <p className="font-medium text-slate-700">Authorized Signatory</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default async function FeeReceiptPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <div className="bg-white border border-slate-200 rounded-xl p-12 flex justify-center gap-2 text-sm text-slate-500 max-w-3xl mx-auto">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading receipt...
        </div>
      }
    >
      <ReceiptContent id={id} />
    </Suspense>
  );
}
