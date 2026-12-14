import dotenv from "dotenv";
dotenv.config();
import mongoose from "mongoose";
import User from "../models/User.js";
import { connectDB } from "../config/db.js";

await connectDB();
const email = "admin@bloodlink.local";
const existing = await User.findOne({ email });
if (!existing) {
  await User.create({
    name: "BloodLink Admin", email, phone: "0000000000",
    password: "ChangeMe123!", role: "admin"
  });
  console.log("Demo admin created. Change the password immediately.");
} else {
  console.log("Admin already exists.");
}
await mongoose.disconnect();
