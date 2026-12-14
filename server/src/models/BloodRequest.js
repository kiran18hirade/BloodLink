import mongoose from "mongoose";

const responseSchema = new mongoose.Schema({
  donor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  status: { type: String, enum: ["interested", "accepted", "declined", "completed"], default: "interested" },
  respondedAt: { type: Date, default: Date.now }
}, { _id: true });

const bloodRequestSchema = new mongoose.Schema({
  organization: { type: mongoose.Schema.Types.ObjectId, ref: "Organization", required: true },
  bloodGroup: { type: String, enum: ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"], required: true },
  componentType: { type: String, enum: ["whole_blood", "red_cells", "platelets", "plasma"], default: "whole_blood" },
  unitsRequired: { type: Number, min: 1, required: true },
  urgency: { type: String, enum: ["normal", "urgent", "emergency"], default: "normal" },
  city: { type: String, required: true },
  details: { type: String, maxlength: 1000 },
  status: { type: String, enum: ["active", "partially_fulfilled", "fulfilled", "cancelled", "expired"], default: "active" },
  expiresAt: Date,
  responses: [responseSchema]
}, { timestamps: true });

bloodRequestSchema.index({ status: 1, bloodGroup: 1, city: 1, createdAt: -1 });

export default mongoose.model("BloodRequest", bloodRequestSchema);
