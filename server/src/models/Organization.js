import mongoose from "mongoose";

const organizationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  organizationType: { type: String, enum: ["hospital", "bloodbank"], required: true },
  name: { type: String, required: true, trim: true },
  registrationNumber: { type: String, required: true, trim: true },
  contactEmail: { type: String, required: true, lowercase: true, trim: true },
  contactPhone: { type: String, required: true, trim: true },
  address: { type: String, required: true },
  city: { type: String, required: true, index: true },
  state: { type: String, required: true },
  pincode: { type: String, required: true },
  location: { type: { type: String, enum: ["Point"], default: "Point" }, coordinates: { type: [Number], default: undefined } },
  verificationStatus: { type: String, enum: ["pending", "verified", "rejected"], default: "pending" },
  verificationNote: String,
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  verifiedAt: Date
}, { timestamps: true });

organizationSchema.index({ location: "2dsphere" });
organizationSchema.index({ verificationStatus: 1, city: 1 });

export default mongoose.model("Organization", organizationSchema);
