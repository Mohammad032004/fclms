import mongoose, { Schema, type Document, type Model } from "mongoose";
import {
  LEAD_SOURCES,
  LEAD_STATUSES,
  type LeadSource,
  type LeadStatus,
} from "@/types/admissions";

export interface ILeadInteraction {
  note: string;
  channel: "Call" | "WhatsApp" | "Email" | "In-Person" | "System";
  createdBy: mongoose.Types.ObjectId;
  createdByName: string;
  createdAt: Date;
}

export interface ILead extends Document {
  studentName: string;
  phone: string;
  email?: string;
  age?: number;
  qualification?: string;
  interestedCourse: string;
  source: LeadSource;
  seminarId?: mongoose.Types.ObjectId;
  assignedTo?: mongoose.Types.ObjectId;
  enquiryDate: Date;
  followUpDate?: Date;
  notes?: string;
  status: LeadStatus;
  interactions: ILeadInteraction[];
  convertedStudentId?: mongoose.Types.ObjectId;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const InteractionSchema = new Schema<ILeadInteraction>(
  {
    note: { type: String, required: true, trim: true },
    channel: {
      type: String,
      enum: ["Call", "WhatsApp", "Email", "In-Person", "System"],
      default: "Call",
    },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    createdByName: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const LeadSchema = new Schema<ILead>(
  {
    studentName: { type: String, required: true, trim: true, index: true },
    phone: { type: String, required: true, trim: true, index: true },
    email: { type: String, lowercase: true, trim: true },
    age: { type: Number, min: 5, max: 100 },
    qualification: { type: String, trim: true },
    interestedCourse: { type: String, required: true, trim: true, index: true },
    source: { type: String, enum: LEAD_SOURCES, required: true, index: true },
    seminarId: { type: Schema.Types.ObjectId, ref: "Seminar" },
    assignedTo: { type: Schema.Types.ObjectId, ref: "User", index: true },
    enquiryDate: { type: Date, default: Date.now },
    followUpDate: { type: Date, index: true },
    notes: { type: String, trim: true },
    status: {
      type: String,
      enum: LEAD_STATUSES,
      default: "New Enquiry",
      index: true,
    },
    interactions: { type: [InteractionSchema], default: [] },
    convertedStudentId: { type: Schema.Types.ObjectId, ref: "Student" },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

LeadSchema.index({ studentName: "text", phone: "text", email: "text", interestedCourse: "text" });

export const Lead: Model<ILead> =
  mongoose.models.Lead || mongoose.model<ILead>("Lead", LeadSchema);
