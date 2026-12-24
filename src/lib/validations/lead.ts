import { z } from "zod";
import { LEAD_SOURCES, LEAD_STATUSES } from "@/types/admissions";

export const createLeadSchema = z.object({
  studentName: z.string().min(2, "Student name is required").max(120),
  phone: z.string().min(7, "Valid phone number is required").max(20),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  age: z.coerce.number().int().min(5).max(100).optional(),
  qualification: z.string().max(120).optional(),
  interestedCourse: z.string().min(2, "Interested course is required").max(120),
  source: z.enum(LEAD_SOURCES),
  followUpDate: z.string().optional().or(z.literal("")),
  notes: z.string().max(1000).optional(),
  status: z.enum(LEAD_STATUSES).default("New Enquiry"),
});

export const updateLeadSchema = z.object({
  status: z.enum(LEAD_STATUSES).optional(),
  followUpDate: z.string().optional().or(z.literal("")),
  notes: z.string().max(1000).optional(),
  interestedCourse: z.string().min(2).max(120).optional(),
  interactionNote: z.string().min(1).max(1000).optional(),
  interactionChannel: z
    .enum(["Call", "WhatsApp", "Email", "In-Person", "System"])
    .optional(),
});
