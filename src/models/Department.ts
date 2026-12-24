import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IDepartment extends Document {
  name: string;
  description?: string;
  headId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const DepartmentSchema = new Schema<IDepartment>(
  {
    name: { type: String, required: true, unique: true, trim: true, index: true },
    description: { type: String, trim: true },
    headId: { type: Schema.Types.ObjectId, ref: "Employee" },
  },
  { timestamps: true }
);

export const Department: Model<IDepartment> =
  mongoose.models.Department || mongoose.model<IDepartment>("Department", DepartmentSchema);
