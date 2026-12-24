import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IStudent extends Document {
  studentId: string; // e.g., FCL-STU-2026-0001
  leadId?: mongoose.Types.ObjectId;
  fullName: string;
  phone: string;
  email?: string;
  age?: number;
  qualification?: string;
  courseName: string;
  batchId?: mongoose.Types.ObjectId;
  admissionDate: Date;
  status: "Active" | "Completed" | "Dropped" | "On Hold";
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const StudentSchema = new Schema<IStudent>(
  {
    studentId: { type: String, required: true, unique: true, trim: true, index: true },
    leadId: { type: Schema.Types.ObjectId, ref: "Lead", sparse: true, unique: true },
    fullName: { type: String, required: true, trim: true, index: true },
    phone: { type: String, required: true, trim: true, index: true },
    email: { type: String, lowercase: true, trim: true },
    age: { type: Number, min: 5, max: 100 },
    qualification: { type: String, trim: true },
    courseName: { type: String, required: true, trim: true },
    batchId: { type: Schema.Types.ObjectId, ref: "Batch" },
    admissionDate: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ["Active", "Completed", "Dropped", "On Hold"],
      default: "Active",
      index: true,
    },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

export const Student: Model<IStudent> =
  mongoose.models.Student || mongoose.model<IStudent>("Student", StudentSchema);
