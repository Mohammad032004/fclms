import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Activity } from "@/models/Activity";

interface LogActivityInput {
  actorId: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId?: string;
  summary: string;
  metadata?: Record<string, unknown>;
}

export async function logActivity(input: LogActivityInput): Promise<void> {
  await connectDB();
  await Activity.create({
    ...input,
    actorId: new mongoose.Types.ObjectId(input.actorId),
  });
}
