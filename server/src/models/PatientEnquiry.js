import mongoose from "mongoose";

const enquirySchema = new mongoose.Schema({
  individual: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  patientName: { type: String, required: true, maxlength: 100 },
  bloodGroup: { type: String, enum: ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"], required: true },
  componentType: { type: String, enum: ["whole_blood", "red_cells", "platelets", "plasma"], default: "whole_blood" },
  unitsRequired: { type: Number, min: 1, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  organization: { type: mongoose.Schema.Types.ObjectId, ref: "Organization" },
  message: { type: String, maxlength: 1000 },
  status: { type: String, enum: ["submitted", "organization_contacted", "accepted", "resolved", "cancelled"], default: "submitted" }
}, { timestamps: true });

enquirySchema.index({ individual: 1, createdAt: -1 });

export default mongoose.model("PatientEnquiry", enquirySchema);
