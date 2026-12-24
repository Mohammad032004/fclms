import { z } from "zod";
import { USER_ROLES } from "@/types/roles";

export const createDepartmentSchema = z.object({
  name: z.string().min(2, "Department name is required").max(80),
  description: z.string().max(300).optional(),
});

export const createEmployeeSchema = z.object({
  fullName: z.string().min(2, "Full name is required").max(120),
  email: z.string().email("Valid email is required"),
  phone: z.string().min(7, "Valid phone number is required").max(20),
  departmentName: z.string().min(2, "Department is required").max(80),
  designation: z.string().min(2, "Designation is required").max(80),
  joiningDate: z.string().optional(),
  employmentType: z.enum(["Full-Time", "Part-Time", "Contract", "Intern"]).default("Full-Time"),
  salary: z.coerce.number().min(0, "Salary must be 0 or greater"),
  address: z.string().max(300).optional(),
  emergencyContactName: z.string().max(100).optional(),
  emergencyContactPhone: z.string().max(20).optional(),
  // Optional: create login credentials at the same time
  createLogin: z.boolean().optional(),
  loginRole: z.enum(USER_ROLES).optional(),
  loginPassword: z.string().min(8, "Password must be at least 8 characters").optional().or(z.literal("")),
});

export const updateEmployeeSchema = z.object({
  fullName: z.string().min(2).max(120).optional(),
  phone: z.string().min(7).max(20).optional(),
  departmentName: z.string().min(2).max(80).optional(),
  designation: z.string().min(2).max(80).optional(),
  employmentType: z.enum(["Full-Time", "Part-Time", "Contract", "Intern"]).optional(),
  salary: z.coerce.number().min(0).optional(),
  address: z.string().max(300).optional(),
  emergencyContactName: z.string().max(100).optional(),
  emergencyContactPhone: z.string().max(20).optional(),
  status: z.enum(["Active", "On Leave", "Terminated", "Resigned"]).optional(),
});
