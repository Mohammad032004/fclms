import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import mongoose from "mongoose";
import { ArrowLeft, Mail, Phone, BookOpen, Calendar } from "lucide-react";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Student } from "@/models/Student";
import { hasPermission } from "@/lib/permissions";
import { formatDateIST } from "@/lib/utils";

export default async function StudentProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!hasPermission(session.user.role, "students:view")) redirect("/dashboard");

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) notFound();

  await connectDB();
  const student = await Student.findById(id).lean();
  if (!student) notFound();

  return (
    <div className="max-w-4xl space-y-5">
      <div className="flex items-center gap-3">
        <Link
          href="/students"
          className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-semibold text-[#0F172A]">{student.fullName}</h1>
          <p className="text-sm text-slate-500">
            {student.studentId} • {student.status}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h2 className="text-sm font-semibold text-[#0F172A]">Contact Information</h2>
          <p className="text-sm text-slate-700 flex items-center gap-2">
            <Phone className="h-4 w-4 text-slate-400" /> {student.phone}
          </p>
          <p className="text-sm text-slate-700 flex items-center gap-2">
            <Mail className="h-4 w-4 text-slate-400" /> {student.email || "Not provided"}
          </p>
          <p className="text-sm text-slate-700">
            Qualification: <span className="font-medium">{student.qualification || "—"}</span>
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h2 className="text-sm font-semibold text-[#0F172A]">Enrollment Details</h2>
          <p className="text-sm text-slate-700 flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-slate-400" /> {student.courseName}
          </p>
          <p className="text-sm text-slate-700 flex items-center gap-2">
            <Calendar className="h-4 w-4 text-slate-400" /> Admitted {formatDateIST(student.admissionDate)}
          </p>
        </div>
      </div>
    </div>
  );
}
