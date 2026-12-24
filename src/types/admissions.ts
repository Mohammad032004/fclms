export const LEAD_STATUSES = [
  "New Enquiry",
  "Contacted",
  "Follow-up",
  "Interested",
  "Admitted",
  "Not Interested",
  "Lost",
  "On Hold",
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const LEAD_SOURCES = [
  "School Seminar",
  "College Seminar",
  "Website",
  "Social Media",
  "Referral",
  "Walk-in",
  "Other Campaigns",
] as const;

export type LeadSource = (typeof LEAD_SOURCES)[number];

export const LEAD_STATUS_COLORS: Record<LeadStatus, string> = {
  "New Enquiry": "bg-blue-50 text-[#1E3A8A] border-blue-200",
  Contacted: "bg-sky-50 text-sky-700 border-sky-200",
  "Follow-up": "bg-amber-50 text-amber-700 border-amber-200",
  Interested: "bg-indigo-50 text-indigo-700 border-indigo-200",
  Admitted: "bg-emerald-50 text-emerald-700 border-emerald-200",
  "Not Interested": "bg-slate-100 text-slate-600 border-slate-200",
  Lost: "bg-red-50 text-red-700 border-red-200",
  "On Hold": "bg-purple-50 text-purple-700 border-purple-200",
};
