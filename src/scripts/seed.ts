import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { User } from "../models/User";

async function seed() {
  const uri = process.env.MONGODB_URI;
  const email = process.env.SEED_SUPER_ADMIN_EMAIL || "admin@futureclaylabs.com";
  const password = process.env.SEED_SUPER_ADMIN_PASSWORD || "ChangeMe@2026!";
  const name = process.env.SEED_SUPER_ADMIN_NAME || "Super Admin";

  if (!uri) throw new Error("MONGODB_URI is missing");

  await mongoose.connect(uri);

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    console.log(`Super Admin already exists: ${email}`);
  } else {
    const passwordHash = await bcrypt.hash(password, 12);
    await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      role: "SUPER_ADMIN",
      employeeCode: "FCL-EMP-0001",
      isActive: true,
      mustChangePassword: false,
    });
    console.log(`Seeded Super Admin: ${email}`);
  }

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
