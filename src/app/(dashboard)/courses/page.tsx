"use client";

import { useEffect, useState } from "react";
import { Plus, Loader2, X, BookOpen } from "lucide-react";
import { formatINR } from "@/lib/utils";

const CATEGORIES = [
  "Artificial Intelligence",
  "Internet of Things",
  "Robotics",
  "Machine Learning",
  "Programming",
  "Other Technical Courses",
];

interface CourseRow {
  _id: string;
  code: string;
  title: string;
  category: string;
  duration: string;
  feeAmount: number;
  description?: string;
}

export default function CoursesPage() {
  const [courses, setCourses] = useState<CourseRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    code: "",
    title: "",
    category: "Artificial Intelligence",
    duration: "12 Weeks",
    feeAmount: "",
    description: "",
  });

  async function load() {
    setLoading(true);
    const res = await fetch("/api/courses");
    const json = await res.json();
    setCourses(json.data || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const res = await fetch("/api/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, feeAmount: Number(form.feeAmount || 0) }),
    });
    const json = await res.json();
    setSubmitting(false);
    if (!res.ok) {
      setError(json.error || "Failed to create course");
      return;
    }
    setShowModal(false);
    setForm({ code: "", title: "", category: "Artificial Intelligence", duration: "12 Weeks", feeAmount: "", description: "" });
    load();
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#0F172A]">Courses</h1>
          <p className="text-sm text-slate-500">Manage AI, IoT, Robotics, and technical training programs.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium px-3.5 py-2"
        >
          <Plus className="h-4 w-4" /> Add Course
        </button>
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 flex items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading courses...
        </div>
      ) : courses.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-sm text-slate-500">
          No courses created yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map((c) => (
            <div key={c._id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <div className="flex items-start justify-between">
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-blue-50 text-[#1E3A8A] border border-blue-200">
                  {c.category}
                </span>
                <BookOpen className="h-4 w-4 text-slate-400" />
              </div>
              <div>
                <h3 className="font-semibold text-[#0F172A]">{c.title}</h3>
                <p className="text-xs text-slate-500">{c.code} • {c.duration}</p>
              </div>
              {c.description && <p className="text-xs text-slate-600 line-clamp-2">{c.description}</p>}
              <p className="text-sm font-semibold text-[#0F172A] pt-1">{formatINR(c.feeAmount)}</p>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-[#0F172A]">Add Course</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>
            {error && <p className="text-xs text-red-600 mb-3">{error}</p>}
            <form onSubmit={handleSubmit} className="space-y-3">
              <input required placeholder="Course Code (e.g. FCL-AI-101)" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input required placeholder="Course Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white">
                {CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input required placeholder="Duration" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <input required type="number" min={0} placeholder="Fee (INR)" value={form.feeAmount} onChange={(e) => setForm({ ...form, feeAmount: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <textarea rows={2} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">Cancel</button>
                <button type="submit" disabled={submitting} className="rounded-lg bg-[#2563EB] text-white px-4 py-2 text-sm font-medium disabled:opacity-60">Save Course</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
