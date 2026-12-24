import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IEmployeeDocument {
  title: string;
  url: string;
  uploadedAt: Date;
}

export interface IEmployee extends Document {
  employeeId: string; // e.g., FCL-EMP-0001
  userId?: mongoose.Types.ObjectId;
  fullName: string;
  email: string;
  phone: string;
  profilePicture?: string;
  departmentId?: mongoose.Types.ObjectId;
  departmentName: string;
  designation: string;
  joiningDate: Date;
  employmentType: "Full-Time" | "Part-Time" | "Contract" | "Intern";
  salary: number;
  address?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  status: "Active" | "On Leave" | "Terminated" | "Resigned";
  documents: IEmployeeDocument[];
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const EmployeeDocumentSchema = new Schema<IEmployeeDocument>(
  {
    title: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const EmployeeSchema = new Schema<IEmployee>(
  {
    employeeId: { type: String, required: true, unique: true, trim: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", sparse: true, unique: true },
    fullName: { type: String, required: true, trim: true, index: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    profilePicture: { type: String, trim: true },
    departmentId: { type: Schema.Types.ObjectId, ref: "Department" },
    departmentName: { type: String, required: true, trim: true, index: true },
    designation: { type: String, required: true, trim: true },
    joiningDate: { type: Date, default: Date.now },
    employmentType: {
      type: String,
      enum: ["Full-Time", "Part-Time", "Contract", "Intern"],
      default: "Full-Time",
    },
    salary: { type: Number, required: true, min: 0 },
    address: { type: String, trim: true },
    emergencyContactName: { type: String, trim: true },
    emergencyContactPhone: { type: String, trim: true },
    status: {
      type: String,
      enum: ["Active", "On Leave", "Terminated", "Resigned"],
      default: "Active",
      index: true,
    },
    documents: { type: [EmployeeDocumentSchema], default: [] },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

export const Employee: Model<IEmployee> =
  mongoose.models.Employee || mongoose.model<IEmployee>("Employee", EmployeeSchema);
